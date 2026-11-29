/* Hearth & Ledger — application shell.
   Hash router, navigation state and the reset-to-sample control.
   Views live in views.js; data and persistence live in data.js. */

(function (global) {
  'use strict';

  var HL = global.HearthLedger;
  var Views = global.HearthViews;

  var ROUTES = ['dashboard', 'budget', 'expenses', 'calculator', 'goals', 'guide'];

  var ROUTE_TITLES = {
    dashboard: 'Dashboard',
    budget: 'Budget by Category',
    expenses: 'Expense Tracker',
    calculator: '50/30/20 Calculator',
    goals: 'Savings Goals',
    guide: 'Budgeting Guide'
  };

  var state = HL.loadState();
  var viewRoot = document.getElementById('view');
  var nav = document.getElementById('mainNav');
  var navToggle = document.getElementById('navToggle');

  function routeFromHash() {
    var hash = global.location.hash || '#/dashboard';
    var name = hash.replace(/^#\/?/, '').split('/')[0];
    if (ROUTES.indexOf(name) === -1) return 'dashboard';
    return name;
  }

  function render() {
    var route = routeFromHash();
    var view = Views[route] || Views.dashboard;
    view(state, viewRoot);
    nav.querySelectorAll('a').forEach(function (link) {
      var active = link.getAttribute('data-route') === route;
      if (active) link.classList.add('active');
      else link.classList.remove('active');
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    nav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    global.scrollTo(0, 0);
    document.title = 'Hearth & Ledger — ' + (ROUTE_TITLES[route] || 'Dashboard');
  }

  navToggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', function (ev) {
    if (ev.target.tagName === 'A') nav.classList.remove('open');
  });

  global.addEventListener('hashchange', render);

  document.getElementById('resetSample').addEventListener('click', function () {
    if (!confirm('Reset everything back to the sample Alvarez household? Your added expenses and goals will be removed.')) return;
    state = HL.resetState();
    render();
  });

  render();
})(window);
