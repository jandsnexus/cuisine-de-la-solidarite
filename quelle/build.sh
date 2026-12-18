set -e
cd /home/claude/nv; D=dist; mkdir -p $D/modelle $D/hand/wasm
npx esbuild src/main.js --bundle --format=esm --minify --target=es2022 --outfile=$D/app.js --log-level=warning
cp src/index.html src/app.css $D/; cp node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2 $D/schrift.woff2
cp out/*.glb $D/modelle/; cp mp/0.10.21/package/vision_bundle.mjs $D/hand/; cp mp/0.10.21/package/wasm/* $D/hand/wasm/; cp t/hand_landmarker.task $D/hand/
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#0b141e"/><g stroke="#a9cfff" stroke-width="2.4"><path d="M18 42 24 22 42 18 48 38 32 48ZM24 22 32 48M42 18 32 33 18 42M32 33 48 38" fill="none"/></g><g fill="#dbeaff"><circle cx="18" cy="42" r="4"/><circle cx="24" cy="22" r="4"/><circle cx="42" cy="18" r="4"/><circle cx="48" cy="38" r="4"/><circle cx="32" cy="48" r="4"/></g><circle cx="32" cy="33" r="6" fill="#ffb45e"/></svg>' > $D/icon.svg
V=$(cat $D/app.js $D/app.css | sha1sum | cut -c1-8); M=$(cat $D/modelle/* $D/hand/*.* | sha1sum | cut -c1-8)
sed "s/src=\"app.js\"/src=\"app.js?v=$V\"/;s/href=\"app.css\"/href=\"app.css?v=$V\"/" src/index.html > $D/index.html; sed "s/__V__/$V/;s/__M__/$M/" src/sw.js > $D/sw.js; cp src/manifest.webmanifest $D/
for s in 180 192 512; do [ -f $D/icon-$s.png ] || python3 -c "
from playwright.sync_api import sync_playwright as P
with P() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':$s,'height':$s});g.set_content('<style>*{margin:0}body{background:#0b141e}svg{display:block;width:100vw;height:100vh}</style>'+open('$D/icon.svg').read().replace('rx=\"15\"',''));g.screenshot(path='$D/icon-$s.png')"; done
du -sh $D; ls -la $D | awk '{print $5,$9}'
