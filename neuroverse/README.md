# Neuroverse

Anatomie in 3D mit Handsteuerung: Gehirn, Herz-Kreislauf, Nervensystem, Skelett, Zelle, DNA.

- `index.html`, `app.js`, `app.css`: fertige Seite (nicht von Hand ändern)
- `modelle/`: 3D-Modelle
- `hand/`: Handerkennung, läuft komplett im Browser
- `quelle/src/`: Quellcode und Lerntexte. Texte stehen in `quelle/src/data/`.
- `LIZENZEN.txt`: Quellen und Lizenzen

Neu bauen in `quelle/`: `npm install`, dann
`npx esbuild src/main.js --bundle --format=esm --minify --target=es2022 --outfile=../app.js`
und `src/index.html` sowie `src/app.css` nach oben kopieren.
