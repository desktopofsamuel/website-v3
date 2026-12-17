#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
esbuild scene.js --bundle --minify --loader:.png=dataurl ${THREE_PATH:+--alias:three="$THREE_PATH"} --outfile="$tmp"
node - "$tmp" <<'JS'
const fs=require('fs')
Promise.all([require('./slides.cjs'),require('./poster.cjs')]).then(([slides,poster]) => {
const code = fs.readFileSync(process.argv[2],'utf8').replace('__ALBUM_COVERS__', () => JSON.stringify(slides)).replace('__FILM_POSTER__', () => JSON.stringify(poster))
fs.writeFileSync('../studio.html',fs.readFileSync('index.html','utf8').replace('/* APP */',()=>code))
})
JS
