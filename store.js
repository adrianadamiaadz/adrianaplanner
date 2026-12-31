(function () {
  const STORAGE_KEY = 'adriana_travel_planner_v1';
  let state = null;
  const listeners = [];

  function uid(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.trips) && parsed.trips.length > 0) {
          state = parsed;
          return state;
        }
      }
    } catch (e) {
      // Fallback to seed data
    }
    state = window.AdrianaData.createSeedState();
    save();
    return state;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota errors
    }
  }

  function notify() {
    save();
    listeners.forEach(function (fn) {
      fn(state);
    });
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getActiveTrip() {
    const s = getState();
    return s.trips.find(function (t) { return t.id === s.activeTripId; }) || s.trips[0];
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function mutate(fn) {
    fn(getState());
    notify();
  }

  function resetDemo() {
    state = window.AdrianaData.createSeedState();
    notify();
  }

  function replaceState(newState) {
    if (!newState || !Array.isArray(newState.trips) || !newState.trips.length) {
      throw new Error('Invalid travel planner backup file.');
    }
    state = newState;
    notify();
  }

  function getTripExpenses(tripId) {
    return getState().expenses.filter(function (e) { return e.tripId === tripId; });
  }

  function getTripBookings(tripId) {
    return getState().bookings.filter(function (b) { return b.tripId === tripId; });
  }

  function getTripBudgetSummary(trip) {
    const targets = trip.budgetTargets || {};
    const expenses = getTripExpenses(trip.id);
    const categories = Object.keys(window.AdrianaData.CATEGORIES);
    const byCat = {};
    let totalBudget = 0;
    let totalSpent = 0;

    categories.forEach(function (cat) {
      const planned = Number(targets[cat]) || 0;
      const spent = expenses
        .filter(function (e) { return e.category === cat; })
        .reduce(function (sum, e) { return sum + (Number(e.amount) || 0); }, 0);
      byCat[cat] = { planned: planned, spent: spent, remaining: planned - spent };
      totalBudget += planned;
      totalSpent += spent;
    });

    const daysCount = Math.max(1, getTripDayCount(trip));
    const travelers = Math.max(1, Number(trip.travelers) || 1);

    return {
      byCat: byCat,
      totalBudget: totalBudget,
      totalSpent: totalSpent,
      remaining: totalBudget - totalSpent,
      pctUsed: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
      perDayBudget: totalBudget / daysCount,
      perPersonBudget: totalBudget / travelers,
      daysCount: daysCount,
      travelers: travelers
    };
  }

  function getTripDayCount(trip) {
    if (trip.startDate && trip.endDate) {
      const a = new Date(trip.startDate + 'T00:00:00');
      const b = new Date(trip.endDate + 'T00:00:00');
      const diff = Math.round((b - a) / 86400000) + 1;
      if (diff >= 1 && diff <= 365) return diff;
    }
    return Math.max(1, (trip.days || []).length);
  }

  window.AdrianaStore = {
    uid: uid,
    load: load,
    getState: getState,
    getActiveTrip: getActiveTrip,
    subscribe: subscribe,
    mutate: mutate,
    resetDemo: resetDemo,
    replaceState: replaceState,
    getTripExpenses: getTripExpenses,
    getTripBookings: getTripBookings,
    getTripBudgetSummary: getTripBudgetSummary,
    getTripDayCount: getTripDayCount
  };
})();
