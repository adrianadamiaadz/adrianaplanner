(function () {
  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: 'home', subtitle: 'Your trip dashboard at a glance' },
    { id: 'itinerary', label: 'Itinerary', icon: 'calendar', subtitle: 'Day-by-day schedule & activity builder' },
    { id: 'destinations', label: 'Destinations', icon: 'mapPin', subtitle: 'Saved wish-list & curated places' },
    { id: 'budget', label: 'Budget', icon: 'wallet', subtitle: 'Interactive calculator & category targets' },
    { id: 'expenses', label: 'Expenses', icon: 'receipt', subtitle: 'Track actual spend vs. planned targets' },
    { id: 'bookings', label: 'Bookings', icon: 'ticket', subtitle: 'Flights, stays, transit & confirmations' }
  ];

  let activeView = 'overview';

  const app = {
    navigate: function (viewId) {
      if (!NAV_ITEMS.some(function (n) { return n.id === viewId; })) return;
      activeView = viewId;
      closeSidebar();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    render: renderApp,
    openTripModal: openTripModal
  };

  function closeSidebar() {
    const sb = document.querySelector('.sidebar');
    const bd = document.querySelector('.sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
  }

  function toggleSidebar() {
    const sb = document.querySelector('.sidebar');
    const bd = document.querySelector('.sidebar-backdrop');
    if (sb) sb.classList.toggle('open');
    if (bd) bd.classList.toggle('open');
  }

  function openTripModal(existing) {
    const ui = window.AdrianaUI;
    const store = window.AdrianaStore;
    const isEdit = !!existing;
    const state = store.getState();

    const presetCovers = [
      { label: 'Kyoto Cherry Blossoms', value: 'assets/kyoto.jpg' },
      { label: 'Amalfi Coast', value: 'assets/amalfi.jpg' },
      { label: 'Lisbon Alfama', value: 'assets/lisbon.jpg' },
      { label: 'Santorini Caldera', value: 'assets/santorini.jpg' },
      { label: 'Minimal Gradient', value: '' }
    ];

    ui.openModal({
      title: isEdit ? 'Edit Trip Details' : 'Create New Trip',
      body:
        '<form class="form-grid">' +
          '<div class="field full">' +
            '<label for="tr-name">Trip Name *</label>' +
            '<input id="tr-name" class="input" required placeholder="e.g. Lisbon Long Weekend" value="' + ui.esc(isEdit ? existing.name : '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="tr-dest">Destination / Country *</label>' +
            '<input id="tr-dest" class="input" required placeholder="e.g. Portugal" value="' + ui.esc(isEdit ? existing.destination : '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="tr-trav">Travelers</label>' +
            '<input id="tr-trav" type="number" min="1" max="20" class="input" value="' + ui.esc(isEdit ? existing.travelers : 2) + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="tr-start">Start Date</label>' +
            '<input id="tr-start" type="date" class="input" value="' + ui.esc(isEdit ? (existing.startDate || '') : '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="tr-end">End Date</label>' +
            '<input id="tr-end" type="date" class="input" value="' + ui.esc(isEdit ? (existing.endDate || '') : '') + '">' +
          '</div>' +
          '<div class="field full">' +
            '<label for="tr-cover">Cover Photo</label>' +
            '<select id="tr-cover" class="select">' +
              presetCovers.map(function (c) {
                return '<option value="' + c.value + '"' + ((isEdit ? (existing.cover || '') : 'assets/lisbon.jpg') === c.value ? ' selected' : '') + '>' + c.label + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="field full">' +
            '<label for="tr-notes">Trip Notes</label>' +
            '<textarea id="tr-notes" class="textarea" placeholder="Theme, packing reminders, must-try food...">' + ui.esc(isEdit ? (existing.notes || '') : '') + '</textarea>' +
          '</div>' +
        '</form>',
      footer:
        (isEdit && state.trips.length > 1
          ? '<button type="button" class="btn btn-danger" id="del-trip-btn" style="margin-right:auto;">Delete Trip</button>'
          : '') +
        '<button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="save-trip-btn">' + (isEdit ? 'Save Trip' : 'Create Trip') + '</button>',
      onOpen: function (el) {
        const delBtn = el.querySelector('#del-trip-btn');
        if (delBtn) {
          delBtn.addEventListener('click', function () {
            ui.confirmDialog('Delete Trip', 'Permanently delete "' + existing.name + '" along with its expenses and bookings?', function () {
              store.mutate(function (s) {
                s.trips = s.trips.filter(function (t) { return t.id !== existing.id; });
                s.expenses = s.expenses.filter(function (e) { return e.tripId !== existing.id; });
                s.bookings = s.bookings.filter(function (b) { return b.tripId !== existing.id; });
                s.activeTripId = s.trips[0].id;
              });
              ui.toast('Trip deleted');
            });
          });
        }

        el.querySelector('#save-trip-btn').addEventListener('click', function () {
          const name = el.querySelector('#tr-name').value.trim();
          const dest = el.querySelector('#tr-dest').value.trim();
          if (!name || !dest) return;
          const startDate = el.querySelector('#tr-start').value;
          const endDate = el.querySelector('#tr-end').value;
          const travelers = Math.max(1, Number(el.querySelector('#tr-trav').value) || 1);
          const cover = el.querySelector('#tr-cover').value;
          const notes = el.querySelector('#tr-notes').value.trim();

          store.mutate(function (s) {
            if (isEdit) {
              const t = s.trips.find(function (x) { return x.id === existing.id; });
              if (t) {
                t.name = name;
                t.destination = dest;
                t.startDate = startDate;
                t.endDate = endDate;
                t.travelers = travelers;
                t.cover = cover;
                t.notes = notes;
              }
            } else {
              const newId = store.uid('trip');
              s.trips.push({
                id: newId,
                name: name,
                destination: dest,
                startDate: startDate,
                endDate: endDate,
                travelers: travelers,
                cover: cover,
                notes: notes,
                budgetTargets: { flights: 900 * travelers, lodging: 600 * travelers, food: 300 * travelers, transport: 140 * travelers, activities: 200 * travelers, shopping: 120 * travelers, other: 80 * travelers },
                days: [
                  { id: store.uid('day'), date: startDate, title: 'Arrival & First Impressions', activities: [] }
                ]
              });
              s.activeTripId = newId;
            }
          });
          ui.closeModal();
          ui.toast(isEdit ? 'Trip updated' : 'Created "' + name + '"');
        });
      }
    });
  }

  function applyTheme() {
    const theme = window.AdrianaStore.getState().theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }

  function renderSidebar() {
    const store = window.AdrianaStore;
    const ui = window.AdrianaUI;
    const icons = window.AdrianaIcons;
    const state = store.getState();
    const trip = store.getActiveTrip();
    const summary = store.getTripBudgetSummary(trip);

    const badgeMap = {
      itinerary: (trip.days || []).length + 'd',
      destinations: state.destinations.length,
      expenses: store.getTripExpenses(trip.id).length,
      bookings: store.getTripBookings(trip.id).length
    };

    const tripOpts = state.trips.map(function (t) {
      return '<option value="' + ui.esc(t.id) + '"' + (t.id === trip.id ? ' selected' : '') + '>' + ui.esc(t.name) + '</option>';
    }).join('');

    const navHtml = NAV_ITEMS.map(function (item) {
      const active = item.id === activeView ? ' active' : '';
      const badge = badgeMap[item.id] !== undefined ? '<span class="nav-badge">' + badgeMap[item.id] + '</span>' : '';
      return '<button type="button" class="nav-item' + active + '" data-nav-id="' + item.id + '">' + icons.svg(item.icon) + '<span>' + item.label + '</span>' + badge + '</button>';
    }).join('');

    const sb = document.getElementById('sidebar');
    sb.innerHTML =
      '<div class="brand">' +
        '<div class="brand-mark">' + icons.svg('compass') + '</div>' +
        '<div class="brand-text">' +
          '<span class="brand-title">Adriana</span>' +
          '<span class="brand-sub">Travel Planner</span>' +
        '</div>' +
      '</div>' +

      '<div class="trip-switcher">' +
        '<div class="trip-switcher-label">' +
          '<span>Active Trip</span>' +
          '<button type="button" id="sb-new-trip" style="color:var(--accent);font-weight:700;font-size:11px;">+ New</button>' +
        '</div>' +
        '<select id="sb-trip-select" aria-label="Select active trip">' + tripOpts + '</select>' +
        '<div class="trip-switcher-meta">' +
          '<span>' + ui.esc(trip.destination || 'TBD') + '</span>' +
          '<span class="fw-600">' + ui.esc(ui.formatMoney(summary.remaining, true)) + ' left</span>' +
        '</div>' +
      '</div>' +

      '<nav class="nav-section" aria-label="Main navigation">' +
        '<div class="nav-section-label">Workspace</div>' +
        navHtml +
      '</nav>' +

      '<div class="sidebar-footer">' +
        '<div class="sidebar-actions">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="sb-export" style="flex:1;" title="Export backup JSON">' + icons.svg('download') + ' Backup</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="sb-import" style="flex:1;" title="Import backup JSON">' + icons.svg('upload') + ' Import</button>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="sb-reset" style="justify-content:flex-start;">' + icons.svg('rotate') + ' Reset demo data</button>' +
      '</div>';

    sb.querySelector('#sb-new-trip').addEventListener('click', function () { closeSidebar(); openTripModal(null); });
    sb.querySelector('#sb-trip-select').addEventListener('change', function (e) {
      store.mutate(function (s) { s.activeTripId = e.target.value; });
    });
    sb.querySelectorAll('[data-nav-id]').forEach(function (btn) {
      btn.addEventListener('click', function () { app.navigate(btn.dataset.navId); });
    });

    sb.querySelector('#sb-export').addEventListener('click', function () {
      const blob = new Blob([JSON.stringify(store.getState(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'adriana-travel-planner-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      ui.toast('Backup downloaded');
    });

    sb.querySelector('#sb-import').addEventListener('click', function () {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'application/json';
      fileInput.addEventListener('change', function () {
        const f = fileInput.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function () {
          try {
            store.replaceState(JSON.parse(reader.result));
            ui.toast('Backup restored successfully');
          } catch (err) {
            ui.toast('Could not read backup file', 'alert');
          }
        };
        reader.readAsText(f);
      });
      fileInput.click();
    });

    sb.querySelector('#sb-reset').addEventListener('click', function () {
      ui.confirmDialog('Reset Demo Data', 'Restore the original sample trips, destinations, expenses, and bookings?', function () {
        store.resetDemo();
        ui.toast('Sample data restored');
      }, 'Reset Data');
    });
  }

  function renderTopbar() {
    const store = window.AdrianaStore;
    const data = window.AdrianaData;
    const icons = window.AdrianaIcons;
    const state = store.getState();
    const meta = NAV_ITEMS.find(function (n) { return n.id === activeView; }) || NAV_ITEMS[0];

    const curOpts = Object.keys(data.CURRENCIES).map(function (code) {
      return '<option value="' + code + '"' + (state.currency === code ? ' selected' : '') + '>' + data.CURRENCIES[code].label + '</option>';
    }).join('');

    const tb = document.getElementById('topbar');
    tb.innerHTML =
      '<div class="topbar-left">' +
        '<button type="button" class="btn-icon mobile-brand" id="menu-toggle" aria-label="Toggle menu">' + icons.svg('menu') + '</button>' +
        '<div class="page-title-wrap">' +
          '<div class="page-title">' + meta.label + '</div>' +
          '<div class="page-subtitle">' + meta.subtitle + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="topbar-right">' +
        '<label class="currency-pill" aria-label="Currency selector">' +
          icons.svg('globe') +
          '<select id="currency-select">' + curOpts + '</select>' +
        '</label>' +
        '<button type="button" class="btn-icon" id="theme-toggle" title="Toggle light/dark theme" aria-label="Toggle theme">' +
          icons.svg(state.theme === 'dark' ? 'sun' : 'moon') +
        '</button>' +
        '<button type="button" class="btn btn-primary btn-sm hide-xs" id="tb-new-trip">' + icons.svg('plus') + ' New Trip</button>' +
      '</div>';

    tb.querySelector('#menu-toggle').addEventListener('click', toggleSidebar);
    tb.querySelector('#currency-select').addEventListener('change', function (e) {
      store.mutate(function (s) { s.currency = e.target.value; });
    });
    tb.querySelector('#theme-toggle').addEventListener('click', function () {
      store.mutate(function (s) { s.theme = s.theme === 'dark' ? 'light' : 'dark'; });
    });
    tb.querySelector('#tb-new-trip').addEventListener('click', function () { openTripModal(null); });
  }

  function renderBottomNav() {
    const icons = window.AdrianaIcons;
    const bn = document.getElementById('bottom-nav');
    bn.innerHTML = NAV_ITEMS.map(function (item) {
      const cls = item.id === activeView ? ' active' : '';
      return '<button type="button" class="bottom-nav-item' + cls + '" data-bnav="' + item.id + '">' + icons.svg(item.icon) + '<span>' + item.label + '</span></button>';
    }).join('');
    bn.querySelectorAll('[data-bnav]').forEach(function (btn) {
      btn.addEventListener('click', function () { app.navigate(btn.dataset.bnav); });
    });
  }

  function renderApp() {
    applyTheme();
    renderSidebar();
    renderTopbar();
    renderBottomNav();

    const main = document.getElementById('view-root');
    const viewFn = window.AdrianaViews && window.AdrianaViews[activeView];
    if (typeof viewFn === 'function') {
      viewFn(main, app);
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.AdrianaUI.closeModal();
      closeSidebar();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    const backdrop = document.getElementById('sidebar-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeSidebar);
    window.AdrianaStore.load();
    window.AdrianaStore.subscribe(renderApp);
    renderApp();
  });
})();
