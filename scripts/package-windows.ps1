<#
.SYNOPSIS
Builds and optionally verifies a portable Windows ZIP package for ViLok.

.DESCRIPTION
Reads the package version from Cargo.toml, builds the optimized release binary
using an explicit file allowlist, packages ViLok/ into dist/, generates a
SHA-256 checksum file, and optionally extracts and verifies the archive in an
isolated temporary directory containing spaces.
#>
[CmdletBinding()]
param(
    [string]$OutputDir = "dist",
    [string]$Target = "",
    [switch]$SkipBuild,
    [switch]$Verify
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Push-Location $RepoRoot

try {
    $CargoTomlPath = Join-Path $RepoRoot "Cargo.toml"
    if (-not (Test-Path -LiteralPath $CargoTomlPath)) {
        throw "Cargo.toml not found at $CargoTomlPath"
    }

    $CargoContent = Get-Content -LiteralPath $CargoTomlPath -Raw
    if ($CargoContent -notmatch '(?m)^version\s*=\s*"([^"]+)"') {
        throw "Could not read package version from Cargo.toml"
    }
    $Version = $Matches[1]

    $Arch = if ($Target -match 'aarch64') {
        "arm64"
    } elseif ($Target -match 'x86_64') {
        "x64"
    } else {
        switch ($env:PROCESSOR_ARCHITECTURE) {
            "ARM64" { "arm64" }
            "AMD64" { "x64" }
            default { "x64" }
        }
    }

    $PackageName = "vilok-$Version-windows-$Arch"
    $DistRoot = if ([System.IO.Path]::IsPathRooted($OutputDir)) {
        $OutputDir
    } else {
        Join-Path $RepoRoot $OutputDir
    }
    $StageParent = Join-Path $DistRoot $PackageName
    $StageDir = Join-Path $StageParent "ViLok"
    $ZipPath = Join-Path $DistRoot "$PackageName.zip"
    $ChecksumPath = "$ZipPath.sha256"

    if (-not $SkipBuild) {
        $BuildArgs = @("build", "--release", "--locked")
        if ($Target -ne "") {
            $BuildArgs += @("--target", $Target)
        }
        Write-Host "Building ViLok $Version (release, locked)..."
        $BuildWatch = [System.Diagnostics.Stopwatch]::StartNew()
        & cargo @BuildArgs
        $BuildWatch.Stop()
        if ($LASTEXITCODE -ne 0) {
            throw "cargo $($BuildArgs -join ' ') failed with exit code $LASTEXITCODE"
        }
        Write-Host ("Build finished in {0:N2} s" -f $BuildWatch.Elapsed.TotalSeconds)
    }

    $ExeSource = if ($Target -ne "") {
        Join-Path $RepoRoot "target\$Target\release\vilok.exe"
    } else {
        Join-Path $RepoRoot "target\release\vilok.exe"
    }
    if (-not (Test-Path -LiteralPath $ExeSource)) {
        throw "Release executable not found at $ExeSource"
    }

    # Explicit allowlist prevents accidental inclusion of caches, Git metadata, or private files.
    $AllowList = @(
        @{ Source = $ExeSource; Dest = "vilok.exe" },
        @{ Source = (Join-Path $RepoRoot "Try-ViLok.cmd"); Dest = "Try-ViLok.cmd" },
        @{ Source = (Join-Path $RepoRoot "packaging\START-HERE.txt"); Dest = "START-HERE.txt" },
        @{ Source = (Join-Path $RepoRoot "examples\price.vilok"); Dest = "examples\price.vilok" },
        @{ Source = (Join-Path $RepoRoot "examples\quiz.vilok"); Dest = "examples\quiz.vilok" },
        @{ Source = (Join-Path $RepoRoot "examples\shopping.vilok"); Dest = "examples\shopping.vilok" },
        @{ Source = (Join-Path $RepoRoot "docs\README.md"); Dest = "docs\README.md" },
        @{ Source = (Join-Path $RepoRoot "docs\guide.md"); Dest = "docs\guide.md" },
        @{ Source = (Join-Path $RepoRoot "docs\installation.md"); Dest = "docs\installation.md" },
        @{ Source = (Join-Path $RepoRoot "docs\troubleshooting.md"); Dest = "docs\troubleshooting.md" }
    )

    foreach ($item in $AllowList) {
        if (-not (Test-Path -LiteralPath $item.Source)) {
            throw "Allowlisted file missing: $($item.Source)"
        }
    }

    if (Test-Path -LiteralPath $StageParent) {
        Remove-Item -LiteralPath $StageParent -Recurse -Force
    }
    if (Test-Path -LiteralPath $ZipPath) {
        Remove-Item -LiteralPath $ZipPath -Force
    }
    if (Test-Path -LiteralPath $ChecksumPath) {
        Remove-Item -LiteralPath $ChecksumPath -Force
    }

    New-Item -ItemType Directory -Path (Join-Path $StageDir "examples") -Force | Out-Null
    New-Item -ItemType Directory -Path (Join-Path $StageDir "docs") -Force | Out-Null

    foreach ($item in $AllowList) {
        $DestPath = Join-Path $StageDir $item.Dest
        Copy-Item -LiteralPath $item.Source -Destination $DestPath -Force
    }

    Compress-Archive -Path $StageDir -DestinationPath $ZipPath -CompressionLevel Optimal

    $Hash = (Get-FileHash -LiteralPath $ZipPath -Algorithm SHA256).Hash.ToLowerInvariant()
    $ZipFileName = [System.IO.Path]::GetFileName($ZipPath)
    Set-Content -LiteralPath $ChecksumPath -Value "$Hash  $ZipFileName" -Encoding Ascii

    $ExeSize = (Get-Item -LiteralPath $ExeSource).Length
    $StageSize = (Get-ChildItem -LiteralPath $StageDir -Recurse -File | Measure-Object -Property Length -Sum).Sum
    $ZipSize = (Get-Item -LiteralPath $ZipPath).Length

    Write-Host ""
    Write-Host "Package created successfully:"
    Write-Host "  Version:     $Version"
    Write-Host "  Layout root: ViLok/"
    Write-Host "  Executable:  $ExeSource ($ExeSize bytes)"
    Write-Host "  Staged size: $StageSize bytes"
    Write-Host "  Archive:     $ZipPath ($ZipSize bytes)"
    Write-Host "  SHA-256:     $Hash"
    Write-Host "  Checksum:    $ChecksumPath"

    if ($Verify) {
        $VerifyRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("ViLok Verify " + [guid]::NewGuid().ToString("N"))
        try {
            New-Item -ItemType Directory -Path $VerifyRoot -Force | Out-Null
            Expand-Archive -LiteralPath $ZipPath -DestinationPath $VerifyRoot -Force

            $ExpectedHash = (Get-Content -LiteralPath $ChecksumPath -Raw).Trim().Split(" ")[0]
            $ActualHash = (Get-FileHash -LiteralPath $ZipPath -Algorithm SHA256).Hash.ToLowerInvariant()
            if ($ExpectedHash -ne $ActualHash) {
                throw "SHA-256 verification failed: expected $ExpectedHash, got $ActualHash"
            }

            $ExtractedRoot = Join-Path $VerifyRoot "ViLok"
            $Exe = Join-Path $ExtractedRoot "vilok.exe"
            if (-not (Test-Path -LiteralPath $Exe)) {
                throw "Extracted executable missing at $Exe"
            }

            & $Exe --help | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "Extracted --help failed" }

            foreach ($ex in @("price.vilok", "quiz.vilok", "shopping.vilok")) {
                & $Exe check (Join-Path $ExtractedRoot "examples\$ex") | Out-Null
                if ($LASTEXITCODE -ne 0) { throw "Extracted check failed on $ex" }
            }

            & $Exe run (Join-Path $ExtractedRoot "examples\price.vilok") | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "Extracted run failed on price.vilok" }

            "15" | & $Exe demo | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "Extracted demo failed" }

            Write-Host "Verification passed in isolated spaced path."
        }
        finally {
            if (Test-Path -LiteralPath $VerifyRoot) {
                Remove-Item -LiteralPath $VerifyRoot -Recurse -Force
            }
        }
    }
}
finally {
    Pop-Location
}
