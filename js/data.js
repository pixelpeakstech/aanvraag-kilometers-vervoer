// ==========================================================
// INHOUD VAN DE REIS: pas hier tijden, plaatsen en teksten aan.
// De kaart in sectie 02 en de vergelijking eronder worden hieruit opgebouwd.
// ==========================================================
window.STORY = {

  // Plaatsen op de kaart. x en y zijn posities op een vlak van 600 x 560.
  // label.dx / label.dy verschuift de naam, label.anchor = "start" | "middle" | "end".
  stops: [
    { name: "Baltic State",  x: 470, y: 215, label: { dx: 0,   dy: -16, anchor: "middle" } },
    { name: "Delfzijl West", x: 425, y: 252, label: { dx: 14,  dy: 22,  anchor: "start"  } },
    { name: "Sauwerd",       x: 130, y: 470, label: { dx: 0,   dy: 32,  anchor: "middle" } },
    { name: "Uithuizen",     x: 200, y: 112, label: { dx: -14, dy: 5,   anchor: "end"    } },
    { name: "Woning",        x: 240, y: 80,  label: { dx: 14,  dy: 4,   anchor: "start"  } }
  ],

  // De stappen van de reis met openbaar vervoer, in volgorde.
  // mode: "walk" | "train" | "wait"
  // from / to: nummer van de plaats hierboven (0 = eerste). Bij "wait": at.
  // min / max: minuten. energy: hoeveel procent energie dit kost (voorbeeldwaarde!).
  // curve: hoe bol de lijn staat (0 = recht). side: aan welke kant het tijdlabel staat (1 of -1).
  legs: [
    { mode: "walk",  from: 0, to: 1, min: 10, max: 15, energy: 8, curve: 0,
      title: "Met de rolstoel naar het station",
      text:  "Ongeveer een halve kilometer van Baltic State naar station Delfzijl West. Volgens Google Maps 10 tot 15 minuten." },

    { mode: "train", from: 1, to: 2, min: 25, max: 25, energy: 8, curve: 0.12, stops: 5, side: -1,
      title: "Trein naar Sauwerd",
      text:  "25 minuten in de trein, met 5 stops onderweg." },

    { mode: "wait",  at: 2, min: 15, max: 15, energy: 12,
      title: "Wachten op de overstap in Sauwerd",
      text:  "Ongeveer 15 minuten wachten op de aansluiting naar Uithuizen." },

    { mode: "train", from: 2, to: 3, min: 25, max: 25, energy: 8, curve: -0.12, stops: 5, side: 1,
      title: "Trein naar Uithuizen",
      text:  "Weer 25 minuten in de trein, met 5 stops onderweg." },

    { mode: "walk",  from: 3, to: 4, min: 5, max: 5, energy: 4, curve: 0,
      title: "Het laatste stuk naar de woning van zijn vrouw",
      text:  "Vanaf station Uithuizen nog ongeveer 5 minuten naar de woning." }
  ],

  // Tekst als de reis klaar is
  arrival: {
    title: "Aangekomen",
    text:  "Dit is één kant op. Terug moet hetzelfde nog een keer. Hieronder zie je beide ritten samen."
  },

  // Het busje: rechtstreeks. LET OP: de minuten en energie zijn nu een schatting.
  taxi: {
    minutes: 25,
    estimate: true,           // zet op false zodra de tijd klopt
    energy: 8,                // voorbeeldwaarde, zie opmerking bij energie
    title: "Met het busje",
    text:  "Rechtstreeks van deur tot deur, met iemand van de familie erbij."
  },

  // Uitleg onder de vergelijking
  energyNote: "De energiebalk is indicatief. De percentages zijn voorbeeldwaarden en moeten met de familie en de zorg worden ingevuld.",
  energyIsPlaceholder: true
};
