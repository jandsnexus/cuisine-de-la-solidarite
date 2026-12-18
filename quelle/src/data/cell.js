export const GROUPS = { hull: ['Hülle und Gerüst', '#7fb4ff'], info: ['Information', '#c3a6ff'], factory: ['Herstellung und Versand', '#7fe0d4'], energy: ['Energie', '#ffb45e'], waste: ['Abbau', '#ff9fb8'] };
export const C = {
  membrane: ['Zellmembran', 'Plasmamembran', 'hull', 'Doppelschicht aus Fetten mit Eiweißen darin. Sie entscheidet, was hinein und hinaus darf.', 'Bei Mukoviszidose ist ein Chloridkanal in der Membran defekt.'],
  nucleus: ['Zellkern', 'Nucleus', 'info', 'Enthält die DNA: 46 Chromosomen mit rund 20.000 proteincodierenden Genen.', 'Schäden an der DNA im Zellkern können zu Krebs führen.'],
  nucleolus: ['Kernkörperchen', 'Nucleolus', 'info', 'Hier entstehen die Bausteine der Ribosomen.', 'In Krebszellen ist es oft vergrößert, weil sie viel Eiweiß herstellen.'],
  rer: ['Raues ER', 'Endoplasmatisches Retikulum mit Ribosomen', 'factory', 'Faltet Eiweiße, die für Membran oder Export bestimmt sind.', 'Falsch gefaltete Eiweiße stauen sich hier. Das spielt bei manchen Formen von Diabetes eine Rolle.'],
  ser: ['Glattes ER', 'Endoplasmatisches Retikulum ohne Ribosomen', 'factory', 'Stellt Fette und Steroidhormone her, speichert Kalzium und entgiftet.', 'In der Leber baut es Medikamente ab. Bei regelmäßigem Alkohol vermehrt es sich.'],
  ribosome: ['Ribosomen', 'Ribosomen', 'factory', 'Lesen die mRNA und bauen daraus Eiweiße.', 'Viele Antibiotika blockieren gezielt die Ribosomen von Bakterien.'],
  golgi: ['Golgi-Apparat', 'Apparatus Golgiensis', 'factory', 'Poststelle der Zelle: verändert, sortiert und verpackt Eiweiße.', 'Seltene angeborene Glykosylierungsstörungen betreffen Schritte in ER und Golgi.'],
  vesicle: ['Vesikel', 'Transportbläschen', 'factory', 'Bringen Fracht vom ER zum Golgi und weiter zur Membran.', 'Botulinumtoxin (Botox) verhindert, dass Nervenzellen ihre Vesikel ausschütten.'],
  mito: ['Mitochondrien', 'Mitochondrium', 'energy', 'Gewinnen aus Nährstoffen und Sauerstoff ATP, den Treibstoff der Zelle. Sie haben eigene DNA, die fast nur von der Mutter kommt.', 'Defekte treffen vor allem Muskeln und Gehirn, weil diese viel Energie brauchen.'],
  lysosome: ['Lysosomen', 'Lysosoma', 'waste', 'Zerlegen alte Zellteile und aufgenommene Stoffe mit Enzymen.', 'Fehlt ein Enzym, sammelt sich Abfall an, zum Beispiel beim Tay-Sachs-Syndrom.'],
  peroxisome: ['Peroxisomen', 'Peroxisoma', 'waste', 'Bauen sehr lange Fettsäuren ab und machen Wasserstoffperoxid unschädlich.', 'Beim Zellweger-Syndrom fehlen funktionierende Peroxisomen.'],
  centrosome: ['Zentrosom', 'Zwei Zentriolen', 'hull', 'Organisiert die Mikrotubuli und zieht bei der Zellteilung die Chromosomen auseinander.', 'Krebszellen haben oft zu viele Zentrosomen und teilen ihre Chromosomen ungleich.'],
  skeleton: ['Zytoskelett', 'Mikrotubuli', 'hull', 'Gibt der Zelle Form und dient als Schiene für Transporte.', 'Das Krebsmittel Paclitaxel blockiert die Mikrotubuli und damit die Zellteilung.']
};
export const LINKS = 'nucleus-nucleolus nucleus-rer nucleolus-ribosome ribosome-rer rer-vesicle vesicle-golgi golgi-membrane golgi-lysosome rer-ser centrosome-skeleton skeleton-vesicle skeleton-membrane mito-ser peroxisome-ser'.split(' ').map(s => s.split('-'));
export const TOURS = [
  { title: 'Vom Gen zum Eiweiß', text: 'So entsteht ein Protein', steps: [['nucleus', 'Im Zellkern wird das Gen abgelesen. Es entsteht eine Kopie: die mRNA.'], ['ribosome', 'Ribosomen lesen die mRNA in Dreierschritten und verknüpfen Aminosäuren.'], ['rer', 'Im rauen ER wird die Kette gefaltet.'], ['vesicle', 'Ein Vesikel bringt das Eiweiß weiter.'], ['golgi', 'Der Golgi-Apparat verpackt es und gibt ihm eine Adresse.'], ['membrane', 'An der Membran wird es ausgeschüttet oder eingebaut.']] },
  { title: 'Kraftwerk', text: 'Wie die Zelle zu Energie kommt', steps: [['membrane', 'Zucker und Sauerstoff gelangen durch die Membran.'], ['mito', 'In den Mitochondrien entsteht daraus ATP. Dein Körper setzt pro Tag etwa so viel ATP um, wie du wiegst.'], ['skeleton', 'ATP treibt zum Beispiel Motorproteine an, die Fracht über die Mikrotubuli ziehen.']] },
  { title: 'Recycling', text: 'Wie die Zelle aufräumt', steps: [['mito', 'Ein altes Mitochondrium funktioniert nicht mehr.'], ['lysosome', 'Es wird in ein Bläschen eingehüllt und mit einem Lysosom verschmolzen. Das heißt Autophagie.'], ['ribosome', 'Aus den Bausteinen entstehen neue Eiweiße.']] }
];
