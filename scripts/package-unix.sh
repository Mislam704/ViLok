#!/bin/sh
set -eu

# Builds a portable tar.gz package for ViLok on Linux or macOS.
# Untested on Windows; run on the target Unix-like platform.

REPO_ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$REPO_ROOT"

TARGET=""
OUTPUT_DIR="dist"
SKIP_BUILD=0

while [ $# -gt 0 ]; do
    case "$1" in
        --target)
            TARGET="${2:?Missing value for --target}"
            shift 2
            ;;
        --output-dir)
            OUTPUT_DIR="${2:?Missing value for --output-dir}"
            shift 2
            ;;
        --skip-build)
            SKIP_BUILD=1
            shift
            ;;
        *)
            echo "Unknown option: $1" >&2
            echo "Usage: $0 [--target <triple>] [--output-dir <dir>] [--skip-build]" >&2
            exit 1
            ;;
    esac
done

VERSION="$(sed -n 's/^version = "\([^"]*\)"/\1/p' Cargo.toml | head -n 1)"
if [ -z "$VERSION" ]; then
    echo "Could not read package version from Cargo.toml" >&2
    exit 1
fi

OS_NAME="$(uname -s | tr '[:upper:]' '[:lower:]')"
case "$OS_NAME" in
    darwin) OS_TAG="macos" ;;
    linux) OS_TAG="linux" ;;
    *) OS_TAG="$OS_NAME" ;;
esac

ARCH_RAW="$(uname -m)"
if [ -n "$TARGET" ]; then
    case "$TARGET" in
        aarch64-*) ARCH_TAG="arm64" ;;
        x86_64-*) ARCH_TAG="x64" ;;
        *) ARCH_TAG="$ARCH_RAW" ;;
    esac
else
    case "$ARCH_RAW" in
        x86_64|amd64) ARCH_TAG="x64" ;;
        arm64|aarch64) ARCH_TAG="arm64" ;;
        *) ARCH_TAG="$ARCH_RAW" ;;
    esac
fi

if [ "$SKIP_BUILD" -eq 0 ]; then
    if [ -n "$TARGET" ]; then
        cargo build --release --locked --target "$TARGET"
    else
        cargo build --release --locked
    fi
fi

if [ -n "$TARGET" ]; then
    BIN_SRC="target/$TARGET/release/vilok"
else
    BIN_SRC="target/release/vilok"
fi

if [ ! -f "$BIN_SRC" ]; then
    echo "Release binary not found at $BIN_SRC" >&2
    exit 1
fi

PKG_NAME="vilok-${VERSION}-${OS_TAG}-${ARCH_TAG}"
STAGE_PARENT="${OUTPUT_DIR}/${PKG_NAME}"
STAGE_DIR="${STAGE_PARENT}/ViLok"
ARCHIVE="${OUTPUT_DIR}/${PKG_NAME}.tar.gz"
CHECKSUM="${ARCHIVE}.sha256"

rm -rf "$STAGE_PARENT" "$ARCHIVE" "$CHECKSUM"
mkdir -p "$STAGE_DIR/examples" "$STAGE_DIR/docs"

# Explicit allowlist matching the Windows portable layout.
cp "$BIN_SRC" "$STAGE_DIR/vilok"
chmod 755 "$STAGE_DIR/vilok"
cp "packaging/START-HERE.txt" "$STAGE_DIR/START-HERE.txt"
cp "examples/price.vilok" "$STAGE_DIR/examples/price.vilok"
cp "examples/quiz.vilok" "$STAGE_DIR/examples/quiz.vilok"
cp "examples/shopping.vilok" "$STAGE_DIR/examples/shopping.vilok"
cp "docs/README.md" "$STAGE_DIR/docs/README.md"
cp "docs/guide.md" "$STAGE_DIR/docs/guide.md"
cp "docs/installation.md" "$STAGE_DIR/docs/installation.md"
cp "docs/troubleshooting.md" "$STAGE_DIR/docs/troubleshooting.md"

tar -C "$STAGE_PARENT" -czf "$ARCHIVE" "ViLok"

if command -v sha256sum >/dev/null 2>&1; then
    HASH="$(sha256sum "$ARCHIVE" | awk '{print $1}')"
elif command -v shasum >/dev/null 2>&1; then
    HASH="$(shasum -a 256 "$ARCHIVE" | awk '{print $1}')"
else
    echo "Neither sha256sum nor shasum found; cannot generate checksum." >&2
    exit 1
fi

printf '%s  %s\n' "$HASH" "$(basename "$ARCHIVE")" > "$CHECKSUM"
echo "Created $ARCHIVE"
echo "SHA-256: $HASH"
