# Calendar Widget Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vollständiges SAC Custom Widget mit 4-Ansichten-Kalender (Jahr-Heatmap, Monat, Woche, Tag), SAP Fiori Horizon Styling, Data Binding und SAC-Events.

**Architecture:** Hybrid — ECharts 5 (CDN, lazy-geladen) für die Jahresansicht, HTML/CSS Grid + Vanilla JS für Monat/Woche/Tag. Drei Web Components: Haupt-Widget, Builder Panel, Styling Panel. Kein Build-Schritt — direkt via GitHub Pages hostbar.

**Tech Stack:** Vanilla JS (ES6+), Web Components (Shadow DOM + Custom Elements), ECharts 5 via CDN, CSS Custom Properties (SAP Fiori Horizon tokens), GitHub Pages

---

## Dateiübersicht

| Datei | Aktion | Zweck |
|---|---|---|
| `widget.json` | **Löschen** | Durch `calendar-widget.json` ersetzt |
| `src/main.js` | **Löschen** | Durch `src/calendar-widget.js` ersetzt |
| `src/builder.js` | **Löschen** | Durch `src/calendar-builder.js` ersetzt |
| `styles/widget.css` | **Löschen** | Durch `src/calendar-widget.css` ersetzt |
| `.gitignore` | **Erstellen** | Node modules + .superpowers ausschließen |
| `test/index.html` | **Erstellen** | Lokales Test-Harness (visuell + DOM-Assertions) |
| `calendar-widget.json` | **Erstellen** | SAC Widget-Manifest |
| `src/calendar-widget.css` | **Erstellen** | Alle Styles (SAP Fiori Horizon Tokens) |
| `src/calendar-widget.js` | **Erstellen** | Haupt-Web-Component (alle 4 Ansichten) |
| `src/calendar-builder.js` | **Erstellen** | Builder Panel (Data Binding Konfiguration) |
| `src/calendar-styling.js` | **Erstellen** | Styling Panel (Farben, Ansicht) |
| `icon.png` | **Erstellen** | Platzhalter-Icon (base64 PNG 16×16) |
| `README.md` | **Erstellen** | Anleitung (Installation, Hosting, SAC-Upload) |

---

## Task 1: Projekt aufräumen & Setup

**Files:**
- Delete: `widget.json`, `src/main.js`, `src/builder.js`, `styles/widget.css`
- Create: `.gitignore`
- Create: `test/index.html`

- [ ] **Schritt 1: Alte Dateien löschen**

```bash
cd calendar-widget
rm widget.json src/main.js src/builder.js styles/widget.css
rmdir styles
```

- [ ] **Schritt 2: .gitignore erstellen**

Inhalt von `.gitignore`:

```
node_modules/
.superpowers/
*.log
.DS_Store
Thumbs.db
```

- [ ] **Schritt 3: Test-Harness erstellen**

Erstelle `test/index.html`:

```html
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Calendar Widget – Test Harness</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #f0f2f5; }
    .test-panel { background: #fff; border-bottom: 1px solid #ddd; padding: 12px 16px; }
    h2 { margin: 0 0 8px; font-size: 14px; color: #333; }
    .test-result { display: inline-block; padding: 2px 8px; border-radius: 3px; margin: 2px; font-size: 11px; font-family: monospace; }
    .pass { background: #d4edda; color: #155724; }
    .fail { background: #f8d7da; color: #721c24; }
    .controls { margin-top: 8px; display: flex; gap: 6px; flex-wrap: wrap; }
    .btn { padding: 4px 10px; background: #0070f2; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; }
    .btn:hover { background: #0064d9; }
    .widget-container { padding: 16px; height: calc(100vh - 160px); }
    com-custom-calendarwidget { display: block; width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div class="test-panel">
    <h2>Calendar Widget Test Harness</h2>
    <div id="test-results"></div>
    <div class="controls">
      <button class="btn" onclick="setView('year')">Jahresansicht</button>
      <button class="btn" onclick="setView('month')">Monatsansicht</button>
      <button class="btn" onclick="setView('week')">Wochenansicht</button>
      <button class="btn" onclick="setView('day')">Tagesansicht</button>
      <button class="btn" onclick="loadMockData()">Mock-Daten laden</button>
      <button class="btn" onclick="clearData()">Daten leeren</button>
    </div>
  </div>
  <div class="widget-container">
    <com-custom-calendarwidget id="widget"></com-custom-calendarwidget>
  </div>

  <script>
    // Einfaches Test-Framework
    const resultsEl = document.getElementById('test-results');
    function assert(label, condition) {
      const el = document.createElement('span');
      el.className = 'test-result ' + (condition ? 'pass' : 'fail');
      el.textContent = (condition ? '✓ ' : '✗ ') + label;
      resultsEl.appendChild(el);
      if (!condition) console.error('FAIL:', label);
      return condition;
    }

    // Mock-Events (repräsentiert SAC-Zeilen)
    const MOCK_EVENTS = [
      { date: '2025-04-07', title: 'Team Meeting',  category: 'Meeting',      time: '09:00' },
      { date: '2025-04-07', title: 'Produktdemo',   category: 'Präsentation', time: '14:00' },
      { date: '2025-04-09', title: 'Workshop UI5',  category: 'Workshop',     time: '10:00' },
      { date: '2025-04-14', title: 'Q2 Planning',   category: 'Meeting',      time: '11:00' },
      { date: '2025-04-21', title: 'Sprint Review', category: 'Meeting',      time: '13:00' },
      { date: '2025-04-23', title: 'Tech Talk',     category: 'Workshop',     time: '16:00' },
      { date: '2025-05-05', title: 'Kick-off',      category: 'Präsentation', time: '09:00' },
    ];

    function loadMockData() {
      const w = document.getElementById('widget');
      w._events = MOCK_EVENTS;
      w._currentDate = new Date('2025-04-01');
      w._render();
    }

    function clearData() {
      const w = document.getElementById('widget');
      w._events = [];
      w._render();
    }

    function setView(view) {
      document.getElementById('widget').setView(view);
    }

    // SAC onDateClick simulieren
    document.getElementById('widget').addEventListener('onDateClick', (e) => {
      console.log('onDateClick fired:', e.detail);
      alert('onDateClick: ' + e.detail.date + '\nEvents: ' + e.detail.events.map(ev => ev.title).join(', '));
    });
  </script>

  <!-- Widget-Skripte laden -->
  <script src="../src/calendar-widget.js"></script>

  <script>
    // Tests nach dem Laden ausführen
    window.addEventListener('load', () => {
      const widget = document.getElementById('widget');

      assert('Widget-Element vorhanden', !!widget);
      assert('Shadow DOM attached', !!widget.shadowRoot);
      assert('Standard-Ansicht ist "month"', widget._currentView === 'month');
      assert('setView() Methode vorhanden', typeof widget.setView === 'function');
      assert('navigateTo() Methode vorhanden', typeof widget.navigateTo === 'function');
      assert('refresh() Methode vorhanden', typeof widget.refresh === 'function');

      // Mock-Daten laden und Tests wiederholen
      loadMockData();

      setTimeout(() => {
        const shadow = widget.shadowRoot;
        assert('Toolbar gerendert',    !!shadow.querySelector('.cal-toolbar'));
        assert('Body gerendert',       !!shadow.querySelector('.cal-body'));
        assert('Seg-Button vorhanden', !!shadow.querySelector('.cal-seg-btn'));
        assert('7 Wochentag-Header',   shadow.querySelectorAll('.cal-month-dh').length === 7);
        assert('Mindestens 1 Tag-Zelle vorhanden', shadow.querySelectorAll('.cal-day').length > 0);
      }, 100);
    });
  </script>
</body>
</html>
```

- [ ] **Schritt 4: Test öffnen und Fehler beobachten**

Öffne `test/index.html` im Browser (via `file://` oder lokalem HTTP-Server).  
**Erwartet:** Alle Tests rot (FAIL) — das Widget existiert noch nicht.

- [ ] **Schritt 5: Commit**

```bash
git add .gitignore test/
git commit -m "chore: add test harness and gitignore"
```

---

## Task 2: SAC Widget-Manifest erstellen

**Files:**
- Create: `calendar-widget.json`

- [ ] **Schritt 1: calendar-widget.json erstellen**

