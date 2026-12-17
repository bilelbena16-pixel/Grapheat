#!/usr/bin/env bash
# Prépare public/ à partir des fichiers de Bilel.
# Cherche d'abord dans motion/assets/, puis aux emplacements d'origine sur le Mac.
# Une vidéo absente est remplacée par un panoramique d'un menu board statique (marqué "placeholder").
set -euo pipefail
cd "$(dirname "$0")/.."
A=assets; P=public; N=300   # 300 images = 10 s à 30 fps, lues en boucle
mkdir -p "$P/seq" "$P/img" "$P/fonts" src
GP="$HOME/Desktop/GRAPH'UP/CLIENT"
TK="$HOME/Desktop/TOUKROUSTY/TOUKROUSTY_MP4_FINAL"

first() { for f in "$@"; do [ -f "$f" ] && { echo "$f"; return; }; done; echo ""; }

json="{"
seq() { # nom, image de secours, candidats vidéo...
  local name=$1 fallback=$2; shift 2
  local src; src=$(first "$@")
  rm -rf "$P/seq/$name"; mkdir -p "$P/seq/$name"
  if [ -n "$src" ]; then
    echo "• $name <- $src"
    ffmpeg -loglevel error -y -stream_loop -1 -i "$src" -t 10 \
      -vf "fps=30,scale=960:540:force_original_aspect_ratio=increase,crop=960:540" \
      -frames:v $N -q:v 3 "$P/seq/$name/%04d.jpg"
    json+="\"$name\":{\"placeholder\":false},"
  else
    echo "• $name <- PLACEHOLDER ($fallback)"
    ffmpeg -loglevel error -y -loop 1 -i "$A/site/$fallback.webp" \
      -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='1.0+0.18*on/$N':x='iw/2-(iw/zoom/2)+sin(on/40)*40':y='ih/2-(ih/zoom/2)':d=$N:s=960x540:fps=30" \
      -frames:v $N -q:v 3 "$P/seq/$name/%04d.jpg"
    json+="\"$name\":{\"placeholder\":true},"
  fi
}

seq krousty menu_hcrousty_tenders "$A/TOUKROUSTY_01_Krousty.mp4" "$TK/TOUKROUSTY_01_Krousty.mp4"
seq burgers menu_tacos_signatures     "$A/TOUKROUSTY_02_Burgers.mp4" "$TK/TOUKROUSTY_02_Burgers.mp4"
seq wraps   menu_hothood_naan      "$A/TOUKROUSTY_03_Wraps.mp4"   "$TK/TOUKROUSTY_03_Wraps.mp4"
seq regal   menu_regal_wraps      "$A/RegalFood_MenuBoard1_apercu.mp4" "$GP/REGALFOOD/cavalry/RegalFood_MenuBoard1_apercu.mp4"

# Menu boards statiques : ceux du site + tous les JPG des dossiers clients s'ils sont là
rm -f "$P/img/"*.jpg
i=0
for f in "$A"/site/menu_*.webp "$A"/site/burgers_bigbun.webp "$A"/site/wrap_bigbun.webp; do
  ffmpeg -loglevel error -y -i "$f" -q:v 2 "$P/img/$(basename "${f%.*}").jpg"
done
if [ -d "$GP" ]; then
  while IFS= read -r -d '' f; do
    i=$((i+1)); [ $i -gt 24 ] && break
    ffmpeg -loglevel error -y -i "$f" -vf "scale='min(1280,iw)':-2" -q:v 3 "$P/img/client_$(printf %02d $i).jpg"
  done < <(find "$GP/H CANTEEN" "$GP/JUST CROUSTY" "$GP/KAWOK" "$GP/MENUS EXTREME FOOD 2024" "$GP/KOKOT" "$GP/LE TROPICAL" "$GP/5th AVENUE" \
           -maxdepth 3 -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' \) -print0 2>/dev/null)
fi
ffmpeg -loglevel error -y -i "$A/site/logo_grapheat.webp" "$P/img/logo_grapheat.png"
ffmpeg -loglevel error -y -i "$A/site/logo_ge.webp" "$P/img/logo_ge.png"

# Polices
cp "$(first "$A/LEMONMILK-Bold.otf" "$HOME/Library/Fonts/LEMONMILK-Bold.otf")" "$P/fonts/LEMONMILK-Bold.otf"
craze=$(first "$A/Craze.otf" "$HOME/Library/Fonts/Craze.otf")
if [ -n "$craze" ]; then cp "$craze" "$P/fonts/Craze.otf"; json+="\"craze\":true,"; echo "• Craze trouvée"
else rm -f "$P/fonts/Craze.otf"; json+="\"craze\":false,"; echo "• Craze ABSENTE -> titres en Lemon Milk"; fi

imgs=$(cd "$P/img" && ls *.jpg | grep -v -e wrap_bigbun -e burgers_bigbun | sed 's/.*/"&"/' | paste -sd, -)
json+="\"menus\":[$imgs]}"
echo "$json" > src/generated.json
echo "OK -> src/generated.json"
