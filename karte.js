// Hier könnt ihr die Speisekarte ändern.
// preis: "2,50 €" eintragen, sobald die Preise feststehen. Leer = Lücke auf der Seite.
const KARTE = {
  wochen: [
    [
      { tag: "Mo", name: "Chili con oder sin Carne", info: "mit oder ohne Fleisch", preis: "" },
      { tag: "Di", name: "Käse-Lauch-Suppe", info: "", preis: "" },
      { tag: "Mi", name: "Kartoffelsuppe", info: "", preis: "" },
      { tag: "Do", name: "Kohlrabi-Schnitzel", info: "ohne Fleisch", preis: "" },
      { tag: "Fr", name: "Nudeln mit Tomatensoße", info: "ohne Fleisch", preis: "" },
      { tag: "Sa", name: "Kartoffelpüree mit Erbsen und Möhren", info: "ohne Fleisch", preis: "" }
    ],
    [
      { tag: "Mo", name: "Currywurst mit Pommes", info: "mit Fleisch", preis: "" },
      { tag: "Di", name: "Kartoffelauflauf mit Gemüse", info: "ohne Fleisch", preis: "" },
      { tag: "Mi", name: "Linsensuppe", info: "", preis: "" },
      { tag: "Do", name: "Nudeln mit Bolognese", info: "klassisch oder vegan", preis: "" },
      { tag: "Fr", name: "Reis mit Pilz-Sahne-Soße", info: "ohne Fleisch", preis: "" },
      { tag: "Sa", name: "", info: "", preis: "" }
    ]
  ],
  sonntag: { tag: "So", name: "Sonntagsgericht", info: "aufwendiger, jede Woche neu", preis: "" }
};