```json
{
  "id": "com.custom.calendarwidget",
  "version": "1.0.0",
  "name": "Calendar Widget",
  "description": "Ereignis-Kalender mit Jahres-Heatmap, Monats-, Wochen- und Tagesansicht",
  "newInstancePrefix": "CalendarWidget",
  "vendor": "",
  "license": "internal use",
  "main": "src/calendar-widget.js",
  "builder": "src/calendar-builder.js",
  "styling": "src/calendar-styling.js",
  "icon": "icon.png",
  "properties": {
    "currentView": {
      "type": "string",
      "description": "Aktive Ansicht: year | month | week | day",
      "default": "month"
    },
    "currentDate": {
      "type": "string",
      "description": "Angezeigter Zeitraum als ISO-Datum (YYYY-MM-DD)",
      "default": ""
    },
    "colorScheme": {
      "type": "object",
      "description": "Kategorie-Farben als { \"Kategorie\": \"#hex\" }",
      "default": {}
    },
    "showWeekends": {
      "type": "boolean",
      "description": "Wochenenden anzeigen",
      "default": true
    },
    "firstDayOfWeek": {
      "type": "integer",
      "description": "Erster Wochentag: 0 = Sonntag, 1 = Montag",
      "default": 1
    }
  },
  "methods": {
    "setView": {
      "description": "Ansicht wechseln",
      "parameters": [
        {
          "name": "view",
          "type": "string",
          "description": "year | month | week | day"
        }
      ]
    },
    "navigateTo": {
      "description": "Zu einem Datum springen",
      "parameters": [
        {
          "name": "isoDate",
          "type": "string",
          "description": "ISO-Datum-String YYYY-MM-DD"
        }
      ]
    },
    "refresh": {
      "description": "Daten neu laden und Widget neu rendern"
    }
  },
  "events": {
    "onDateClick": {
      "description": "Wird gefeuert wenn ein Tag angeklickt wird. Payload: { date, events[] }"
    },
    "onEventClick": {
      "description": "Wird gefeuert wenn ein einzelnes Event angeklickt wird. Payload: { event }"
    }
  },
  "dataBindings": {
    "eventData": {
      "feeds": [
        {
          "id": "dateColumn",
          "description": "Datum-Dimension (YYYY-MM-DD)",
          "type": "dimension",
          "min": 1,
          "max": 1
        },
        {
          "id": "titleColumn",
          "description": "Titel/Name des Events",
          "type": "dimension",
          "min": 1,
          "max": 1
        },
        {
          "id": "categoryColumn",
          "description": "Kategorie für Farbzuordnung (optional)",
          "type": "dimension",
          "min": 0,
          "max": 1
        },
        {
          "id": "timeColumn",
          "description": "Uhrzeit als HH:MM (optional, für Timeline-Ansichten)",
          "type": "dimension",
          "min": 0,
          "max": 1
        }
      ]
    }
  }
}
```

- [ ] **Schritt 2: Commit**

```bash
git add calendar-widget.json
git commit -m "feat: add SAC widget manifest"
```

---

## Task 3: CSS mit SAP Fiori Horizon Tokens

**Files:**
- Create: `src/calendar-widget.css`

- [ ] **Schritt 1: src/calendar-widget.css erstellen**

```css
/* ==========================================================================
   Calendar Widget — SAP Fiori Horizon Design Tokens & Styles
   ========================================================================== */

/* --- Design Tokens (SAP Fiori Morning Horizon sap_horizon) --- */
:host {
  /* Primärfarben */
  --sap-brand:          #0070f2;  /* sapBrandColor */
  --sap-highlight:      #0064d9;  /* sapHighlightColor */
  /* Hintergründe */
  --sap-bg:             #f5f6f7;  /* sapBackgroundColor */
  --sap-tile-bg:        #ffffff;  /* sapTileBackground */
  --sap-shell:          #ffffff;  /* sapShellColor (Toolbar-Hintergrund) */
  /* Text */
  --sap-text:           #131e29;  /* sapTextColor */
  --sap-text-secondary: #556b82;  /* sapContent_LabelColor */
  --sap-neutral:        #788fa6;  /* sapNeutralColor */
  /* Rahmen */
  --sap-border:         #d9d9d9;  /* sapField_BorderColor */
  --sap-border-light:   #e8e8e8;
  /* Status */
  --sap-positive:       #256f3a;  /* sapPositiveColor */
  --sap-negative:       #aa0808;  /* sapNegativeColor */
  --sap-critical:       #e76500;  /* sapCriticalColor */
  /* Akzentfarben für Event-Kategorien (sapAccentColor1–8) */
  --sap-accent1:        #d27700;
  --sap-accent2:        #aa0808;
  --sap-accent3:        #ba066c;
  --sap-accent4:        #a100c2;
  --sap-accent5:        #5d36ff;
  --sap-accent6:        #0057d2;
  --sap-accent7:        #046c7a;
  --sap-accent8:        #256f3a;
  /* Heatmap-Farbskala (5 Stufen, SAP-Blautöne) */
  --heat-0:             #edf5ff;
  --heat-1:             #b8d7ff;
  --heat-2:             #6aaeff;
  --heat-3:             #0070f2;
  --heat-4:             #003d8f;
  /* Typografie */
  font-family: '72', Arial, Helvetica, sans-serif;
  font-size: 14px;
  color: var(--sap-text);
  box-sizing: border-box;
}

/* --- Reset --- */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* --- Root --- */
.cal-root {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--sap-tile-bg);
  border-radius: 8px;
  overflow: hidden;
}

/* ==========================================================================
   Toolbar
   ========================================================================== */
.cal-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--sap-shell);
  border-bottom: 1px solid var(--sap-border-light);
  gap: 12px;
  flex-shrink: 0;
}

/* Navigation (Pfeil-Buttons + Zeitraum-Label) */
.cal-nav { display: flex; align-items: center; gap: 8px; }

.cal-nav-btn {
  background: none;
  border: 1px solid var(--sap-border);
  border-radius: 4px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--sap-text-secondary);
  font-size: 12px;
  transition: border-color 0.15s, color 0.15s;
}
.cal-nav-btn:hover { border-color: var(--sap-brand); color: var(--sap-brand); }

.cal-nav-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--sap-text);
  min-width: 150px;
  text-align: center;
}

/* Segmented Button (Ansichts-Umschalter) */
.cal-seg {
  display: flex;
  border: 1px solid var(--sap-border);
  border-radius: 4px;
  overflow: hidden;
}

.cal-seg-btn {
  padding: 5px 11px;
  font-size: 11px;
  font-family: inherit;
  background: var(--sap-tile-bg);
  color: var(--sap-text-secondary);
  border: none;
  border-right: 1px solid var(--sap-border);
  cursor: pointer;
  transition: background 0.15s;
}
.cal-seg-btn:last-child { border-right: none; }
.cal-seg-btn.active { background: var(--sap-brand); color: #fff; font-weight: 600; }
.cal-seg-btn:hover:not(.active) { background: var(--sap-bg); }

/* Heute-Button */
.cal-today-btn {
  padding: 5px 10px;
  font-size: 11px;
  font-family: inherit;
  background: none;
  border: 1px solid var(--sap-border);
  border-radius: 4px;
  color: var(--sap-text-secondary);
  cursor: pointer;
}
.cal-today-btn:hover { border-color: var(--sap-brand); color: var(--sap-brand); }

/* ==========================================================================
   Body
   ========================================================================== */
.cal-body {
  flex: 1;
  overflow: auto;
  background: var(--sap-bg);
  padding: 8px;
  min-height: 0;
}

/* ==========================================================================
   Monatsansicht
   ========================================================================== */
.cal-month {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
  height: 100%;
}

/* Wochentag-Header */
.cal-month-dh {
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  color: var(--sap-text-secondary);
  padding: 4px 0 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.cal-month-dh.weekend { color: var(--sap-negative); opacity: 0.7; }

/* Tages-Zellen */
.cal-day {
  background: var(--sap-tile-bg);
  border: 1px solid var(--sap-border-light);
  border-radius: 4px;
  min-height: 72px;
  padding: 4px;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.cal-day:hover { border-color: var(--sap-brand); box-shadow: 0 1px 4px rgba(0,112,242,0.15); }
.cal-day.other-month { background: var(--sap-bg); border-color: transparent; cursor: default; opacity: 0.5; }
.cal-day.other-month:hover { border-color: transparent; box-shadow: none; }
.cal-day.weekend { background: #fafbfc; }
.cal-day.today { border: 2px solid var(--sap-brand); }

/* Heatmap-Hintergrund-Klassen (Eventdichte) */
.cal-day.heat-1 { background: var(--heat-0); }
.cal-day.heat-2 { background: var(--heat-1); }
.cal-day.heat-3 { background: var(--heat-2); }
.cal-day.heat-4 { background: var(--heat-3); }

/* Tagesnummer */
.cal-day-num {
  font-size: 11px;
  font-weight: 600;
  color: var(--sap-text);
  line-height: 1;
  margin-bottom: 3px;
  display: inline-block;
}
.cal-day.today .cal-day-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background: var(--sap-brand);
  color: #fff;
  border-radius: 50%;
  font-size: 10px;
}
.cal-day.weekend .cal-day-num { color: var(--sap-neutral); }
.cal-day.heat-3 .cal-day-num,
.cal-day.heat-4 .cal-day-num { color: #fff; }

/* Event-Chips im Monatsgrid */
.cal-evt-chip {
  display: block;
  border-radius: 2px;
  padding: 1px 4px;
  font-size: 10px;
  margin-top: 2px;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: opacity 0.15s;
}
.cal-evt-chip:hover { opacity: 0.85; }
.cal-evt-overflow {
  font-size: 9px;
  color: var(--sap-text-secondary);
  margin-top: 2px;
  padding: 0 2px;
}

/* ==========================================================================
   Jahresansicht (ECharts Container)
   ========================================================================== */
.cal-year {
  background: var(--sap-tile-bg);
  border-radius: 4px;
  padding: 12px;
}

#cal-echarts-container {
  width: 100%;
  min-height: 180px;
}

.cal-year-legend {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.cal-legend-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: var(--sap-text-secondary);
  background: var(--sap-bg);
  border: 1px solid var(--sap-border);
  border-radius: 12px;
  padding: 2px 8px;
}

.cal-legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* ==========================================================================
   Timeline (Wochen- & Tagesansicht)
   ========================================================================== */
.cal-timeline {
  background: var(--sap-tile-bg);
  border-radius: 4px;
  overflow-x: auto;
}

/* Spalten-Header */
.cal-tl-head {
  display: grid;
  border-bottom: 2px solid var(--sap-border-light);
  position: sticky;
  top: 0;
  background: var(--sap-tile-bg);
  z-index: 10;
}

.cal-tl-col-head {
  text-align: center;
  padding: 6px 4px;
  font-size: 10px;
  font-weight: 600;
  color: var(--sap-text-secondary);
  border-right: 1px solid var(--sap-border-light);
  line-height: 1.4;
}
.cal-tl-col-head:last-child { border-right: none; }
.cal-tl-col-head.today { color: var(--sap-brand); }
.cal-tl-col-head.today strong {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background: var(--sap-brand);
  color: #fff;
  border-radius: 50%;
  font-size: 11px;
}
.cal-tl-col-head.weekend { color: var(--sap-neutral); }

/* Stundenzeilen */
.cal-tl-row {
  display: grid;
  border-bottom: 1px solid var(--sap-border-light);
  min-height: 48px;
}

.cal-tl-time {
  font-size: 9px;
  color: var(--sap-neutral);
  text-align: right;
  padding: 3px 6px 0 0;
  border-right: 1px solid var(--sap-border-light);
  white-space: nowrap;
  line-height: 1;
}

.cal-tl-slot {
  position: relative;
  border-right: 1px solid var(--sap-border-light);
  min-height: 48px;
}
.cal-tl-slot:last-child { border-right: none; }
.cal-tl-slot.weekend { background: #f9fafc; }

/* Event-Blöcke in der Timeline */
.cal-tl-event {
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 3px;
  padding: 3px 5px;
  font-size: 10px;
  color: #fff;
  overflow: hidden;
  cursor: pointer;
  z-index: 1;
  min-height: 20px;
  transition: opacity 0.15s;
}
.cal-tl-event:hover { opacity: 0.9; }
.cal-tl-event-title { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; }
.cal-tl-event-time  { font-size: 9px; opacity: 0.9; font-weight: 400; margin-top: 1px; }
.cal-tl-event-cat   { font-size: 9px; opacity: 0.8; margin-top: 1px; }

/* Ganztags-Streifen (Fallback wenn keine Uhrzeit) */
.cal-tl-allday {
  position: absolute;
  left: 2px;
  right: 2px;
  top: 4px;
  border-radius: 3px;
  padding: 2px 5px;
  font-size: 10px;
  color: #fff;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
}

/* ==========================================================================
   Tooltip
   ========================================================================== */
.cal-tooltip {
  position: fixed;
  background: var(--sap-text);
  color: #fff;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 11px;
  pointer-events: none;
  z-index: 9999;
  max-width: 200px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  line-height: 1.5;
}
.cal-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 12px;
  border: 5px solid transparent;
  border-top-color: var(--sap-text);
}

/* ==========================================================================
   Leer-Zustand
   ========================================================================== */
.cal-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 200px;
  color: var(--sap-text-secondary);
  font-size: 13px;
  gap: 8px;
}
.cal-empty-icon { font-size: 32px; opacity: 0.4; }
```

