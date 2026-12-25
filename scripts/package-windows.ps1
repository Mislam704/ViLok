<#
.SYNOPSIS
Builds a portable Windows ZIP distribution package for ViLok.

.DESCRIPTION
Reads the package version from Cargo.toml, builds the optimized release
binary (vilok.exe), stages the executable, examples, beginner guide, launcher,
and START-HERE.txt, creates a ZIP archive in dist/, and writes a SHA-256
checksum file. End users do not need Rust installed to run the package.
#>
[CmdletBinding()]
param(
    [string]$OutputDir = "dist",
    [switch]$SkipBuild
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Push-Location $RepoRoot

try {
    $CargoTomlPath = Join-Path $RepoRoot "Cargo.toml"
    if (-not (Test-Path $CargoTomlPath)) {
        throw "Cargo.toml not found at $CargoTomlPath"
    }

    $CargoContent = Get-Content -Path $CargoTomlPath -Raw
    if ($CargoContent -notmatch '(?m)^version\s*=\s*"([^"]+)"') {
        throw "Could not read package version from Cargo.toml"
    }
    $Version = $Matches[1]

    $Arch = switch ($env:PROCESSOR_ARCHITECTURE) {
        "ARM64" { "arm64" }
        "AMD64" { "x64" }
        default { "x64" }
    }

    $PackageName = "vilok-$Version-windows-$Arch"
    $DistRoot = if ([System.IO.Path]::IsPathRooted($OutputDir)) {
        $OutputDir
    } else {
        Join-Path $RepoRoot $OutputDir
    }
    $StageDir = Join-Path $DistRoot $PackageName
    $ZipPath = Join-Path $DistRoot "$PackageName.zip"
    $ChecksumPath = "$ZipPath.sha256"

    if (-not $SkipBuild) {
        Write-Host "Building ViLok $Version (release, locked)..."
        & cargo build --release --locked
        if ($LASTEXITCODE -ne 0) {
            throw "cargo build --release --locked failed with exit code $LASTEXITCODE"
        }
    }

    $ExeSource = Join-Path $RepoRoot "target\release\vilok.exe"
    if (-not (Test-Path $ExeSource)) {
        throw "Release executable not found at $ExeSource"
    }

    $RequiredFiles = @(
        @{ Source = $ExeSource; Dest = "vilok.exe" },
        @{ Source = (Join-Path $RepoRoot "Try-ViLok.cmd"); Dest = "Try-ViLok.cmd" },
        @{ Source = (Join-Path $RepoRoot "packaging\START-HERE.txt"); Dest = "START-HERE.txt" },
        @{ Source = (Join-Path $RepoRoot "docs\guide.md"); Dest = "guide.md" }
    )

    foreach ($item in $RequiredFiles) {
        if (-not (Test-Path $item.Source)) {
            throw "Required file missing: $($item.Source)"
        }
    }

    $ExamplesSource = Join-Path $RepoRoot "examples"
    if (-not (Test-Path $ExamplesSource)) {
        throw "Examples folder missing: $ExamplesSource"
    }

    if (Test-Path $StageDir) {
        Remove-Item -Path $StageDir -Recurse -Force
    }
    if (Test-Path $ZipPath) {
        Remove-Item -Path $ZipPath -Force
    }
    if (Test-Path $ChecksumPath) {
        Remove-Item -Path $ChecksumPath -Force
    }

    New-Item -ItemType Directory -Path $StageDir -Force | Out-Null

    foreach ($item in $RequiredFiles) {
        Copy-Item -Path $item.Source -Destination (Join-Path $StageDir $item.Dest) -Force
    }
    Copy-Item -Path $ExamplesSource -Destination (Join-Path $StageDir "examples") -Recurse -Force

    Compress-Archive -Path $StageDir -DestinationPath $ZipPath -CompressionLevel Optimal

    $Hash = (Get-FileHash -Path $ZipPath -Algorithm SHA256).Hash.ToLowerInvariant()
    $ZipFileName = [System.IO.Path]::GetFileName($ZipPath)
    Set-Content -Path $ChecksumPath -Value "$Hash  $ZipFileName" -Encoding Ascii

    $ExeSize = (Get-Item $ExeSource).Length
    $ZipSize = (Get-Item $ZipPath).Length

    Write-Host ""
    Write-Host "Package created successfully:"
    Write-Host "  Version:    $Version"
    Write-Host "  Executable: $ExeSource ($ExeSize bytes)"
    Write-Host "  Archive:    $ZipPath ($ZipSize bytes)"
    Write-Host "  SHA-256:    $Hash"
    Write-Host "  Checksum:   $ChecksumPath"
}
finally {
    Pop-Location
}
