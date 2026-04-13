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
      return new URL('.', document.currentScript.src).href;
    } catch (e) {
      return '';
    }
  }());

  // ---------------------------------------------------------------------------
  // Standard-Akzentfarben für Event-Kategorien (SAP Fiori Accent Colors)
  // ---------------------------------------------------------------------------
  const DEFAULT_ACCENT_COLORS = [
    '#0070f2', // sapBrandColor
    '#d27700', // sapAccentColor1
    '#ba066c', // sapAccentColor3
    '#046c7a', // sapAccentColor7
    '#256f3a', // sapAccentColor8
    '#5d36ff', // sapAccentColor5
    '#0057d2', // sapAccentColor6
    '#a100c2', // sapAccentColor4
  ];

  const WEEKDAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const MONTHS_DE = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  // ---------------------------------------------------------------------------
  // Hilfsfunktionen
  // ---------------------------------------------------------------------------

  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayISO() {
    return toISODate(new Date());
  }

  function isToday(d) {
    return toISODate(d) === todayISO();
  }

  function getWeekStart(d, firstDayOfWeek = 1) {
    const date = new Date(d);
    const day = date.getDay();
    const diff = (day - firstDayOfWeek + 7) % 7;
    date.setDate(date.getDate() - diff);
    return date;
  }

  function categoryColor(category, colorScheme, categoryIndex) {
    if (colorScheme && colorScheme[category]) return colorScheme[category];
    return DEFAULT_ACCENT_COLORS[categoryIndex % DEFAULT_ACCENT_COLORS.length];
  }

  function heatClass(count) {
    if (count === 0) return '';
    if (count === 1) return 'heat-1';
    if (count === 2) return 'heat-2';
    if (count <= 4) return 'heat-3';
    return 'heat-4';
  }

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
      this._shadowRoot = this.attachShadow({ mode: 'open' });
      this._currentView = 'month';
      this._currentDate = new Date();
      this._events = [];
      this._colorScheme = {};
      this._showWeekends = true;
      this._firstDayOfWeek = 1;
      this._categoryColorMap = new Map();
      this._echartsInstance = null;
      this._echartsLoaded = false;
    }

    // -------------------------------------------------------------------------
    // SAC Lifecycle Hooks
    // -------------------------------------------------------------------------

    onCustomWidgetBeforeUpdate(changedProperties) {}

    onCustomWidgetAfterUpdate(changedProperties) {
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
      if ('dataBinding' in changedProperties) {
        this._processDataBinding();
      }
      this._render();
    }

    onCustomWidgetResize(width, height) {
      if (this._echartsInstance) {
        this._echartsInstance.resize();
      } else if (this._currentView === 'year') {
        this._render();
      }
    }

    onCustomWidgetDestroy() {
      if (this._echartsInstance) {
        this._echartsInstance.dispose();
        this._echartsInstance = null;
      }
    }

    // -------------------------------------------------------------------------
    // Public Methods (aus SAC-Scripting aufrufbar)
    // -------------------------------------------------------------------------

    setView(view) {
      if (['year', 'month', 'week', 'day'].includes(view)) {
        this._currentView = view;
        this._render();
      }
    }

    navigateTo(isoDate) {
      const d = new Date(isoDate);
      if (!isNaN(d)) {
        this._currentDate = d;
        this._render();
      }
    }

    refresh() {
      this._processDataBinding();
      this._render();
    }

    // -------------------------------------------------------------------------
    // SAC Data Binding
    // -------------------------------------------------------------------------

    _processDataBinding() {
      const db = this.dataBinding;
      if (!db || !db.data || db.data.length === 0) {
        this._events = [];
        return;
      }
      try {
        const meta = db.metadata;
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
          date:     String(row[dateFeed] || '').substring(0, 10),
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
    // Farbzuordnung
    // -------------------------------------------------------------------------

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

    _getColor(category) {
      if (!category) return DEFAULT_ACCENT_COLORS[0];
      return this._categoryColorMap.get(category) || DEFAULT_ACCENT_COLORS[0];
    }

    // -------------------------------------------------------------------------
    // Render
    // -------------------------------------------------------------------------

    connectedCallback() {
      this._render();
    }

    _render() {
      this._buildCategoryColorMap();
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

      if (this._currentView === 'year') {
        this._initECharts();
      }
    }

    // -------------------------------------------------------------------------
    // Toolbar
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

    _getISOWeekNumber(date) {
      const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    // -------------------------------------------------------------------------
    // View Router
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

      const firstDay = new Date(year, month, 1);
      const lastDay  = new Date(year, month + 1, 0);
      const daysInMonth = lastDay.getDate();

      let startOffset = (firstDay.getDay() - this._firstDayOfWeek + 7) % 7;

      const eventsByDay = {};
      for (const ev of this._events) {
        if (!eventsByDay[ev.date]) eventsByDay[ev.date] = [];
        eventsByDay[ev.date].push(ev);
      }

      const headers = [];
      for (let i = 0; i < 7; i++) {
        const dayIdx = (this._firstDayOfWeek + i) % 7;
        const isWE = dayIdx === 0 || dayIdx === 6;
        headers.push(`<div class="cal-month-dh ${isWE ? 'weekend' : ''}">${WEEKDAYS_DE[dayIdx]}</div>`);
      }

      const cells = [];

      const prevMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = startOffset - 1; i >= 0; i--) {
        cells.push(`<div class="cal-day other-month"><div class="cal-day-num">${prevMonthLastDay - i}</div></div>`);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isoDate = toISODate(date);
        const dayOfWeek = date.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const isTodayDay = isToday(date);
        const dayEvents = eventsByDay[isoDate] || [];
        const heat = heatClass(dayEvents.length);

        let classes = 'cal-day';
        if (isWeekend) classes += ' weekend';
        if (isTodayDay) classes += ' today';
        if (heat) classes += ' ' + heat;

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
    // Jahresansicht
    // -------------------------------------------------------------------------

    _renderYearView() {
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
    // Wochenansicht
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
    // Tagesansicht
    // -------------------------------------------------------------------------

    _renderDayView() {
      return this._renderTimeline([this._currentDate]);
    }

    // -------------------------------------------------------------------------
    // Timeline (gemeinsam für Wochen- und Tagesansicht)
    // -------------------------------------------------------------------------

    _renderTimeline(days) {
      const HOUR_START = 7;
      const HOUR_END   = 20;
      const PX_PER_HOUR = 48;

      const colTemplate = `36px repeat(${days.length}, 1fr)`;

      const eventsByDay = {};
      for (const day of days) {
        eventsByDay[toISODate(day)] = [];
      }
      for (const ev of this._events) {
        if (eventsByDay[ev.date] !== undefined) {
          eventsByDay[ev.date].push(ev);
        }
      }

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

      const rows = [];
      for (let hour = HOUR_START; hour <= HOUR_END; hour++) {
        const slots = days.map(d => {
          const isoDate = toISODate(d);
          const isWE = d.getDay() === 0 || d.getDay() === 6;
          const dayEvents = eventsByDay[isoDate] || [];

          const hourEvents = dayEvents.filter(ev => {
            if (!ev.time) return hour === HOUR_START;
            const h = parseInt(ev.time.split(':')[0], 10);
            return h === hour;
          });

          const eventBlocks = hourEvents.map(ev => {
            const color = this._getColor(ev.category);
            if (!ev.time) {
              return `<div class="cal-tl-allday" style="background:${color}"
                data-action="event-click"
                data-date="${esc(isoDate)}"
                data-title="${esc(ev.title)}"
                data-category="${esc(ev.category)}"
                data-time=""
              >${esc(ev.title)}</div>`;
            }
            const [h, m] = ev.time.split(':').map(Number);
            const topPx = ((m) / 60) * PX_PER_HOUR;
            const heightPx = PX_PER_HOUR - 4;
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

      root.querySelectorAll('[data-view]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          this._currentView = e.currentTarget.dataset.view;
          this._render();
        });
      });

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

      root.querySelectorAll('[data-action="day-click"]').forEach(cell => {
        cell.addEventListener('click', (e) => {
          if (e.target.closest('[data-action="event-click"]')) return;
          this._onDayClick(cell.dataset.date);
        });
      });

      root.querySelectorAll('[data-action="event-click"]').forEach(chip => {
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          this._onEventClick({
            date:     chip.dataset.date,
            title:    chip.dataset.title,
            category: chip.dataset.category,
            time:     chip.dataset.time || undefined,
          });
        });
      });
    }

    // -------------------------------------------------------------------------
    // Navigation
    // -------------------------------------------------------------------------

    _navigate(direction) {
      const d = new Date(this._currentDate);
      switch (this._currentView) {
        case 'year':  d.setFullYear(d.getFullYear() + direction); break;
        case 'month': d.setMonth(d.getMonth() + direction); break;
        case 'week':  d.setDate(d.getDate() + direction * 7); break;
        case 'day':   d.setDate(d.getDate() + direction); break;
      }
      this._currentDate = d;
      this._render();
    }

    // -------------------------------------------------------------------------
    // SAC Event Handler
    // -------------------------------------------------------------------------

    _onDayClick(isoDate) {
      this._currentDate = new Date(isoDate);
      this._currentView = 'day';
      this._render();

      const dayEvents = this._events.filter(ev => ev.date === isoDate);
      this._fireEvent('onDateClick', { date: isoDate, events: dayEvents });
    }

    _onEventClick(event) {
      this._fireEvent('onEventClick', { event });
    }

    _fireEvent(eventName, payload) {
      if (typeof this.fireEvent === 'function') {
        this.fireEvent(eventName, payload);
      }
      this.dispatchEvent(new CustomEvent(eventName, {
        detail: payload,
        bubbles: true,
        composed: true,
      }));
    }

    // -------------------------------------------------------------------------
    // ECharts Lazy Loading
    // -------------------------------------------------------------------------

    _initECharts() {
      const container = this._shadowRoot.getElementById('cal-echarts-container');
      if (!container) return;

      if (this._echartsLoaded && window.echarts) {
        this._renderEChartsHeatmap(container);
        return;
      }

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

    _renderEChartsHeatmap(container) {
      if (!window.echarts) return;

      if (this._echartsInstance) {
        this._echartsInstance.dispose();
      }

      const year = this._currentDate.getFullYear();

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
          itemStyle: { borderColor: '#ffffff', borderWidth: 2 },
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