- [ ] **Schritt 2: Commit**

```bash
git add src/calendar-widget.css
git commit -m "feat: add SAP Fiori Horizon CSS tokens and widget styles"
```

---

## Task 4: Web Component Skeleton + Toolbar + Monat-View

**Files:**
- Create: `src/calendar-widget.js`

Dieser Task erstellt die vollständige Haupt-Komponente mit Toolbar, Monatsansicht und der Grundstruktur für die anderen Views.

- [ ] **Schritt 1: Test öffnen — Fehler beobachten**

Öffne `test/index.html` im Browser. Alle Tests schlagen fehl (FAIL), weil `calendar-widget.js` noch nicht existiert.

- [ ] **Schritt 2: src/calendar-widget.js erstellen**

```javascript
/**
 * calendar-widget.js
 *
 * SAC Custom Widget: Calendar Widget
 * Zeigt Events aus einem SAC-Datenmodell als interaktiven Kalender an.
 *
 * Ansichten:
 *   - Jahresansicht (ECharts Heatmap, lazy geladen)
 *   - Monatsansicht (CSS Grid, Standard)
 *   - Wochenansicht (Timeline)
 *   - Tagesansicht  (Timeline)
 *
 * Web Component: <com-custom-calendarwidget>
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Basis-URL des Widgets ermitteln (wird für CSS-Link im Shadow DOM benötigt)
  // ---------------------------------------------------------------------------
  const _WIDGET_BASE_URL = (function () {
    try {
      // document.currentScript ist beim ersten Laden gesetzt
      return new URL('.', document.currentScript.src).href;
    } catch (e) {
      return '';
    }
  }());

  // ---------------------------------------------------------------------------
  // Standard-Akzentfarben für Event-Kategorien (SAP Fiori Accent Colors)
  // ---------------------------------------------------------------------------
  const DEFAULT_ACCENT_COLORS = [
    '#0070f2', // sapBrandColor (Meeting)
    '#d27700', // sapAccentColor1
    '#ba066c', // sapAccentColor3
    '#046c7a', // sapAccentColor7
    '#256f3a', // sapAccentColor8
    '#5d36ff', // sapAccentColor5
    '#0057d2', // sapAccentColor6
    '#a100c2', // sapAccentColor4
  ];

  // Kurzname der deutschen Wochentage
  const WEEKDAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const MONTHS_DE = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  // ---------------------------------------------------------------------------
  // Hilfsfunktionen
  // ---------------------------------------------------------------------------

  /** Gibt "YYYY-MM-DD" für ein Date-Objekt zurück */
  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /** Gibt "YYYY-MM-DD" für Heute zurück */
  function todayISO() {
    return toISODate(new Date());
  }

  /** Prüft ob ein Date-Objekt heute ist */
  function isToday(d) {
    return toISODate(d) === todayISO();
  }

  /** Gibt den Montag der Woche zurück, die `d` enthält (firstDay=1) */
  function getWeekStart(d, firstDayOfWeek = 1) {
    const date = new Date(d);
    const day = date.getDay(); // 0=So, 1=Mo, ...
    const diff = (day - firstDayOfWeek + 7) % 7;
    date.setDate(date.getDate() - diff);
    return date;
  }

  /** Farbe für eine Kategorie aus dem colorScheme oder Default-Palette */
  function categoryColor(category, colorScheme, categoryIndex) {
    if (colorScheme && colorScheme[category]) return colorScheme[category];
    return DEFAULT_ACCENT_COLORS[categoryIndex % DEFAULT_ACCENT_COLORS.length];
  }

  /** Heatmap-CSS-Klasse basierend auf Event-Anzahl */
  function heatClass(count) {
    if (count === 0) return '';
    if (count === 1) return 'heat-1';
    if (count === 2) return 'heat-2';
    if (count <= 4) return 'heat-3';
    return 'heat-4';
  }

  /** Escape für HTML (verhindert XSS) */
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------------------------------------------------------------------------
  // Haupt-Web-Component
  // ---------------------------------------------------------------------------
  class CalendarWidget extends HTMLElement {
    constructor() {
      super();
      // Shadow DOM erstellen (mode: open = von außen per JS erreichbar)
      this._shadowRoot = this.attachShadow({ mode: 'open' });

      // --- Interner State ---
      this._currentView = 'month';          // Aktive Ansicht
      this._currentDate = new Date();        // Angezeigter Zeitraum
      this._events = [];                     // Verarbeitete Events [{date,title,category,time}]
      this._colorScheme = {};                // { "Kategorie": "#hex" }
      this._showWeekends = true;
      this._firstDayOfWeek = 1;              // 1 = Montag
      this._categoryColorMap = new Map();    // Kategorie → Farbe (aufgebaut beim Rendern)
      this._echartsInstance = null;          // ECharts-Instanz (lazy)
      this._echartsLoaded = false;           // Flag: ECharts CDN geladen?
    }

    // -------------------------------------------------------------------------
    // SAC Lifecycle Hooks
    // -------------------------------------------------------------------------

    /**
     * Wird von SAC aufgerufen BEVOR Properties aktualisiert werden.
     * changedProperties: Object mit den geänderten Property-Keys
     */
    onCustomWidgetBeforeUpdate(changedProperties) {
      // Hier können wir auf ausstehende Änderungen reagieren, bevor sie angewendet werden.
    }

    /**
     * Wird von SAC aufgerufen NACHDEM Properties aktualisiert wurden.
     * Hier findet die Hauptverarbeitung statt.
     */
    onCustomWidgetAfterUpdate(changedProperties) {
      // Properties aus SAC übernehmen
      if ('currentView' in changedProperties) {
        this._currentView = this.currentView || 'month';
      }
      if ('currentDate' in changedProperties && this.currentDate) {
        this._currentDate = new Date(this.currentDate);
      }
      if ('colorScheme' in changedProperties) {
        this._colorScheme = this.colorScheme || {};
      }
      if ('showWeekends' in changedProperties) {
        this._showWeekends = this.showWeekends !== false;
      }
      if ('firstDayOfWeek' in changedProperties) {
        this._firstDayOfWeek = this.firstDayOfWeek || 1;
      }

      // Daten aus SAC Data Binding verarbeiten
      if ('dataBinding' in changedProperties) {
        this._processDataBinding();
      }

      this._render();
    }

    /**
     * Wird von SAC aufgerufen wenn das Widget in der Größe verändert wird.
     */
    onCustomWidgetResize(width, height) {
      // ECharts-Instanz bei Größenänderung aktualisieren
      if (this._echartsInstance) {
        this._echartsInstance.resize();
      } else if (this._currentView === 'year') {
        this._render();
      }
    }

    /**
     * Wird von SAC aufgerufen wenn das Widget entfernt wird.
     */
    onCustomWidgetDestroy() {
      if (this._echartsInstance) {
        this._echartsInstance.dispose();
        this._echartsInstance = null;
      }
    }

    // -------------------------------------------------------------------------
    // Öffentliche Methoden (aus SAC-Scripting aufrufbar)
    // -------------------------------------------------------------------------

    /** Ansicht wechseln: "year" | "month" | "week" | "day" */
    setView(view) {
      if (['year', 'month', 'week', 'day'].includes(view)) {
        this._currentView = view;
        this._render();
      }
    }

    /** Zu einem bestimmten Datum springen (ISO-String "YYYY-MM-DD") */
    navigateTo(isoDate) {
      const d = new Date(isoDate);
      if (!isNaN(d)) {
        this._currentDate = d;
        this._render();
      }
    }

    /** Daten neu laden und Widget neu rendern */
    refresh() {
      this._processDataBinding();
      this._render();
    }

    // -------------------------------------------------------------------------
    // SAC Data Binding verarbeiten
    // -------------------------------------------------------------------------

    /**
     * Liest die gebundenen SAC-Daten aus this.dataBinding und
     * wandelt sie in das interne Event-Format um.
     *
     * SAC liefert dataBinding.data als Array von Zeilen-Objekten.
     * dataBinding.metadata.feeds enthält Infos über die gebundenen Feeds.
     */
    _processDataBinding() {
      const db = this.dataBinding;
      if (!db || !db.data || db.data.length === 0) {
        this._events = [];
        return;
      }

      try {
        const meta = db.metadata;
        // Feed-IDs aus den Metadaten lesen
        const dateFeed     = meta.feeds.dateColumn?.values?.[0]?.id;
        const titleFeed    = meta.feeds.titleColumn?.values?.[0]?.id;
        const categoryFeed = meta.feeds.categoryColumn?.values?.[0]?.id;
        const timeFeed     = meta.feeds.timeColumn?.values?.[0]?.id;

        if (!dateFeed || !titleFeed) {
          console.warn('CalendarWidget: dateColumn oder titleColumn nicht gebunden.');
          this._events = [];
          return;
        }

        this._events = db.data.map(row => ({
          date:     String(row[dateFeed] || '').substring(0, 10), // "YYYY-MM-DD"
          title:    String(row[titleFeed] || ''),
          category: categoryFeed ? String(row[categoryFeed] || '') : '',
          time:     timeFeed ? String(row[timeFeed] || '') : undefined,
        })).filter(ev => ev.date && ev.title);

      } catch (e) {
        console.error('CalendarWidget: Fehler beim Verarbeiten der Daten:', e);
        this._events = [];
      }
    }

    // -------------------------------------------------------------------------
    // Farbzuordnung für Kategorien aufbauen
    // -------------------------------------------------------------------------

    /** Baut die Kategorie→Farbe Map auf (wird beim Rendern aufgerufen) */
    _buildCategoryColorMap() {
      this._categoryColorMap = new Map();
      let idx = 0;
      for (const ev of this._events) {
        if (ev.category && !this._categoryColorMap.has(ev.category)) {
          this._categoryColorMap.set(
            ev.category,
            categoryColor(ev.category, this._colorScheme, idx++)
          );
        }
      }
    }

    /** Gibt die Farbe für eine Kategorie zurück */
    _getColor(category) {
      if (!category) return DEFAULT_ACCENT_COLORS[0];
      return this._categoryColorMap.get(category) || DEFAULT_ACCENT_COLORS[0];
    }

    // -------------------------------------------------------------------------
    // Haupt-Render
    // -------------------------------------------------------------------------

    connectedCallback() {
      this._render();
    }

    _render() {
      this._buildCategoryColorMap();

      // CSS in Shadow DOM laden (Link-Tag mit absoluter URL)
      const cssUrl = _WIDGET_BASE_URL + 'calendar-widget.css';

      this._shadowRoot.innerHTML = `
        <link rel="stylesheet" href="${cssUrl}">
        <div class="cal-root">
          <div class="cal-toolbar">
            ${this._renderToolbar()}
          </div>
          <div class="cal-body">
            ${this._renderCurrentView()}
          </div>
        </div>
      `;

      this._attachEventListeners();

      // ECharts initialisieren wenn Jahresansicht aktiv
      if (this._currentView === 'year') {
        this._initECharts();
      }
    }

    // -------------------------------------------------------------------------
    // Toolbar rendern
    // -------------------------------------------------------------------------

    _renderToolbar() {
      const label = this._getNavLabel();
      return `
        <div class="cal-nav">
          <button class="cal-nav-btn" data-action="prev">&#8249;</button>
          <span class="cal-nav-label">${esc(label)}</span>
          <button class="cal-nav-btn" data-action="next">&#8250;</button>
          <button class="cal-today-btn" data-action="today">Heute</button>
        </div>
        <div class="cal-seg">
          <button class="cal-seg-btn ${this._currentView === 'year'  ? 'active' : ''}" data-view="year">Jahr</button>
          <button class="cal-seg-btn ${this._currentView === 'month' ? 'active' : ''}" data-view="month">Monat</button>
          <button class="cal-seg-btn ${this._currentView === 'week'  ? 'active' : ''}" data-view="week">Woche</button>
          <button class="cal-seg-btn ${this._currentView === 'day'   ? 'active' : ''}" data-view="day">Tag</button>
        </div>
      `;
    }

    /** Zeitraum-Label je nach Ansicht */
    _getNavLabel() {
      const d = this._currentDate;
      switch (this._currentView) {
        case 'year':
          return String(d.getFullYear());
        case 'month':
          return `${MONTHS_DE[d.getMonth()]} ${d.getFullYear()}`;
        case 'week': {
          const ws = getWeekStart(d, this._firstDayOfWeek);
          const we = new Date(ws); we.setDate(we.getDate() + 6);
          const kwNr = this._getISOWeekNumber(ws);
          return `KW ${kwNr} · ${ws.getDate()}. – ${we.getDate()}. ${MONTHS_DE[we.getMonth()]} ${we.getFullYear()}`;
        }
        case 'day':
          return `${WEEKDAYS_DE[d.getDay()]}, ${d.getDate()}. ${MONTHS_DE[d.getMonth()]} ${d.getFullYear()}`;
        default:
          return '';
      }
    }

    /** ISO-Kalenderwoche berechnen */
    _getISOWeekNumber(date) {
      const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    // -------------------------------------------------------------------------
    // Aktive View rendern
    // -------------------------------------------------------------------------

    _renderCurrentView() {
      switch (this._currentView) {
        case 'year':  return this._renderYearView();
        case 'month': return this._renderMonthView();
        case 'week':  return this._renderWeekView();
        case 'day':   return this._renderDayView();
        default:      return this._renderMonthView();
      }
    }

    // -------------------------------------------------------------------------
    // Monatsansicht
    // -------------------------------------------------------------------------

    _renderMonthView() {
      const d = this._currentDate;
      const year = d.getFullYear();
      const month = d.getMonth();

      // Erster Tag des Monats und Anzahl Tage
      const firstDay = new Date(year, month, 1);
      const lastDay  = new Date(year, month + 1, 0);
      const daysInMonth = lastDay.getDate();

      // Wochentag des ersten Tages (angepasst für firstDayOfWeek)
      let startOffset = (firstDay.getDay() - this._firstDayOfWeek + 7) % 7;

      // Events des Monats gruppieren: { "YYYY-MM-DD": [event, ...] }
      const eventsByDay = {};
      for (const ev of this._events) {
        if (!eventsByDay[ev.date]) eventsByDay[ev.date] = [];
        eventsByDay[ev.date].push(ev);
      }

      // Wochentag-Header rendern
      const headers = [];
      for (let i = 0; i < 7; i++) {
        const dayIdx = (this._firstDayOfWeek + i) % 7;
        const isWE = dayIdx === 0 || dayIdx === 6;
        headers.push(`<div class="cal-month-dh ${isWE ? 'weekend' : ''}">${WEEKDAYS_DE[dayIdx]}</div>`);
      }

      // Tages-Zellen rendern
      const cells = [];

      // Vorgänger-Monat auffüllen
      const prevMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = startOffset - 1; i >= 0; i--) {
        cells.push(`<div class="cal-day other-month"><div class="cal-day-num">${prevMonthLastDay - i}</div></div>`);
      }

      // Aktuelle Monats-Tage
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isoDate = toISODate(date);
        const dayOfWeek = date.getDay();
        const isWE = !this._showWeekends && (dayOfWeek === 0 || dayOfWeek === 6);
        if (isWE) continue;

        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const isTodayDay = isToday(date);
        const dayEvents = eventsByDay[isoDate] || [];
        const heat = heatClass(dayEvents.length);

        let classes = 'cal-day';
        if (isWeekend) classes += ' weekend';
        if (isTodayDay) classes += ' today';
        if (heat) classes += ' ' + heat;

        // Bis zu 3 Event-Chips anzeigen
        const MAX_CHIPS = 3;
        const chips = dayEvents.slice(0, MAX_CHIPS).map(ev => {
          const color = this._getColor(ev.category);
          return `<span class="cal-evt-chip" style="background:${color}" data-action="event-click" data-date="${esc(isoDate)}" data-title="${esc(ev.title)}" data-category="${esc(ev.category)}" data-time="${esc(ev.time || '')}">${esc(ev.title)}</span>`;
        }).join('');

        const overflow = dayEvents.length > MAX_CHIPS
          ? `<div class="cal-evt-overflow">+${dayEvents.length - MAX_CHIPS} weitere</div>`
          : '';

        cells.push(`
          <div class="${classes}" data-action="day-click" data-date="${esc(isoDate)}">
            <div class="cal-day-num">${day}</div>
            ${chips}
            ${overflow}
          </div>
        `);
      }

      // Nächster Monat auffüllen (bis 42 Zellen = 6 Reihen × 7)
      const totalCells = cells.length + startOffset;
      const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
      for (let i = 1; i <= remaining; i++) {
        cells.push(`<div class="cal-day other-month"><div class="cal-day-num">${i}</div></div>`);
      }

      return `
        <div class="cal-month">
          ${headers.join('')}
          ${cells.join('')}
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // Jahresansicht (ECharts-Platzhalter; ECharts wird lazy in _initECharts geladen)
    // -------------------------------------------------------------------------

    _renderYearView() {
      // Kategorie-Legende aufbauen
      const legendItems = [];
      for (const [cat, color] of this._categoryColorMap) {
        legendItems.push(`
          <div class="cal-legend-badge">
            <div class="cal-legend-dot" style="background:${color}"></div>
            <span>${esc(cat)}</span>
          </div>
        `);
      }

      return `
        <div class="cal-year">
          <div id="cal-echarts-container"></div>
          ${legendItems.length > 0 ? `<div class="cal-year-legend">${legendItems.join('')}</div>` : ''}
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // Wochenansicht (Timeline)
    // -------------------------------------------------------------------------

    _renderWeekView() {
      const weekStart = getWeekStart(this._currentDate, this._firstDayOfWeek);
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        days.push(d);
      }
      return this._renderTimeline(days);
    }

    // -------------------------------------------------------------------------
    // Tagesansicht (Timeline — nur 1 Tag)
    // -------------------------------------------------------------------------

    _renderDayView() {
      return this._renderTimeline([this._currentDate]);
    }

    // -------------------------------------------------------------------------
    // Timeline (gemeinsame Render-Logik für Wochen- und Tagesansicht)
    // -------------------------------------------------------------------------

    _renderTimeline(days) {
      const HOUR_START = 7;   // Erste sichtbare Stunde
      const HOUR_END   = 20;  // Letzte sichtbare Stunde
      const PX_PER_HOUR = 48; // Höhe pro Stunde in Pixeln (muss mit CSS min-height übereinstimmen)

      // Spaltenbreiten: 1. Spalte = Zeitachse, Rest = Tage
      const colTemplate = `36px repeat(${days.length}, 1fr)`;

      // Events nach Tag und Stunde gruppieren
      const eventsByDay = {};
      for (const day of days) {
        eventsByDay[toISODate(day)] = [];
      }
      for (const ev of this._events) {
        if (eventsByDay[ev.date] !== undefined) {
          eventsByDay[ev.date].push(ev);
        }
      }

      // Header rendern
      const colHeaders = days.map(d => {
        const isTodayDay = isToday(d);
        const isWE = d.getDay() === 0 || d.getDay() === 6;
        let cls = 'cal-tl-col-head';
        if (isTodayDay) cls += ' today';
        else if (isWE) cls += ' weekend';

        const dayNum = isTodayDay
          ? `<strong>${d.getDate()}</strong>`
          : `<strong>${d.getDate()}</strong>`;
        return `<div class="${cls}">${WEEKDAYS_DE[d.getDay()]}<br>${dayNum}</div>`;
      }).join('');

      // Stundenzeilen rendern
      const rows = [];
      for (let hour = HOUR_START; hour <= HOUR_END; hour++) {
        const slots = days.map(d => {
          const isoDate = toISODate(d);
          const isWE = d.getDay() === 0 || d.getDay() === 6;
          const dayEvents = eventsByDay[isoDate] || [];

          // Events die in dieser Stunde beginnen
          const hourEvents = dayEvents.filter(ev => {
            if (!ev.time) return hour === HOUR_START; // Ganztags → erste Zeile
            const h = parseInt(ev.time.split(':')[0], 10);
            return h === hour;
          });

          const eventBlocks = hourEvents.map(ev => {
            const color = this._getColor(ev.category);
            if (!ev.time) {
              // Ganztags-Event
              return `<div class="cal-tl-allday" style="background:${color}"
                data-action="event-click"
                data-date="${esc(isoDate)}"
                data-title="${esc(ev.title)}"
                data-category="${esc(ev.category)}"
                data-time=""
              >${esc(ev.title)}</div>`;
            }
            // Timed Event — Position und Höhe aus Uhrzeit berechnen
            const [h, m] = ev.time.split(':').map(Number);
            const topPx = ((m) / 60) * PX_PER_HOUR;
            const heightPx = PX_PER_HOUR - 4; // Standard: 1 Stunde hoch
            return `
              <div class="cal-tl-event"
                style="background:${color}; top:${topPx}px; height:${heightPx}px;"
                data-action="event-click"
                data-date="${esc(isoDate)}"
                data-title="${esc(ev.title)}"
                data-category="${esc(ev.category)}"
                data-time="${esc(ev.time)}"
              >
                <div class="cal-tl-event-title">${esc(ev.title)}</div>
                ${ev.time ? `<div class="cal-tl-event-time">${esc(ev.time)}</div>` : ''}
                ${ev.category ? `<div class="cal-tl-event-cat">${esc(ev.category)}</div>` : ''}
              </div>
            `;
          }).join('');

          return `<div class="cal-tl-slot ${isWE ? 'weekend' : ''}" data-action="slot-click" data-date="${esc(isoDate)}" data-hour="${hour}">${eventBlocks}</div>`;
        }).join('');

        rows.push(`
          <div class="cal-tl-row" style="grid-template-columns:${colTemplate}; min-height:${PX_PER_HOUR}px">
            <div class="cal-tl-time">${hour}:00</div>
            ${slots}
          </div>
        `);
      }

      return `
        <div class="cal-timeline">
          <div class="cal-tl-head" style="grid-template-columns:${colTemplate}">
            <div class="cal-tl-col-head"></div>
            ${colHeaders}
          </div>
          ${rows.join('')}
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // Event Listeners
    // -------------------------------------------------------------------------

    _attachEventListeners() {
      const root = this._shadowRoot;

      // View-Switcher (Segmented Button)
      root.querySelectorAll('[data-view]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const view = e.currentTarget.dataset.view;
          this._currentView = view;
          this._render();
        });
      });

      // Navigation (Zurück/Vor/Heute)
      root.querySelectorAll('[data-action="prev"]').forEach(btn => {
        btn.addEventListener('click', () => this._navigate(-1));
      });
      root.querySelectorAll('[data-action="next"]').forEach(btn => {
        btn.addEventListener('click', () => this._navigate(1));
      });
      root.querySelectorAll('[data-action="today"]').forEach(btn => {
        btn.addEventListener('click', () => {
          this._currentDate = new Date();
          this._render();
        });
      });

      // Tag angeklickt (Monat-Grid)
      root.querySelectorAll('[data-action="day-click"]').forEach(cell => {
        cell.addEventListener('click', (e) => {
          // Nur auslösen wenn direkt auf die Zelle geklickt wurde (nicht auf Event-Chip)
          if (e.target.closest('[data-action="event-click"]')) return;
          const date = cell.dataset.date;
          this._onDayClick(date);
        });
      });

      // Event-Chip angeklickt
      root.querySelectorAll('[data-action="event-click"]').forEach(chip => {
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          const ev = {
            date:     chip.dataset.date,
            title:    chip.dataset.title,
            category: chip.dataset.category,
            time:     chip.dataset.time || undefined,
          };
          this._onEventClick(ev);
        });
      });
    }

    // -------------------------------------------------------------------------
    // Navigation
    // -------------------------------------------------------------------------

    _navigate(direction) {
      const d = new Date(this._currentDate);
      switch (this._currentView) {
        case 'year':
          d.setFullYear(d.getFullYear() + direction);
          break;
        case 'month':
          d.setMonth(d.getMonth() + direction);
          break;
        case 'week':
          d.setDate(d.getDate() + direction * 7);
          break;
        case 'day':
          d.setDate(d.getDate() + direction);
          break;
      }
      this._currentDate = d;
      this._render();
    }

    // -------------------------------------------------------------------------
    // Klick-Handler → SAC Events feuern
    // -------------------------------------------------------------------------

    /**
     * Tag angeklickt:
     * 1. Wechsle zur Tagesansicht
     * 2. Feure SAC onDateClick Event
     */
    _onDayClick(isoDate) {
      this._currentDate = new Date(isoDate);
      this._currentView = 'day';
      this._render();

      const dayEvents = this._events.filter(ev => ev.date === isoDate);

      // SAC Custom Event feuern
      this._fireEvent('onDateClick', {
        date:   isoDate,
        events: dayEvents,
      });
    }

    /**
     * Einzelnes Event angeklickt: Feure SAC onEventClick Event
     */
    _onEventClick(event) {
      this._fireEvent('onEventClick', { event });
    }

    /**
     * SAC Custom Event feuern.
     * In SAC läuft dies über this.dispatchEvent() — das Widget leitet
     * es an SAC weiter. Außerhalb von SAC (Test-Harness) wird ein
     * normales CustomEvent auf dem Host-Element gefeuert.
     */
    _fireEvent(eventName, payload) {
      // SAC-Methode: this.fireEvent() (verfügbar wenn Widget in SAC läuft)
      if (typeof this.fireEvent === 'function') {
        this.fireEvent(eventName, payload);
      }
      // Fallback für Test-Harness und direkten DOM-Einsatz
      this.dispatchEvent(new CustomEvent(eventName, {
        detail: payload,
        bubbles: true,
        composed: true, // Durchdringt Shadow DOM
      }));
    }

    // -------------------------------------------------------------------------
    // ECharts — Lazy Loading & Initialisierung
    // -------------------------------------------------------------------------

    /**
     * Lädt ECharts vom CDN (einmalig) und initialisiert die Heatmap.
     * Wird nur aufgerufen wenn die Jahresansicht aktiv ist.
     */
    _initECharts() {
      const container = this._shadowRoot.getElementById('cal-echarts-container');
      if (!container) return;

      if (this._echartsLoaded && window.echarts) {
        this._renderEChartsHeatmap(container);
        return;
      }

      // ECharts CDN dynamisch laden
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
      script.onload = () => {
        this._echartsLoaded = true;
        this._renderEChartsHeatmap(container);
      };
      script.onerror = () => {
        container.textContent = 'ECharts konnte nicht geladen werden. Internetverbindung prüfen.';
      };
      document.head.appendChild(script);
    }

    /**
     * ECharts Kalender-Heatmap konfigurieren und rendern.
     * Zeigt die Anzahl Events pro Tag für das aktuelle Jahr.
     */
    _renderEChartsHeatmap(container) {
      if (!window.echarts) return;

      // Alte Instanz aufräumen
      if (this._echartsInstance) {
        this._echartsInstance.dispose();
      }

      const year = this._currentDate.getFullYear();

      // Events pro Tag zählen
      const countByDay = {};
      for (const ev of this._events) {
        if (ev.date.startsWith(String(year))) {
          countByDay[ev.date] = (countByDay[ev.date] || 0) + 1;
        }
      }
      const data = Object.entries(countByDay).map(([date, count]) => [date, count]);

      this._echartsInstance = window.echarts.init(container);

      const option = {
        backgroundColor: 'transparent',
        tooltip: {
          formatter: function (params) {
            return `${params.data[0]}<br/>Events: <strong>${params.data[1]}</strong>`;
          }
        },
        visualMap: {
          min: 0,
          max: Math.max(5, ...Object.values(countByDay), 0),
          calculable: false,
          orient: 'horizontal',
          left: 'right',
          bottom: 0,
          inRange: {
            color: ['#edf5ff', '#b8d7ff', '#6aaeff', '#0070f2', '#003d8f'],
          },
          textStyle: { color: '#556b82', fontSize: 10 },
          text: ['Viel', 'Wenig'],
        },
        calendar: {
          top: 20,
          left: 40,
          right: 20,
          bottom: 40,
          cellSize: ['auto', 14],
          range: String(year),
          itemStyle: {
            borderColor: '#ffffff',
            borderWidth: 2,
          },
          yearLabel: { show: false },
          monthLabel: {
            color: '#556b82',
            fontSize: 10,
            nameMap: ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'],
          },
          dayLabel: {
            color: '#788fa6',
            fontSize: 9,
            firstDay: this._firstDayOfWeek,
            nameMap: ['So','Mo','Di','Mi','Do','Fr','Sa'],
          },
        },
        series: [{
          type: 'heatmap',
          coordinateSystem: 'calendar',
          data: data,
        }],
      };

      this._echartsInstance.setOption(option);

      // Klick auf Heatmap-Zelle
      this._echartsInstance.on('click', (params) => {
        if (params.componentType === 'series' && params.data) {
          this._onDayClick(params.data[0]);
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Custom Element registrieren
  // ---------------------------------------------------------------------------
  customElements.define('com-custom-calendarwidget', CalendarWidget);

}());
```

- [ ] **Schritt 3: Test öffnen und prüfen**

Öffne `test/index.html` im Browser.  
**Erwartet:** Alle Basis-Tests grün (PASS):
- `Widget-Element vorhanden` ✓
- `Shadow DOM attached` ✓
- `Standard-Ansicht ist "month"` ✓
- Alle drei Methoden vorhanden ✓
- Nach `loadMockData()`: `7 Wochentag-Header` ✓, Tages-Zellen vorhanden ✓

Klicke auf die Buttons (Ansicht wechseln, Mock-Daten laden) und prüfe visuell:
- Monatsansicht: Grid mit Events sichtbar
- Toolbar: Navigation und Seg-Buttons funktionieren
- Event-Klick: `alert()` mit Event-Details erscheint

- [ ] **Schritt 4: Commit**

```bash
git add src/calendar-widget.js
git commit -m "feat: add main calendar web component with month/week/day/year views"
```

---

## Task 5: ECharts Jahresansicht testen

**Files:**
- Modify: `test/index.html` — Test für Jahresansicht ergänzen

- [ ] **Schritt 1: Test für Jahresansicht in test/index.html ergänzen**

Füge diesen Block nach den bestehenden Tests in `test/index.html` ein (innerhalb des zweiten `<script>`-Blocks, nach dem `setTimeout`):

```javascript
// Jahresansicht testen
document.querySelector('[onclick="setView(\'year\')"]')?.addEventListener?.('click', () => {
  setTimeout(() => {
    const container = document.getElementById('widget').shadowRoot.getElementById('cal-echarts-container');
    assert('ECharts-Container vorhanden', !!container);
  }, 500);
});
```

- [ ] **Schritt 2: Jahresansicht manuell testen**

1. Öffne `test/index.html`
2. Klicke "Mock-Daten laden"
3. Klicke "Jahresansicht"
4. **Erwartet:** ECharts-Heatmap wird geladen (Internet erforderlich)
5. Klicke auf einen Heatmap-Tag → `alert()` erscheint
6. Toolbar zeigt Jahr (z.B. "2025")
7. Navigation: ◀/▶ wechselt zum Vorjahr/nächsten Jahr

- [ ] **Schritt 3: Commit**

```bash
git add test/index.html
git commit -m "test: add year view test assertions"
```

---

## Task 6: Builder Panel

**Files:**
- Create: `src/calendar-builder.js`

Der Builder Panel wird im SAC Story Builder (Design-Modus) angezeigt. Er erlaubt die Konfiguration von Data Binding und Widget-Optionen.

- [ ] **Schritt 1: src/calendar-builder.js erstellen**

```javascript
/**
 * calendar-builder.js
 *
 * SAC Custom Widget: Builder Panel
 * Wird im SAC Story Builder (Design-Modus) rechts neben dem Widget angezeigt.
 * Erlaubt die Konfiguration von Data Binding und grundlegenden Optionen.
 *
 * Web Component: <com-custom-calendarwidget-builder>
 */

(function () {
  'use strict';

  class CalendarWidgetBuilder extends HTMLElement {
    constructor() {
      super();
      this._shadowRoot = this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
      this._render();
    }

    onCustomWidgetBeforeUpdate(changedProperties) {}

    onCustomWidgetAfterUpdate(changedProperties) {
      this._render();
    }

    _render() {
      // Aktuelle Property-Werte lesen (vom SAC-Host-Element bereitgestellt)
      const showWeekends   = this.showWeekends !== false;
      const firstDay       = this.firstDayOfWeek || 1;
      const defaultView    = this.currentView || 'month';

      this._shadowRoot.innerHTML = `
        <style>
          :host {
            font-family: '72', Arial, sans-serif;
            font-size: 13px;
            color: #131e29;
            --brand: #0070f2;
            --border: #d9d9d9;
            --bg: #f5f6f7;
          }
          .section { margin-bottom: 16px; }
          .section-title {
            font-size: 11px;
            font-weight: 700;
            color: #556b82;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
          }
          label { display: block; margin-bottom: 4px; font-size: 12px; }
          .hint { font-size: 10px; color: #788fa6; margin-top: 2px; line-height: 1.4; }
          select {
            width: 100%;
            padding: 5px 8px;
            border: 1px solid var(--border);
            border-radius: 4px;
            font-family: inherit;
            font-size: 12px;
            color: #131e29;
            background: #fff;
            margin-top: 2px;
          }
          .checkbox-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;
          }
          input[type="checkbox"] { width: 15px; height: 15px; accent-color: var(--brand); }
          .info-box {
            background: #e8f4fd;
            border: 1px solid #b8d7ff;
            border-radius: 4px;
            padding: 8px 10px;
            font-size: 11px;
            color: #0057d2;
            line-height: 1.5;
          }
          hr { border: none; border-top: 1px solid var(--border); margin: 12px 0; }
        </style>

        <div class="section">
          <div class="section-title">Data Binding</div>
          <div class="info-box">
            📌 Binde Dimensionen aus deinem SAC-Modell über die <strong>Daten-Verknüpfung</strong> oben rechts im Story Builder.<br><br>
            Benötigt:<br>
            • <strong>Datum</strong> — Datum-Dimension (YYYY-MM-DD)<br>
            • <strong>Titel</strong> — Name des Events<br><br>
            Optional:<br>
            • <strong>Kategorie</strong> — für Farbzuordnung<br>
            • <strong>Uhrzeit</strong> — HH:MM für Timeline-Ansicht
          </div>
        </div>

        <hr>

        <div class="section">
          <div class="section-title">Standardansicht</div>
          <label>
            Standard-Ansicht beim Öffnen:
            <select id="default-view">
              <option value="month"  ${defaultView === 'month'  ? 'selected' : ''}>Monatsansicht</option>
              <option value="year"   ${defaultView === 'year'   ? 'selected' : ''}>Jahresansicht</option>
              <option value="week"   ${defaultView === 'week'   ? 'selected' : ''}>Wochenansicht</option>
              <option value="day"    ${defaultView === 'day'    ? 'selected' : ''}>Tagesansicht</option>
            </select>
          </label>
        </div>

        <hr>

        <div class="section">
          <div class="section-title">Optionen</div>

          <div class="checkbox-row">
            <input type="checkbox" id="show-weekends" ${showWeekends ? 'checked' : ''}>
            <label for="show-weekends" style="margin:0">Wochenenden anzeigen</label>
          </div>

          <label>
            Erster Wochentag:
            <select id="first-day">
              <option value="1" ${firstDay === 1 ? 'selected' : ''}>Montag</option>
              <option value="0" ${firstDay === 0 ? 'selected' : ''}>Sonntag</option>
            </select>
          </label>
        </div>
      `;

      this._attachListeners();
    }

    _attachListeners() {
      const root = this._shadowRoot;

      root.getElementById('default-view')?.addEventListener('change', (e) => {
        // Property an das Haupt-Widget weitergeben (SAC-Methode)
        if (typeof this.dispatchEvent === 'function') {
          this.dispatchEvent(new CustomEvent('propertiesChanged', {
            detail: { properties: { currentView: e.target.value } }
          }));
        }
      });

      root.getElementById('show-weekends')?.addEventListener('change', (e) => {
        if (typeof this.dispatchEvent === 'function') {
          this.dispatchEvent(new CustomEvent('propertiesChanged', {
            detail: { properties: { showWeekends: e.target.checked } }
          }));
        }
      });

      root.getElementById('first-day')?.addEventListener('change', (e) => {
        if (typeof this.dispatchEvent === 'function') {
          this.dispatchEvent(new CustomEvent('propertiesChanged', {
            detail: { properties: { firstDayOfWeek: parseInt(e.target.value, 10) } }
          }));
        }
      });
    }
  }

  customElements.define('com-custom-calendarwidget-builder', CalendarWidgetBuilder);
}());
```

- [ ] **Schritt 2: Builder manuell testen**

Füge in `test/index.html` vor dem `</body>` folgendes ein, um den Builder lokal zu testen:

```html
<script src="../src/calendar-builder.js"></script>
<div style="position:fixed; right:0; top:0; width:260px; height:100vh; background:#fff; border-left:1px solid #ddd; padding:12px; overflow:auto; z-index:100;">
  <strong style="font-size:12px; color:#333; display:block; margin-bottom:8px;">Builder Panel Vorschau</strong>
  <com-custom-calendarwidget-builder id="builder"></com-custom-calendarwidget-builder>
</div>
```

Öffne `test/index.html`. **Erwartet:** Builder Panel rechts sichtbar mit Dropdowns und Checkboxen.

- [ ] **Schritt 3: Commit**

```bash
git add src/calendar-builder.js
git commit -m "feat: add builder panel web component"
```

---

## Task 7: Styling Panel

**Files:**
- Create: `src/calendar-styling.js`

- [ ] **Schritt 1: src/calendar-styling.js erstellen**

```javascript
/**
 * calendar-styling.js
 *
 * SAC Custom Widget: Styling Panel
 * Wird im SAC Story Builder im Styling-Tab angezeigt.
 * Erlaubt die Konfiguration von Farbschemata pro Event-Kategorie.
 *
 * Web Component: <com-custom-calendarwidget-styling>
 */

(function () {
  'use strict';

  // Standard SAP Fiori Akzentfarben
  const DEFAULT_COLORS = [
    '#0070f2', '#d27700', '#ba066c', '#046c7a',
    '#256f3a', '#5d36ff', '#0057d2', '#a100c2',
  ];

  class CalendarWidgetStyling extends HTMLElement {
    constructor() {
      super();
      this._shadowRoot = this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
      this._render();
    }

    onCustomWidgetBeforeUpdate(changedProperties) {}

    onCustomWidgetAfterUpdate(changedProperties) {
      this._render();
    }

    _render() {
      const colorScheme = this.colorScheme || {};

      // Farbpicker für jede bekannte Kategorie rendern
      // (Kategorien kommen aus dem Widget via Property oder werden manuell eingegeben)
      const knownCategories = Object.keys(colorScheme);

      const pickerRows = knownCategories.map((cat, i) => {
        const color = colorScheme[cat] || DEFAULT_COLORS[i % DEFAULT_COLORS.length];
        return `
          <div class="color-row">
            <input type="color" class="color-input" value="${color}" data-category="${cat}">
            <span class="cat-label">${cat}</span>
            <button class="remove-btn" data-category="${cat}" title="Entfernen">×</button>
          </div>
        `;
      }).join('');

      this._shadowRoot.innerHTML = `
        <style>
          :host {
            font-family: '72', Arial, sans-serif;
            font-size: 13px;
            color: #131e29;
            --brand: #0070f2;
            --border: #d9d9d9;
          }
          .section { margin-bottom: 16px; }
          .section-title {
            font-size: 11px;
            font-weight: 700;
            color: #556b82;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
          }
          .color-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;
          }
          .color-input {
            width: 32px;
            height: 24px;
            border: 1px solid var(--border);
            border-radius: 3px;
            cursor: pointer;
            padding: 1px;
          }
          .cat-label { flex: 1; font-size: 12px; }
          .remove-btn {
            background: none;
            border: 1px solid var(--border);
            border-radius: 3px;
            width: 20px;
            height: 20px;
            cursor: pointer;
            font-size: 14px;
            color: #788fa6;
            line-height: 1;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .remove-btn:hover { color: #aa0808; border-color: #aa0808; }
          .add-row {
            display: flex;
            gap: 6px;
            margin-top: 8px;
          }
          .add-input {
            flex: 1;
            padding: 4px 8px;
            border: 1px solid var(--border);
            border-radius: 4px;
            font-family: inherit;
            font-size: 11px;
          }
          .add-btn {
            padding: 4px 10px;
            background: var(--brand);
            color: #fff;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 11px;
          }
          .add-btn:hover { background: #0064d9; }
          .hint { font-size: 10px; color: #788fa6; line-height: 1.4; margin-top: 4px; }
          hr { border: none; border-top: 1px solid var(--border); margin: 12px 0; }
        </style>

        <div class="section">
          <div class="section-title">Kategorie-Farben</div>
          <div id="color-pickers">
            ${pickerRows || '<div class="hint">Noch keine Kategorien. Gib unten eine Kategorie ein oder lade zuerst Daten.</div>'}
          </div>
          <div class="add-row">
            <input type="text" class="add-input" id="new-cat-input" placeholder="Neue Kategorie...">
            <button class="add-btn" id="add-cat-btn">+ Hinzufügen</button>
          </div>
          <div class="hint">Tipp: Die Kategorienamen müssen genau mit den Werten in deinem SAC-Modell übereinstimmen.</div>
        </div>
      `;

      this._attachListeners(colorScheme);
    }

    _attachListeners(colorScheme) {
      const root = this._shadowRoot;

      // Farbpicker-Änderungen
      root.querySelectorAll('.color-input').forEach(input => {
        input.addEventListener('change', () => {
          const updated = { ...colorScheme, [input.dataset.category]: input.value };
          this._dispatchColorChange(updated);
        });
      });

      // Kategorie entfernen
      root.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const updated = { ...colorScheme };
          delete updated[btn.dataset.category];
          this._dispatchColorChange(updated);
          this._render();
        });
      });

      // Neue Kategorie hinzufügen
      root.getElementById('add-cat-btn')?.addEventListener('click', () => {
        const input = root.getElementById('new-cat-input');
        const name = input.value.trim();
        if (!name) return;
        const idx = Object.keys(colorScheme).length;
        const updated = { ...colorScheme, [name]: DEFAULT_COLORS[idx % DEFAULT_COLORS.length] };
        this._dispatchColorChange(updated);
        input.value = '';
        this._render();
      });
    }

    _dispatchColorChange(newScheme) {
      this.dispatchEvent(new CustomEvent('propertiesChanged', {
        detail: { properties: { colorScheme: newScheme } }
      }));
    }
  }

  customElements.define('com-custom-calendarwidget-styling', CalendarWidgetStyling);
}());
```

- [ ] **Schritt 2: Commit**

```bash
git add src/calendar-styling.js
git commit -m "feat: add styling panel web component"
```

---

## Task 8: Icon & README

**Files:**
- Create: `icon.png` (Base64 16×16 SAP-Kalender-Icon)
- Create: `README.md`

- [ ] **Schritt 1: icon.png als Base64 erstellen**

Führe dieses Skript aus — es erzeugt eine einfache 16×16 PNG-Datei:

```bash
# Erstellt ein einfaches 16x16 PNG-Icon per Node.js (falls verfügbar)
node -e "
const { createCanvas } = require('canvas');
// Falls canvas nicht installiert: einfache PNG-Bytes direkt schreiben
" 2>/dev/null || echo "Node canvas nicht verfügbar — Icon manuell erstellen"
```

Da das `canvas`-Modul möglicherweise nicht installiert ist, erzeuge das Icon direkt als binäre PNG-Datei mit diesem Python-Skript (Python ist unter Windows standard):

```bash
python -c "
import base64, sys
# Minimales 16x16 blaues Kalender-Icon als PNG (Base64-kodiert)
PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABmJLR0QA/wD/AP+gvaeTAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAB3RJTUUH6AQNDB4g9LCRlQAAAGBJREFUOMtjYBgFgx8wMjD8Z2BgYGBiYGBgZGBg+M/AwMDAwMDw/z8DAwMjIyMDIyMjAwMDAwMDAwMjAwMDIwMDA8P/QfD/DwwMDIyMjAyMjIwMDIwMDIwMDIyMDIMAACcMCydBWKDMAAAAAElFTkSuQmCC'
data = base64.b64decode(PNG_B64)
with open('icon.png', 'wb') as f:
    f.write(data)
