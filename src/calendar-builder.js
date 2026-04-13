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
        this.dispatchEvent(new CustomEvent('propertiesChanged', {
          detail: { properties: { currentView: e.target.value } }
        }));
      });

      root.getElementById('show-weekends')?.addEventListener('change', (e) => {
        this.dispatchEvent(new CustomEvent('propertiesChanged', {
          detail: { properties: { showWeekends: e.target.checked } }
        }));
      });

      root.getElementById('first-day')?.addEventListener('change', (e) => {
        this.dispatchEvent(new CustomEvent('propertiesChanged', {
          detail: { properties: { firstDayOfWeek: parseInt(e.target.value, 10) } }
        }));
      });
    }
  }

  customElements.define('com-custom-calendarwidget-builder', CalendarWidgetBuilder);
}());
