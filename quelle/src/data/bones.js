const ORD = { First: '1.', Second: '2.', Third: '3.', Fourth: '4.', Fifth: '5.', Sixth: '6.', Seventh: '7.', Eighth: '8.', Ninth: '9.', Tenth: '10.', Eleventh: '11.', Twelfth: '12.' };
const ROM = ['', 'I', 'II', 'III', 'IV', 'V'];
export const GROUPS = {
  skull: ['Schädel', '#9fc9ff', 'Schützt Gehirn und Sinnesorgane. Die Knochen des Schädeldachs sind durch Nähte fest verzahnt.', 'Ein Schlag auf die dünne Schläfenregion kann eine Arterie verletzen und eine epidurale Blutung auslösen.'],
  teeth: ['Zähne', '#e8f3ff', 'Erwachsene haben bis zu 32 Zähne. Zahnschmelz ist die härteste Substanz des Körpers.', 'Karies entsteht, wenn Bakterien Zucker zu Säure abbauen.'],
  larynx: ['Kehlkopf und Zungenbein', '#b7a5ff', 'Trägt die Stimmbänder, hält den Atemweg offen und hilft beim Schlucken.', 'Bei einer akuten Verlegung des Atemwegs wird zwischen Schild- und Ringknorpel ein Notzugang gelegt.'],
  cspine: ['Halswirbelsäule', '#7fe0d4', 'Sieben Wirbel tragen und bewegen den Kopf.', 'Ein Bandscheibenvorfall hier strahlt in Arm und Finger aus.'],
  tspine: ['Brustwirbelsäule', '#66d0c0', 'Zwölf Wirbel, an denen die Rippen ansetzen. Recht steif und dadurch stabil.', 'Bei Osteoporose brechen diese Wirbel besonders oft.'],
  lspine: ['Lendenwirbelsäule', '#4fbfae', 'Fünf kräftige Wirbel tragen den Oberkörper.', 'Die meisten Bandscheibenvorfälle liegen zwischen L4 und S1 und können ins Bein ausstrahlen.'],
  disc: ['Bandscheiben', '#ffd36b', 'Polster aus Faserring und Gallertkern zwischen den Wirbeln.', 'Tritt der Kern aus, kann er auf einen Nerv drücken.'],
  thorax: ['Brustkorb', '#8fb8ff', 'Schützt Herz und Lunge und bewegt sich bei jedem Atemzug.', 'Gebrochene Rippen schmerzen beim Atmen und können die Lunge verletzen (Pneumothorax).'],
  shoulder: ['Schultergürtel', '#ffb45e', 'Verbindet Arm und Rumpf, hauptsächlich über Muskeln. Das macht die Schulter sehr beweglich.', 'Das Schlüsselbein bricht häufig bei einem Sturz auf die Schulter.'],
  arm: ['Arm', '#ff9f7a', 'Oberarm, Elle und Speiche. Beim Drehen der Hand wandert die Speiche um die Elle.', 'Ein Bruch im Oberarmschaft kann den Nervus radialis verletzen: Die Hand fällt herab.'],
  hand: ['Hand', '#ff8fa3', 'Jede Hand hat 27 Knochen und ist dadurch extrem geschickt.', 'Nach einem Sturz aufs Handgelenk ist oft das Kahnbein gebrochen. Es heilt schlecht und wird leicht übersehen.'],
  pelvis: ['Becken', '#c3a6ff', 'Überträgt das Gewicht vom Rumpf auf die Beine und schützt die Beckenorgane.', 'Ein instabiler Beckenbruch kann lebensgefährlich stark bluten.'],
  leg: ['Bein', '#8fe08a', 'Trägt den Körper. Der Oberschenkelknochen ist der längste Knochen des Menschen.', 'Der Oberschenkelhalsbruch ist im Alter häufig und wird meist operiert.'],
  foot: ['Fuß', '#b6e37c', 'Jeder Fuß hat 26 Knochen. Längs- und Quergewölbe federn jeden Schritt.', 'Knickt man um, reißt meist das vordere Außenband.']
};
// Englisch (klein, ohne Seite) → [Deutsch, Latein, Gruppe, eigener Text?]
const T = {
  'atlas': ['Atlas, 1. Halswirbel', 'Atlas (C1)', 'cspine', 'Trägt den Kopf. Das Nicken passiert zwischen Schädel und Atlas.'],
  'axis': ['Axis, 2. Halswirbel', 'Axis (C2)', 'cspine', 'Sein Zahn ist die Achse, um die sich der Kopf dreht.'],
  'sacrum': ['Kreuzbein', 'Os sacrum', 'pelvis', 'Fünf verschmolzene Wirbel, die das Becken hinten schließen.'],
  'frontal bone': ['Stirnbein', 'Os frontale', 'skull'], 'occipital bone': ['Hinterhauptbein', 'Os occipitale', 'skull', 'Durch sein großes Loch (Foramen magnum) tritt das Rückenmark aus dem Schädel.'],
  'parietal bone': ['Scheitelbein', 'Os parietale', 'skull'], 'temporal bone': ['Schläfenbein', 'Os temporale', 'skull', 'Enthält Mittel- und Innenohr mit den kleinsten Knochen des Körpers.'],
  'sphenoid bone': ['Keilbein', 'Os sphenoidale', 'skull', 'In seiner Grube, dem Türkensattel, sitzt die Hirnanhangsdrüse.'], 'ethmoid': ['Siebbein', 'Os ethmoidale', 'skull', 'Durch seine Siebplatte ziehen die Riechfäden ins Gehirn.'],
  'vomer': ['Pflugscharbein', 'Vomer', 'skull'], 'maxilla': ['Oberkiefer', 'Maxilla', 'skull'], 'mandible': ['Unterkiefer', 'Mandibula', 'skull', 'Einziger beweglicher Knochen des Gesichtsschädels.'],
  'zygomatic bone': ['Jochbein', 'Os zygomaticum', 'skull'], 'nasal bone': ['Nasenbein', 'Os nasale', 'skull'], 'palatine bone': ['Gaumenbein', 'Os palatinum', 'skull'], 'major alar cartilage': ['Nasenflügelknorpel', 'Cartilago alaris major', 'skull'],
  'upper teeth': ['Obere Zähne', 'Dentes superiores', 'teeth'], 'lower teeth': ['Untere Zähne', 'Dentes inferiores', 'teeth'],
  'hyoid bone': ['Zungenbein', 'Os hyoideum', 'larynx', 'Der einzige Knochen, der mit keinem anderen Knochen ein Gelenk bildet.'], 'thyroid cartilage': ['Schildknorpel', 'Cartilago thyroidea', 'larynx', 'Bildet den Adamsapfel.'], 'cricoid cartilage': ['Ringknorpel', 'Cartilago cricoidea', 'larynx'],
  'arytenoid cartilage': ['Stellknorpel', 'Cartilago arytenoidea', 'larynx'], 'corniculate cartilage': ['Hörnchenknorpel', 'Cartilago corniculata', 'larynx'], 'cuneiform cartilage': ['Keilknorpel', 'Cartilago cuneiformis', 'larynx'],
  'manubrium': ['Handgriff des Brustbeins', 'Manubrium sterni', 'thorax'], 'body of sternum': ['Brustbeinkörper', 'Corpus sterni', 'thorax', 'Auf seiner unteren Hälfte liegt der Druckpunkt bei der Herzdruckmassage.'], 'xiphoid process': ['Schwertfortsatz', 'Processus xiphoideus', 'thorax'],
  'clavicle': ['Schlüsselbein', 'Clavicula', 'shoulder', 'Einzige knöcherne Verbindung zwischen Arm und Rumpf.'], 'scapula': ['Schulterblatt', 'Scapula', 'shoulder', 'Gleitet frei über den Brustkorb und trägt die flache Gelenkpfanne der Schulter.'],
  'humerus': ['Oberarmknochen', 'Humerus', 'arm', 'Seine Rückseite wird vom Nervus radialis umschlungen.'], 'ulna': ['Elle', 'Ulna', 'arm', 'Bildet mit dem Oberarm das Scharnier im Ellenbogen.'], 'radius': ['Speiche', 'Radius', 'arm', 'Trägt den größten Teil des Handgelenks. Beim Sturz auf die Hand bricht sie am häufigsten.'],
  'scaphoid': ['Kahnbein', 'Os scaphoideum', 'hand', 'Wird von der Fingerseite her durchblutet. Nach einem Bruch kann der körpernahe Teil deshalb absterben.'], 'lunate': ['Mondbein', 'Os lunatum', 'hand'], 'triquetral': ['Dreiecksbein', 'Os triquetrum', 'hand'], 'pisiform': ['Erbsenbein', 'Os pisiforme', 'hand'],
  'trapezium': ['Großes Vieleckbein', 'Os trapezium', 'hand', 'Bildet mit dem Daumen ein Sattelgelenk. Dadurch kann der Daumen allen Fingern gegenüberstehen.'], 'trapezoid': ['Kleines Vieleckbein', 'Os trapezoideum', 'hand'], 'capitate': ['Kopfbein', 'Os capitatum', 'hand'], 'hamate': ['Hakenbein', 'Os hamatum', 'hand'],
  'hip bone': ['Hüftbein', 'Os coxae', 'pelvis', 'Entsteht aus Darmbein, Sitzbein und Schambein, die in der Jugend verschmelzen.'],
  'femur': ['Oberschenkelknochen', 'Femur', 'leg', 'Längster und einer der stabilsten Knochen des Körpers.'], 'patella': ['Kniescheibe', 'Patella', 'leg', 'Liegt in der Sehne des Oberschenkelmuskels und verbessert dessen Hebel.'], 'tibia': ['Schienbein', 'Tibia', 'leg', 'Trägt das Gewicht im Unterschenkel. Vorn liegt sie direkt unter der Haut.'], 'fibula': ['Wadenbein', 'Fibula', 'leg', 'Trägt kaum Gewicht, stabilisiert aber das Sprunggelenk.'],
  'talus': ['Sprungbein', 'Talus', 'foot', 'Überträgt das gesamte Körpergewicht auf den Fuß. An ihm setzt kein Muskel an.'], 'calcaneus': ['Fersenbein', 'Calcaneus', 'foot', 'Größter Fußknochen. Hier setzt die Achillessehne an.'], 'navicular bone of foot': ['Kahnbein des Fußes', 'Os naviculare', 'foot'], 'cuboid bone': ['Würfelbein', 'Os cuboideum', 'foot'],
  'medial cuneiform bone': ['Inneres Keilbein', 'Os cuneiforme mediale', 'foot'], 'intermediate cuneiform bone': ['Mittleres Keilbein', 'Os cuneiforme intermedium', 'foot'], 'lateral cuneiform bone': ['Äußeres Keilbein', 'Os cuneiforme laterale', 'foot'], 'sesamoid bone of foot': ['Sesambein des Fußes', 'Os sesamoideum', 'foot']
};
const FING = { thumb: ['Daumen', 1], 'index finger': ['Zeigefinger', 2], 'middle finger': ['Mittelfinger', 3], 'ring finger': ['Ringfinger', 4], 'little finger': ['Kleiner Finger', 5] };
const TOE = { 'big toe': ['Großzehe', 1], 'second toe': ['2. Zehe', 2], 'third toe': ['3. Zehe', 3], 'fourth toe': ['4. Zehe', 4], 'little toe': ['Kleinzehe', 5] };
const PH = { Proximal: ['Grundglied', 'proximalis'], Middle: ['Mittelglied', 'media'], Distal: ['Endglied', 'distalis'] };
export function bone(raw) {
  const en = raw.replace(/_/g, ' ').replace(/ \d+$/, '');
  const side = /\bleft\b/i.test(en) ? 'links' : /\bright\b/i.test(en) ? 'rechts' : '';
  const b = en.replace(/\b(left|right) /i, '').toLowerCase(); let m, r;
  const C = s => s[0].toUpperCase() + s.slice(1);
  if (T[b]) r = T[b];
  else if ((m = b.match(/^(\w+) (cervical|thoracic|lumbar) vertebra$/))) { const g = { cervical: ['Halswirbel', 'cspine', 'C'], thoracic: ['Brustwirbel', 'tspine', 'Th'], lumbar: ['Lendenwirbel', 'lspine', 'L'] }[m[2]], o = ORD[C(m[1])]; r = [`${o} ${g[0]}`, `${g[2]}${parseInt(o)}`, g[1]]; if (g[2] === 'C' && o === '7.') r[3] = 'Sein langer Dornfortsatz ist im Nacken gut zu tasten.'; }
  else if ((m = b.match(/^intervertebral disk(?: of (?:(\w+) (cervical|thoracic|lumbar) vertebra|(axis)))?$/))) { r = ['Bandscheibe' + (m[3] ? ' unter C2' : m[1] ? ` unter ${{ cervical: 'C', thoracic: 'Th', lumbar: 'L' }[m[2]]}${parseInt(ORD[C(m[1])])}` : ''), 'Discus intervertebralis', 'disc']; }
  else if ((m = b.match(/^(\w+) (rib|costal cartilage)$/))) { const o = ORD[C(m[1])], n = parseInt(o); r = m[2] === 'rib' ? [`${o} Rippe`, `Costa ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n]}`, 'thorax', n <= 7 ? 'Echte Rippe: direkt mit dem Brustbein verbunden.' : n <= 10 ? 'Falsche Rippe: nur indirekt über den Rippenbogen mit dem Brustbein verbunden.' : 'Freie Rippe: endet in der Bauchwand.'] : [`${o} Rippenknorpel`, 'Cartilago costalis', 'thorax', 'Elastisch. Macht die Atembewegung möglich.']; }
  else if ((m = b.match(/^(\w+) (metacarpal|metatarsal) bone$/))) { const n = parseInt(ORD[C(m[1])]), h = m[2] === 'metacarpal'; r = [`${n}. Mittel${h ? 'hand' : 'fuß'}knochen`, `Os meta${h ? 'carpale' : 'tarsale'} ${ROM[n]}`, h ? 'hand' : 'foot']; }
  else if ((m = b.match(/^(proximal|middle|distal) phalanx of (.+)$/))) { const p = PH[C(m[1])], f = FING[m[2]] || TOE[m[2]]; r = [`${p[0]}, ${f[0]}`, `Phalanx ${p[1]} ${ROM[f[1]]}`, FING[m[2]] ? 'hand' : 'foot']; }
  if (!r) return null;
  const G = GROUPS[r[2]];
  return { name: r[0] + (side ? ` (${side})` : ''), latin: r[1], group: r[2], func: r[3] || G[2], clinic: G[3] };
}
export const TOURS = [
  { title: 'Von Kopf bis Fuß', text: 'Die großen Knochen im Überblick', steps: [['Frontal bone', 'Der Schädel schützt das Gehirn wie ein Helm.'], ['Seventh cervical vertebra', 'Die Wirbelsäule trägt den Kopf und schützt das Rückenmark.'], ['Body of sternum', 'Brustbein und Rippen schützen Herz und Lunge.'], ['Left humerus', 'Der Oberarmknochen bewegt sich im Kugelgelenk der Schulter.'], ['Left hip bone', 'Das Becken gibt das Gewicht an die Beine weiter.'], ['Left femur', 'Der Oberschenkelknochen ist der längste Knochen.'], ['Left talus', 'Auf dem Sprungbein lastet am Ende dein ganzes Gewicht.']] },
  { title: 'Das Handgelenk', text: 'Acht kleine Knochen in zwei Reihen', steps: [['Left scaphoid', 'Erste Reihe, Daumenseite: das Kahnbein.'], ['Left lunate', 'Daneben das Mondbein.'], ['Left triquetral', 'Dann das Dreiecksbein.'], ['Left pisiform', 'Darauf sitzt das Erbsenbein.'], ['Left trapezium', 'Zweite Reihe, wieder am Daumen: das große Vieleckbein.'], ['Left trapezoid', 'Das kleine Vieleckbein.'], ['Left capitate', 'Das Kopfbein in der Mitte.'], ['Left hamate', 'Zum Schluss das Hakenbein.']] },
  { title: 'Typische Brüche', text: 'Wo Knochen am häufigsten nachgeben', steps: [['Left radius', 'Sturz auf die ausgestreckte Hand: Die Speiche bricht handgelenksnah.'], ['Left clavicle', 'Sturz auf die Schulter: Das Schlüsselbein bricht meist in der Mitte.'], ['Left femur', 'Sturz im Alter: Der Oberschenkelhals bricht.'], ['Left fibula', 'Umknicken: Das Wadenbein bricht am Außenknöchel.'], ['First lumbar vertebra', 'Osteoporose: Ein Wirbelkörper sackt zusammen.']] }
];
