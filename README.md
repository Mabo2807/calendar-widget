# Calendar Widget für SAP Analytics Cloud

Ein Custom Widget für SAP Analytics Cloud (SAC) das Ereignisse aus einem SAC-Datenmodell als interaktiven Kalender anzeigt.

## Ansichten

| Ansicht | Beschreibung |
|---|---|
| **Jahresansicht** | ECharts Heatmap — zeigt Ereignisdichte über das gesamte Jahr |
| **Monatsansicht** | Klassisches Monatsgrid mit farbigen Event-Chips (Standard) |
| **Wochenansicht** | Google-Calendar-Stil Timeline mit Stundenraster |
| **Tagesansicht** | Detailansicht eines Tages — öffnet sich beim Klick auf einen Tag |

## Installation & GitHub Pages Hosting

### Schritt 1: Repository auf GitHub erstellen

1. Gehe zu [github.com](https://github.com) → **New repository**
2. Name: `calendar-widget` (oder beliebig)
3. Sichtbarkeit: **Public** (für kostenlose GitHub Pages)
4. Repository erstellen

### Schritt 2: Code hochladen

```bash
git remote add origin https://github.com/DEIN-USERNAME/calendar-widget.git
git push -u origin master
```

### Schritt 3: GitHub Pages aktivieren

1. Repository-Seite öffnen → **Settings** Tab
2. Links im Menü: **Pages**
3. Source: **Deploy from a branch**
4. Branch: `master` (oder `main`), Ordner: `/ (root)`
5. **Save** klicken
6. Nach 1–2 Minuten ist das Widget erreichbar unter:
   `https://DEIN-USERNAME.github.io/calendar-widget/`

### Schritt 4: Widget in SAC hochladen

1. SAC öffnen → **Analytic Applications** oder **Stories**
2. Oben rechts: Menü → **Custom Widgets**
3. **+** (Neues Widget hinzufügen)
4. Widget-URL eingeben:
   ```
   https://DEIN-USERNAME.github.io/calendar-widget/calendar-widget.json
   ```
5. Widget laden → es erscheint in der Widget-Palette

## Verwendung in einer SAC Story

### Data Binding konfigurieren

1. Widget auf die Story-Seite ziehen
2. Im **Builder Panel** (rechts) erscheint die Konfiguration
3. Klicke auf **Daten-Verknüpfung** (oben im Builder)
4. Weise diese Feeds deinem Modell zu:
   - **Datum** → Datum-Dimension (Format YYYY-MM-DD)
   - **Titel** → Name/Beschreibung des Events
   - **Kategorie** *(optional)* → Typ des Events für Farbzuordnung
   - **Uhrzeit** *(optional)* → Uhrzeit als HH:MM für Timeline-Ansicht

### Farben anpassen

Im **Styling Panel** (Pinsel-Icon im Builder) kannst du Farben pro Kategorie festlegen.

### SAC Scripting

```javascript
// Ansicht wechseln
CalendarWidget_1.setView("week");

// Zu einem Datum springen
CalendarWidget_1.navigateTo("2025-06-15");

// Daten neu laden
CalendarWidget_1.refresh();
```

### Auf Klick-Events reagieren

```javascript
// Wenn ein Tag angeklickt wird, andere Widgets filtern
CalendarWidget_1.onDateClick = function(event) {
  // event.date  = "2025-04-07"
  // event.events = [{ date, title, category, time }, ...]
  Tabelle_1.setFilter("Datum", event.date);
};
```

## Properties

| Property | Typ | Standard | Beschreibung |
|---|---|---|---|
| `currentView` | String | `"month"` | Aktive Ansicht: `year`, `month`, `week`, `day` |
| `currentDate` | String | Heute | ISO-Datum als Ausgangspunkt (YYYY-MM-DD) |
| `colorScheme` | Object | SAP Accents | `{ "Meeting": "#0070f2", "Feiertag": "#d27700" }` |
| `showWeekends` | Boolean | `true` | Wochenenden ein-/ausblenden |
| `firstDayOfWeek` | Integer | `1` | Wochenbeginn: `1` = Montag, `0` = Sonntag |

## Technologie

- Vanilla JavaScript (ES6+), kein Framework, kein Build-Schritt
- [ECharts 5](https://echarts.apache.org/) (CDN, nur für Jahresansicht)
- Web Components (Shadow DOM + Custom Elements)
- SAP Fiori Morning Horizon Design Tokens
