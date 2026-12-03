#!/bin/sh
set -eu
SOURCE_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
DATA_HOME=${XDG_DATA_HOME:-"$HOME/.local/share"}
APP_DIR="$DATA_HOME/sharkgpt-linux-v1.0"
APPLICATIONS_DIR="$DATA_HOME/applications"

mkdir -p "$APP_DIR" "$APPLICATIONS_DIR"
cp -R "$SOURCE_DIR/." "$APP_DIR/"
chmod 755 "$APP_DIR/Lancer-SharkGPT.sh" "$APP_DIR/Installer-Linux.sh"

DESKTOP_FILE="$APPLICATIONS_DIR/sharkgpt-linux.desktop"
cat > "$DESKTOP_FILE" <<EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=SharkGPT Linux
Comment=Assistant local SharkGPT, édition légère
Exec="$APP_DIR/Lancer-SharkGPT.sh"
Icon=$APP_DIR/site/assets/shark-mark.png
Terminal=false
Categories=Development;Utility;
StartupNotify=true
EOF
chmod 644 "$DESKTOP_FILE"

printf 'SharkGPT Linux installé pour ton compte. Lance-le depuis le menu des applications.\n'
