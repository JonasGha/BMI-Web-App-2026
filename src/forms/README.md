# Gewichtseingabe

Formular zur Eingabe einer neuen Messung. Aus Gewicht und Körpergröße wird der BMI
berechnet und als Eintrag gespeichert (sichtbar in Tabelle und Dashboard).

## Felder

| Feld        | Einheit | Bereich         | Hinweis                                                       |
|-------------|---------|-----------------|---------------------------------------------------------------|
| Gewicht     | kg      | 0,1 – 500, 0,1er Schritte | Pflichtfeld, wird nach dem Speichern geleert        |
| Körpergröße | cm      | 50 – 260        | Pflichtfeld, wird aus den Einstellungen vorausgefüllt         |

Die Körpergröße gehört zum Profil. Wird sie im Formular geändert, wird sie beim
Speichern auch in den Einstellungen übernommen. So muss sie nicht vorher auf der
Einstellungsseite eingetragen werden, und die BMI-Berechnung schlägt nicht mehr
wegen fehlender Größe fehl.

Nach dem Speichern zeigt das Formular den berechneten BMI und die Kategorie an.
Ungültige Eingaben werden direkt am Feld gemeldet.

## Speicherung

Läuft über `BmiStorage` aus `src/shared/storage.js`:

- Modus `local`: Größe in den Einstellungen, Eintrag im Browser-Speicher.
- Modus `db`: `PUT /api/settings` (nur bei geänderter Größe), danach
  `POST /api/weights` mit `{"weight": 75.5}`. Die API berechnet den BMI mit der
  gespeicherten Größe.

## Styling

`forms.css` übernimmt das Design von Dashboard und Einstellungen: Karte mit
abgerundeten Ecken und leichtem Schatten, Abschnittstitel in Großbuchstaben,
gleiche Farben, Eingabefelder und dunkler Button. Light und Dark Mode folgen
der Einstellung `theme` (`data-theme` am `<html>`), sonst dem System.

Alle Klassen beginnen mit `weight-`, und die Farbvariablen (`--wp-*`) sind auf
`.weight-page` begrenzt. Die Seite wird in `index.html` eingebettet; so
überschreibt sie dort keine anderen Styles.

## Screenshot
![Gewichtseingabe](image.png)
