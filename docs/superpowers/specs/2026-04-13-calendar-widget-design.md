# SAC Custom Widget: Calendar Widget — Design Spec

**Datum:** 2026-04-13  
**Status:** Approved  
**Projekt:** `calendar-widget` (SAP Analytics Cloud Custom Widget)

---

## 1. Ziel

Ein SAC Custom Widget, das Ereignisse/Termine aus einem SAC-Datenmodell als interaktiven Kalender anzeigt. Primärfokus ist eine übersichtliche Monatsansicht mit Heatmap-Färbung. Zusätzlich stehen Jahres-, Wochen- und Tagesansicht zur Verfügung. Das Widget fügt sich nahtlos in das SAP Fiori Horizon Design ein und unterstützt Data Binding sowie SAC-Events für die Story-übergreifende Filterung.

---

## 2. Widget-Typ

**Ereignis-Kalender** (kein KPI-Heatmap):

- Jede Zeile im SAC-Datenmodell ist ein einzelnes Event
- Die Heatmap-Färbung zeigt die **Anzahl Events pro Tag** (Dichte)
- Klick auf einen Tag filtert andere Widgets in der Story

---

## 3. Architektur

### Ansatz: Hybrid (ECharts + HTML/CSS)

- **ECharts 5 (CDN)**: Nur für die Jahres-Heatmap-Ansicht — lazy geladen
- **HTML/CSS Grid + Vanilla JS**: Monats-, Wochen- und Tagesansicht
- **Web Components**: Shadow DOM, SAC Lifecycle Hooks

### Dateistruktur

```
calendar-widget/
├── calendar-widget.json          # SAC Widget-Manifest (ersetzt widget.json)
├── icon.png                      # Widget-Icon 16×16
├── .gitignore
├── README.md
├── src/
│   ├── calendar-widget.js        # Haupt-Web-Component (ersetzt main.js)
│   ├── calendar-builder.js       # Builder Panel (ersetzt builder.js)
│   ├── calendar-styling.js       # Styling Panel (neu)
│   └── calendar-widget.css       # Alle Styles (ersetzt styles/widget.css)
└── docs/
    └── superpowers/specs/
        └── 2026-04-13-calendar-widget-design.md
```

> **Hinweis:** Die beim Projektstart angelegten Dateien `widget.json`, `src/main.js`, `src/builder.js` und `styles/widget.css` werden durch die neuen Dateien ersetzt.

---

## 4. SAC-Manifest (`calendar-widget.json`)

### Identifikation

```json
{
  "id": "com.custom.calendarwidget",
  "version": "1.0.0",
  "name": "Calendar Widget",
  "description": "Ereignis-Kalender mit Heatmap für SAP Analytics Cloud",
  "newInstancePrefix": "CalendarWidget",
  "vendor": "",
  "license": "internal use",
  "main": "src/calendar-widget.js",
  "builder": "src/calendar-builder.js",
  "styling": "src/calendar-styling.js"
}
```

### Properties

| Property | Typ | Default | Beschreibung |
|---|---|---|---|
| `currentView` | `string` | `"month"` | Aktive Ansicht: `"year"` \| `"month"` \| `"week"` \| `"day"` |
| `currentDate` | `string` | Heute (ISO) | Angezeigter Zeitraum (ISO-Datum-String) |
| `colorScheme` | `object` | SAP Accents | Kategorie → Hex-Farbe: `{ "Meeting": "#0070f2", "Feiertag": "#d27700" }` |
| `showWeekends` | `boolean` | `true` | Wochenende anzeigen |
| `firstDayOfWeek` | `number` | `1` | Wochenbeginn: `0` = Sonntag, `1` = Montag |

### Data Binding (im Builder Panel konfigurierbar)

| Binding-Key | SAC-Typ | Pflicht | Beschreibung |
|---|---|---|---|
| `dateColumn` | Datum-Dimension | Ja | Datum des Events |
| `titleColumn` | Dimension | Ja | Anzeigename des Events |
| `categoryColumn` | Dimension | Nein | Kategorie für Farbzuordnung |
| `timeColumn` | Dimension | Nein | Uhrzeit als `"HH:MM"` für Timeline-Ansicht |

### Methods

| Method | Parameter | Beschreibung |
|---|---|---|
| `setView(view)` | `"year"` \| `"month"` \| `"week"` \| `"day"` | Ansicht wechseln |
| `navigateTo(isoDate)` | ISO-Datum-String | Zu einem Datum springen |
| `refresh()` | — | Daten neu laden |

### Events

| Event | Payload | Beschreibung |
|---|---|---|
| `onDateClick` | `{ date: string, events: Event[] }` | Tag angeklickt → für SAC-Filterung |
| `onEventClick` | `{ event: Event }` | Einzelnes Event angeklickt |

**Event-Objekt:**

```ts
type Event = {
  date: string;      // ISO-Datum "YYYY-MM-DD"
  title: string;     // Anzeigename
  category: string;  // Kategorie (leer wenn nicht gebunden)
  time?: string;     // "HH:MM" — nur wenn timeColumn gebunden
}
```