print('icon.png erstellt')
"
```

- [ ] **Schritt 2: README.md erstellen**

```markdown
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
```

- [ ] **Schritt 3: Commit**

```bash
git add icon.png README.md
git commit -m "docs: add README with hosting guide and icon placeholder"
```

---

## Task 9: Aufräumen & Finaler Commit

**Files:**
- Verify: Alle Dateien vorhanden, keine Altlasten

- [ ] **Schritt 1: Dateistruktur prüfen**

```bash
find . -not -path './.git/*' -not -path './.superpowers/*' -type f | sort
```

**Erwartet:**
```
./.gitignore
./README.md
./calendar-widget.json
./icon.png
./docs/superpowers/plans/2026-04-13-calendar-widget.md
./docs/superpowers/specs/2026-04-13-calendar-widget-design.md
./src/calendar-builder.js
./src/calendar-styling.js
./src/calendar-widget.css
./src/calendar-widget.js
./test/index.html
```

Wenn noch alte Dateien da sind (`widget.json`, `src/main.js`, etc.) — löschen und commiten.

- [ ] **Schritt 2: Letzter Test-Durchlauf**

Öffne `test/index.html` im Browser und prüfe:

- [ ] Alle DOM-Tests grün
- [ ] Monatsansicht: April 2025 mit Mock-Events sichtbar
- [ ] Jahresansicht: ECharts Heatmap lädt (Internet erforderlich)
- [ ] Wochenansicht: Timeline mit Stunden-Grid und Events
- [ ] Tagesansicht: Timeline mit Event-Detail-Blöcken
- [ ] Navigation ◀/▶ funktioniert in allen Ansichten
- [ ] Klick auf Tag → `alert()` mit Datum und Events
- [ ] Klick auf Event-Chip → `alert()` mit Event-Details

- [ ] **Schritt 3: Alle Änderungen commiten**

```bash
git add -A
git status   # Überprüfen ob nur erwartete Dateien staged sind
git commit -m "feat: complete calendar widget v1.0.0"
```

- [ ] **Schritt 4: GitHub Remote hinzufügen und pushen**

```bash
# DEIN-USERNAME durch deinen GitHub-Benutzernamen ersetzen
git remote add origin https://github.com/DEIN-USERNAME/calendar-widget.git
git push -u origin master
```

---

## Spec-Abgleich

| Spec-Anforderung | Task |
|---|---|
| Jahres-Heatmap (ECharts) | Task 4 (Skeleton), Task 5 (ECharts) |
| Monatsansicht (Standard) | Task 4 |
| Wochenansicht (Timeline) | Task 4 |
| Tagesansicht (Timeline) | Task 4 |
| SAP Fiori Horizon Farben | Task 3 |
| Data Binding (dateColumn, titleColumn, etc.) | Task 4 (`_processDataBinding`) |
| onDateClick → Tagesansicht + SAC-Event | Task 4 (`_onDayClick`, `_fireEvent`) |
| onEventClick | Task 4 (`_onEventClick`) |
| Properties (currentView, colorScheme, etc.) | Task 2 (Manifest), Task 4 (JS) |
| Methods (setView, navigateTo, refresh) | Task 4 |
| Builder Panel | Task 6 |
| Styling Panel | Task 7 |
| .gitignore + Git | Task 1 |
| icon.png | Task 8 |
| README mit Hosting-Anleitung | Task 8 |
| GitHub Pages hosting-ready | Task 9 |
