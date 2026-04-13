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

      root.querySelectorAll('.color-input').forEach(input => {
        input.addEventListener('change', () => {
          const updated = { ...colorScheme, [input.dataset.category]: input.value };
          this._dispatchColorChange(updated);
        });
      });

      root.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const updated = { ...colorScheme };
          delete updated[btn.dataset.category];
          this._dispatchColorChange(updated);
          this._render();
        });
      });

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
