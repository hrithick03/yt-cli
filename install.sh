#!/usr/bin/env bash
# yt-cli One-Line Installer Script
set -e

echo -e "\033[1;32m"
echo "██╗   ██╗████████╗      ██████╗ ██╗     ██╗"
echo "╚██╗ ██╔╝╚══██╔══╝     ██╔════╝ ██║     ██║"
echo " ╚████╔╝    ██║  █████╗██║      ██║     ██║"
echo "  ╚██╔╝     ██║  ╚════╝██║      ██║     ██║"
echo "   ██║      ██║        ╚██████╗ ███████╗██║"
echo "   ╚═╝      ╚═╝         ╚═════╝ ╚══════╝╚═╝"
echo -e "\033[0m"
echo "Initializing yt-cli installation..."

# Install dependencies based on OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    echo "[INFO] macOS detected. Checking required dependencies..."
    if ! command -v brew &> /dev/null; then
        echo "[ERROR] Homebrew is required but not installed."
        exit 1
    fi
    brew install mpv yt-dlp node
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    echo "[INFO] Linux detected. Checking required dependencies..."
    if command -v apt &> /dev/null; then
        sudo apt update
        sudo apt install -y mpv yt-dlp nodejs npm
    elif command -v pacman &> /dev/null; then
        sudo pacman -Sy --noconfirm mpv yt-dlp nodejs npm
    else
        echo "[WARN] Unsupported package manager. Please install mpv, yt-dlp, and nodejs manually."
    fi
else
    echo "[WARN] Unsupported OS for this script. Please install manually."
fi

# Clone and install yt-cli
echo "[INFO] Fetching yt-cli source code..."
TMP_DIR=$(mktemp -d)
git clone https://github.com/hrithick03/yt-cli.git "$TMP_DIR"
cd "$TMP_DIR"

echo "[INFO] Installing yt-cli globally via NPM..."
sudo npm install -g .

echo -e "\n\033[1;32m ✔ Installation Complete! \033[0m"
echo "You can now run yt-cli from anywhere by typing: yt-cli"
