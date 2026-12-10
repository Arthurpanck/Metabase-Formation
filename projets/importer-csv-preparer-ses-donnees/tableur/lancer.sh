#!/usr/bin/env bash
# Écran virtuel :98 (2400x1350 = même taille que la capture Metabase), openbox, LibreOffice Calc 24.2 en français (GTK3, ×2).
# Usage : lancer.sh   (profil neuf ; classeur recopié depuis donnees/)
set -e
ICI=$(cd "$(dirname "$0")" && pwd)
pkill -f soffice || true; pkill openbox || true; pkill -f "Xvfb :98" || true; sleep 1
export HOME=/home/camille DISPLAY=:98 LANG=fr_FR.UTF-8 LC_ALL=fr_FR.UTF-8 LANGUAGE=fr
DOC="$HOME/Documents/Ventes"
rm -rf /tmp/lo_demo "$HOME/Documents" "$HOME/.config/gtk-3.0" "$HOME/.local/share/recently-used.xbel"
mkdir -p "$DOC" "$HOME/.config/gtk-3.0" "$HOME/Téléchargements"
cp "$ICI/../donnees/Ventes-2024.xlsx" "$DOC/"
mkdir -p "$HOME/.config/openbox" "$HOME/.config/glib-2.0/settings"; cp "$ICI/openbox_rc.xml" "$HOME/.config/openbox/rc.xml"
printf "[org/gtk/settings/file-chooser]\nwindow-size=(880, 540)\nsort-directories-first=true\n" > "$HOME/.config/glib-2.0/settings/keyfile"
printf '[Settings]\ngtk-cursor-theme-name=Adwaita\ngtk-cursor-theme-size=48\ngtk-theme-name=Adwaita\n' > "$HOME/.config/gtk-3.0/settings.ini"
(Xvfb :98 -screen 0 2400x1350x24 -nolisten tcp >/dev/null 2>&1 &); sleep 1
(cd "$HOME" && openbox --config-file "$HOME/.config/openbox/rc.xml" >/dev/null 2>&1 &); sleep 1
xsetroot -solid "#ECF5FA" 2>/dev/null || true
cd "$HOME"
(GSETTINGS_BACKEND=keyfile XCURSOR_THEME=Adwaita XCURSOR_SIZE=48 GDK_SCALE=2 SAL_USE_VCLPLUGIN=gtk3 GTK_THEME=Adwaita \
  soffice --calc --nologo --norestore -env:UserInstallation=file:///tmp/lo_demo "$DOC/Ventes-2024.xlsx" >/tmp/lo_demo.log 2>&1 &)
for i in $(seq 1 60); do xdotool search --name "Ventes-2024.xlsx" >/dev/null 2>&1 && break; sleep 0.5; done
sleep 4
W=$(xdotool search --name "Ventes-2024.xlsx" | tail -1); xdotool windowactivate --sync "$W" 2>/dev/null || true
echo pret
