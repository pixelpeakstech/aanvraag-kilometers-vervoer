# Aanvraag kilometers vervoer

Een eenvoudige scrollstory-website. Geen build-stap nodig: open `index.html` in je browser.

## Bestanden

| Bestand | Waarvoor |
|---|---|
| `index.html` | Alle content, opgedeeld in secties (scroll-momenten) |
| `css/style.css` | Stijl. Bovenaan staan variabelen voor kleuren, fonts en ruimtes |
| `js/main.js` | Inschuif-animatie en voortgangsbalk |

## Content aanpassen

- Open `index.html`. Alles tussen `[haakjes]` is plaatshouder-tekst.
- Elke `<section class="scene">` is één scroll-moment met één boodschap.
- Sectie toevoegen of verwijderen: kopieer of verwijder een hele `<section>`.
- Class `reveal` laat een element inschuiven. Haal hem weg als dat niet moet.

## Stijl aanpassen

- Kleuren en lettertypen: de `:root` variabelen bovenaan `css/style.css`.
- Afwisselende achtergronden: `scene--alt` (licht) en `scene--dark` (donker) in `index.html`.
- Eigen lettertype: voeg een Google Fonts `<link>` toe in `<head>` en pas `--font-body` / `--font-heading` aan.

## Verhaallijn (standaardvolgorde)

1. Hero: het probleem in één zin
2. De situatie
3. De reis (route stap voor stap)
4. Waar het knelt
5. Wat het betekent
6. Wat professionals zeggen
7. Ons voorstel
8. Afsluiting en contact

## Lokaal bekijken

Dubbelklik op `index.html`, of start een lokale server:

```
python3 -m http.server 8000
```

en ga naar http://localhost:8000.
