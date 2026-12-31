(function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(usdAmount, compact) {
    const state = window.AdrianaStore.getState();
    const cur = window.AdrianaData.CURRENCIES[state.currency] || window.AdrianaData.CURRENCIES.USD;
    const val = (Number(usdAmount) || 0) * cur.rate;
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    const digits = cur.code === 'JPY' ? 0 : (compact && abs >= 1000 ? 0 : (Math.abs(val - Math.round(val)) < 0.01 ? 0 : 2));
    return sign + cur.symbol + abs.toLocaleString(undefined, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function formatDate(iso, opts) {
    if (!iso) return 'TBD';
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, opts || { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatDateShort(iso) {
    return formatDate(iso, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function formatDateRange(start, end) {
    if (!start && !end) return 'Dates flexible';
    if (start && !end) return formatDate(start);
    const s = new Date(start + 'T00:00:00');
    const e = new Date(end + 'T00:00:00');
    if (isNaN(s) || isNaN(e)) return start + ' – ' + end;
    if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
      return s.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' – ' + e.getDate() + ', ' + e.getFullYear();
    }
    return s.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' – ' + e.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function daysUntil(iso) {
    if (!iso) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(iso + 'T00:00:00');
    if (isNaN(target)) return null;
    return Math.round((target - today) / 86400000);
  }

  function toast(message, iconName) {
    let wrap = document.querySelector('.toast-container');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-container';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = window.AdrianaIcons.svg(iconName || 'checkCircle') + '<span>' + esc(message) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 200ms ease';
      setTimeout(function () { el.remove(); }, 220);
    }, 2600);
  }

  function openModal(opts) {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.id = 'active-modal';
    const sizeCls = opts.large ? ' modal-lg' : '';
    backdrop.innerHTML =
      '<div class="modal' + sizeCls + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">' +
        '<div class="modal-header">' +
          '<h2 class="modal-title">' + esc(opts.title) + '</h2>' +
          '<button type="button" class="btn-icon" data-close-modal aria-label="Close">' + window.AdrianaIcons.svg('x') + '</button>' +
        '</div>' +
        '<div class="modal-body">' + opts.body + '</div>' +
        (opts.footer ? '<div class="modal-footer">' + opts.footer + '</div>' : '') +
      '</div>';

    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });

    if (typeof opts.onOpen === 'function') {
      opts.onOpen(backdrop);
    }

    const firstInput = backdrop.querySelector('input, select, textarea');
    if (firstInput) setTimeout(function () { firstInput.focus(); }, 40);
  }

  function closeModal() {
    const existing = document.getElementById('active-modal');
    if (existing) existing.remove();
  }

  function confirmDialog(title, message, onConfirm, confirmLabel) {
    openModal({
      title: title,
      body: '<p class="text-secondary" style="font-size:14px;line-height:1.6;">' + esc(message) + '</p>',
      footer:
        '<button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>' +
        '<button type="button" class="btn btn-danger" id="confirm-ok">' + esc(confirmLabel || 'Delete') + '</button>',
      onOpen: function (el) {
        el.querySelector('#confirm-ok').addEventListener('click', function () {
          closeModal();
          onConfirm();
        });
      }
    });
  }

  function buildDonutSvg(segments, totalLabel, totalValueText) {
    const size = 210;
    const stroke = 24;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const total = segments.reduce(function (s, seg) { return s + Math.max(0, seg.value); }, 0);

    let offset = 0;
    let arcs = '';
    if (total > 0) {
      segments.forEach(function (seg) {
        if (seg.value <= 0) return;
        const frac = seg.value / total;
        const dash = Math.max(2, frac * circ - 2.5);
        arcs += '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + seg.color + '" stroke-width="' + stroke + '" stroke-dasharray="' + dash.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" stroke-linecap="butt" transform="rotate(-90 ' + (size / 2) + ' ' + (size / 2) + ')" />';
        offset += frac * circ;
      });
    } else {
      arcs = '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="var(--border)" stroke-width="' + stroke + '" />';
    }

    return (
      '<div class="donut-wrap">' +
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' + arcs + '</svg>' +
        '<div class="donut-center">' +
          '<span class="donut-center-label">' + esc(totalLabel) + '</span>' +
          '<span class="donut-center-value">' + esc(totalValueText) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function fallbackCover(seed) {
    const palettes = [
      'linear-gradient(135deg, #1b5e5a 0%, #3a8b84 100%)',
      'linear-gradient(135deg, #c96a4b 0%, #e09a6c 100%)',
      'linear-gradient(135deg, #3a5d8c 0%, #6d98cf 100%)',
      'linear-gradient(135deg, #7a528a 0%, #b082bd 100%)'
    ];
    let hash = 0;
    const s = String(seed || 'trip');
    for (let i = 0; i < s.length; i++) hash = (hash + s.charCodeAt(i)) % palettes.length;
    return palettes[hash];
  }

  window.AdrianaUI = {
    esc: esc,
    formatMoney: formatMoney,
    formatDate: formatDate,
    formatDateShort: formatDateShort,
    formatDateRange: formatDateRange,
    daysUntil: daysUntil,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    buildDonutSvg: buildDonutSvg,
    fallbackCover: fallbackCover
  };
})();