---

## 5. Die vier Ansichten

### 5.1 Jahresansicht (ECharts Heatmap)

- ECharts `calendar`-Serie, Datenquelle: Anzahl Events pro Tag
- Farbskala: SAP-Blautöne (`#e8f0fe` → `#003d8f`) in 5 Stufen
- Legende mit Kategorie-Badges unterhalb
- ECharts wird **lazy geladen** — nur wenn diese Ansicht aktiv ist

### 5.2 Monatsansicht (Primäransicht / Standard)

- CSS Grid 7×6 (Mo–So)
- Jeder Tag-Zelle: Tagesnummer + bis zu 3 Event-Chips (Overflow: "+N mehr")
- Heatmap-Hintergrundfarbe der Zelle = Eventdichte (5-stufig)
- Heute: blauer Kreis um Tagesnummer (`#0070f2`), blaue Border
- Wochenenden: leicht grauer Hintergrund, rötliche Tagesnummer

### 5.3 Wochenansicht (Timeline)

- Google-Calendar-Stil: Stundenzeilen (Y-Achse) × 7 Tage (X-Achse)
- Events als positionierte farbige Blöcke (top + height = Uhrzeit + Dauer)
- Heute-Spalte hervorgehoben
- Wochenend-Spalten: grauer Hintergrund
- Fallback wenn `timeColumn` nicht gebunden: Events als Ganztags-Streifen

### 5.4 Tagesansicht

- Gleiche Timeline-Struktur, aber nur 1 Tag-Spalte
- Events mit Titel + Uhrzeit + Kategorie in der Block-Beschriftung
- Wird automatisch beim Klick auf einen Tag aktiviert (und feuert `onDateClick`)

---

## 6. Interaktionsfluss (Klick auf Tag)

```
Nutzer klickt Tag im Monatsgrid
  → Widget wechselt zur Tagesansicht für diesen Tag
  → Widget feuert SAC-Event: onDateClick { date, events[] }
  → SAC-Story kann dieses Event nutzen um andere Widgets zu filtern
```

---

## 7. Styling (SAP Fiori Horizon Tokens)

Alle Farben werden als CSS Custom Properties definiert, abgeleitet von `sap_horizon`:

```css
--sap-brand:           #0070f2   /* sapBrandColor — Primär, Heute-Markierung */
--sap-highlight:       #0064d9   /* sapHighlightColor — Links */
--sap-bg:              #f5f6f7   /* sapBackgroundColor */
--sap-tile-bg:         #ffffff   /* sapTileBackground */
--sap-text:            #131e29   /* sapTextColor */
--sap-text-secondary:  #556b82   /* sapContent_LabelColor */
--sap-border:          #d9d9d9   /* sapField_BorderColor */
--sap-shell:           #ffffff   /* sapShellColor */
--sap-positive:        #256f3a   /* sapPositiveColor */
--sap-negative:        #aa0808   /* sapNegativeColor */
--sap-critical:        #e76500   /* sapCriticalColor */
/* Kategorie-Farben: sapAccentColor1–8 */
--sap-accent1:         #d27700
--sap-accent3:         #ba066c
--sap-accent6:         #0057d2
--sap-accent7:         #046c7a
--sap-accent8:         #256f3a
```

**Typography:** Font-Family `'72', Arial, sans-serif` — SAP 72 ist in SAC verfügbar.

---

## 8. Builder Panel (`calendar-builder.js`)

Web Component für den SAC Story Builder (Design-Modus). Enthält:

- Dropdown für `dateColumn` → verfügbare Datum-Dimensionen
- Dropdown für `titleColumn` → verfügbare Dimensionen
- Dropdown für `categoryColumn` → optional
- Dropdown für `timeColumn` → optional
- Checkbox `showWeekends`
- Radio `firstDayOfWeek` (Mo / So)

---

## 9. Styling Panel (`calendar-styling.js`)

Web Component für den SAC Story Styling-Tab. Enthält:

- Farbpicker pro Kategorie (generiert `colorScheme`-Property)
- Default-Ansicht auswählen (`currentView`)
- Datumsbereich-Einschränkung (optional, v1.1)

---

## 10. GitHub Pages Hosting

1. Git-Repository im `calendar-widget/`-Ordner initialisieren
2. Auf GitHub pushen (Public Repository empfohlen für GitHub Pages)
3. Settings → Pages → Branch `main` → Ordner `/root`
4. Widget-URL in SAC: `https://<username>.github.io/<repo>/calendar-widget.json`

**ECharts CDN:** `https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js`  
**CORS:** GitHub Pages liefert korrekte CORS-Header — kein zusätzlicher Proxy nötig.

---

## 11. Out of Scope (v1.0)

- Datumsbereich-Einschränkung im Styling Panel
- Wiederkehrende Events (Recurrence)
- Drag & Drop zum Verschieben von Events
- Export (iCal, PDF)
- Tagesansicht mit überlappenden Events (Side-by-Side-Columns)
