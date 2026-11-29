/* Hearth & Ledger — data layer.
   Holds the sample household, the category list and the localStorage
   persistence for expenses, goals, planned amounts and paid bills. */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'hearth-ledger-v1';

  var CATEGORY_COLORS = {
    Housing: '#0f766e',
    Groceries: '#65a30d',
    Transport: '#0369a1',
    Utilities: '#7c3aed',
    'Dining out': '#d97706',
    Entertainment: '#db2777',
    Clothing: '#0891b2',
    Health: '#dc2626',
    Subscriptions: '#4d7c0f',
    Personal: '#a16207',
    Savings: '#15803d',
    Other: '#6b7280'
  };

  var CATEGORIES = Object.keys(CATEGORY_COLORS);

  /* Planned monthly amounts for the sample household (November 2026).
     The Alvarez family: two adults, one child, take-home pay $5,400. */
  var SAMPLE_PLANNED = {
    Housing: 1650,
    Groceries: 620,
    Transport: 380,
    Utilities: 240,
    'Dining out': 220,
    Entertainment: 160,
    Clothing: 120,
    Health: 180,
    Subscriptions: 65,
    Personal: 150,
    Savings: 800,
    Other: 115
  };

  var SAMPLE_EXPENSES = [
    { id: 'e01', date: '2026-11-27', desc: 'Weekly grocery shop — GreenMart', amount: 142.60, category: 'Groceries' },
    { id: 'e02', date: '2026-11-26', desc: 'Mortgage payment', amount: 1650.00, category: 'Housing' },
    { id: 'e03', date: '2026-11-25', desc: 'Fuel — Shell station', amount: 48.20, category: 'Transport' },
    { id: 'e04', date: '2026-11-24', desc: 'Electricity bill', amount: 96.40, category: 'Utilities' },
    { id: 'e05', date: '2026-11-23', desc: 'Dinner with friends — Trattoria Luna', amount: 74.50, category: 'Dining out' },
    { id: 'e06', date: '2026-11-22', desc: 'Cinema tickets (family of three)', amount: 38.00, category: 'Entertainment' },
    { id: 'e07', date: '2026-11-21', desc: 'Pharmacy — prescriptions', amount: 42.75, category: 'Health' },
    { id: 'e08', date: '2026-11-20', desc: 'Kids winter jacket', amount: 59.99, category: 'Clothing' },
    { id: 'e09', date: '2026-11-19', desc: 'Grocery top-up — bakery & fruit', amount: 36.80, category: 'Groceries' },
    { id: 'e10', date: '2026-11-18', desc: 'Monthly transit pass', amount: 95.00, category: 'Transport' },
    { id: 'e11', date: '2026-11-17', desc: 'Streaming bundle (music + video)', amount: 24.98, category: 'Subscriptions' },
    { id: 'e12', date: '2026-11-15', desc: 'Haircut — both adults', amount: 68.00, category: 'Personal' },
    { id: 'e13', date: '2026-11-14', desc: 'Takeaway pizza night', amount: 31.40, category: 'Dining out' },
    { id: 'e14', date: '2026-11-12', desc: 'Water bill', amount: 58.10, category: 'Utilities' },
    { id: 'e15', date: '2026-11-10', desc: 'Grocery shop — GreenMart', amount: 158.30, category: 'Groceries' },
    { id: 'e16', date: '2026-11-08', desc: 'Board game for family night', amount: 27.95, category: 'Entertainment' },
    { id: 'e17', date: '2026-11-06', desc: 'Transfer to emergency fund', amount: 800.00, category: 'Savings' },
    { id: 'e18', date: '2026-11-03', desc: 'School supplies', amount: 44.60, category: 'Other' }
  ];

  var SAMPLE_GOALS = [
    { id: 'g1', name: 'Emergency fund — 3 months of essentials', target: 6000, saved: 2450, note: 'One month of essentials is about $2,000 for this household.' },
    { id: 'g2', name: 'Summer family holiday', target: 1800, saved: 950, note: 'A week by the coast, flights and a small apartment.' },
    { id: 'g3', name: 'New living-room sofa', target: 1200, saved: 400, note: 'Replace the sagging two-seater before the holidays.' },
    { id: 'g4', name: "Mia's school trip fund", target: 450, saved: 320, note: 'Three-day school trip in spring, deposit already paid.' }
  ];

  var SAMPLE_BILLS = [
    { id: 'b1', name: 'Mortgage', amount: 1650, due: '1st of the month', paid: true },
    { id: 'b2', name: 'Electricity', amount: 96.40, due: '24th', paid: true },
    { id: 'b3', name: 'Water', amount: 58.10, due: '12th', paid: true },
    { id: 'b4', name: 'Internet & phone', amount: 89.00, due: '28th', paid: false },
    { id: 'b5', name: 'Home insurance', amount: 74.00, due: '30th', paid: false },
    { id: 'b6', name: 'Streaming bundle', amount: 24.98, due: '17th', paid: true }
  ];

  /* Six months of income vs spending, for the dashboard chart. */
  var MONTHLY_HISTORY = [
    { month: 'Jun', income: 5400, spent: 4410 },
    { month: 'Jul', income: 5400, spent: 4680 },
    { month: 'Aug', income: 5400, spent: 5120 },
    { month: 'Sep', income: 5650, spent: 4490 },
    { month: 'Oct', income: 5400, spent: 4355 },
    { month: 'Nov', income: 5400, spent: 3912 }
  ];

  function freshState() {
    return {
      income: 5400,
      monthLabel: 'November 2026',
      planned: Object.assign({}, SAMPLE_PLANNED),
      expenses: SAMPLE_EXPENSES.map(function (e) { return Object.assign({}, e); }),
      goals: SAMPLE_GOALS.map(function (g) { return Object.assign({}, g); }),
      bills: SAMPLE_BILLS.map(function (b) { return Object.assign({}, b); })
    };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.expenses) || !parsed.planned) return freshState();
      return parsed;
    } catch (err) {
      return freshState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* Storage full or unavailable (private mode): the site still works
         for this visit, it just will not remember the changes. */
    }
  }

  function resetState() {
    try { global.localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
    return freshState();
  }

  function money(n) {
    var v = Number(n) || 0;
    return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function money0(n) {
    var v = Number(n) || 0;
    return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function spentByCategory(state) {
    var totals = {};
    CATEGORIES.forEach(function (c) { totals[c] = 0; });
    state.expenses.forEach(function (e) {
      if (totals[e.category] === undefined) totals[e.category] = 0;
      totals[e.category] += Number(e.amount) || 0;
    });
    return totals;
  }

  function totalSpent(state) {
    return state.expenses.reduce(function (sum, e) { return sum + (Number(e.amount) || 0); }, 0);
  }

  function totalPlanned(state) {
    return Object.keys(state.planned).reduce(function (sum, k) { return sum + (Number(state.planned[k]) || 0); }, 0);
  }

  function nextId(prefix, items) {
    var n = items.length + 1;
    var id = prefix + String(n).padStart(2, '0') + '-' + Date.now().toString(36);
    return id;
  }

  global.HearthLedger = {
    CATEGORIES: CATEGORIES,
    CATEGORY_COLORS: CATEGORY_COLORS,
    MONTHLY_HISTORY: MONTHLY_HISTORY,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    money: money,
    money0: money0,
    spentByCategory: spentByCategory,
    totalSpent: totalSpent,
    totalPlanned: totalPlanned,
    nextId: nextId
  };
})(window);
