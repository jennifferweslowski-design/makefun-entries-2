/* Hearth & Ledger — page views.
   Each view renders one section of the site into #view from the shared
   state. All buttons and forms do real work against that state. */

(function (global) {
  'use strict';

  var HL = global.HearthLedger;
  var Charts = global.HearthCharts;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtDate(iso) {
    var parts = String(iso).split('-');
    if (parts.length !== 3) return esc(iso);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }

  function head(title, lede) {
    return '<div class="page-head"><h1>' + esc(title) + '</h1>' +
      (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</div>';
  }

  function categoryOptions(selected) {
    return HL.CATEGORIES.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === selected ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
  }

  /* ---------------- Dashboard ---------------- */

  function renderDashboard(state, root) {
    var spent = HL.totalSpent(state);
    var planned = HL.totalPlanned(state);
    var left = state.income - spent;
    var saved = (HL.spentByCategory(state).Savings || 0);
    var saveRate = Math.round((saved / state.income) * 100);

    var html = head('November budget at a glance',
      'The Alvarez household — two adults, one child — on a take-home pay of ' +
      HL.money0(state.income) + ' a month. Everything below is live: add an expense and these numbers move.');

    html += '<div class="grid grid-4">' +
      '<section class="card stat"><div class="label">Take-home pay</div><div class="value">' + HL.money(state.income) + '</div><div class="sub">' + esc(state.monthLabel) + '</div></section>' +
      '<section class="card stat"><div class="label">Spent so far</div><div class="value">' + HL.money(spent) + '</div><div class="sub">of ' + HL.money(planned) + ' planned</div></section>' +
      '<section class="card stat"><div class="label">Left to spend</div><div class="value ' + (left < 0 ? 'warn' : 'good') + '">' + HL.money(left) + '</div><div class="sub">' + (left < 0 ? 'Over budget this month' : 'Still in the plan') + '</div></section>' +
      '<section class="card stat"><div class="label">Saved this month</div><div class="value good">' + HL.money(saved) + '</div><div class="sub">' + saveRate + '% of take-home pay</div></section>' +
      '</div>';

    html += '<div class="grid grid-2" style="margin-top:18px">' +
      '<section class="card"><h2>Income vs spending <span class="hint">last 6 months</span></h2><div id="incomeChart"></div>' +
      '<p class="hint">August ran over — a car repair and the school-year shop landed in the same month. September recovered.</p></section>' +
      '<section class="card"><h2>Spending by category</h2><div class="chart-wrap"><div id="donutChart"></div><ul class="chart-legend" id="donutLegend"></ul></div></section>' +
      '</div>';

    html += '<div class="grid grid-2" style="margin-top:18px">' +
      '<section class="card"><h2>Recent expenses <a class="card-link" href="#/expenses">See all &rarr;</a></h2>' +
      '<div class="table-scroll"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
      state.expenses.slice(0, 6).map(function (e) {
        return '<tr><td>' + fmtDate(e.date) + '</td><td>' + esc(e.desc) + '</td><td>' + esc(e.category) + '</td><td class="num">' + HL.money(e.amount) + '</td></tr>';
      }).join('') +
      '</tbody></table></div></section>' +
      '<section class="card"><h2>Bills due this month</h2><div id="billList"></div>' +
      '<p class="hint">Tick a bill when it is paid — it stays ticked when you come back.</p></section>' +
      '</div>';

    root.innerHTML = html;

    var chartBox = root.querySelector('#incomeChart');
    chartBox.appendChild(Charts.incomeBars(HL.MONTHLY_HISTORY, 460, 260));

    var byCat = HL.spentByCategory(state);
    var slices = HL.CATEGORIES
      .filter(function (c) { return byCat[c] > 0 && c !== 'Savings'; })
      .map(function (c) { return { label: c, value: byCat[c], color: HL.CATEGORY_COLORS[c] }; })
      .sort(function (a, b) { return b.value - a.value; });
    root.querySelector('#donutChart').appendChild(Charts.donut(slices, 210));
    root.querySelector('#donutLegend').innerHTML = slices.map(function (s) {
      return '<li><span class="swatch" style="background:' + s.color + '"></span>' + esc(s.label) +
        '<span class="amt">' + HL.money(s.value) + '</span></li>';
    }).join('');

    var billBox = root.querySelector('#billList');
    state.bills.forEach(function (bill) {
      var row = document.createElement('label');
      row.style.display = 'flex';
      row.style.gap = '10px';
      row.style.alignItems = 'center';
      row.style.padding = '8px 0';
      row.style.borderBottom = '1px solid var(--line)';
      row.style.cursor = 'pointer';
      var box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = !!bill.paid;
      box.style.width = '18px';
      box.style.height = '18px';
      box.addEventListener('change', function () {
        bill.paid = box.checked;
        HL.saveState(state);
        nameEl.style.textDecoration = bill.paid ? 'line-through' : 'none';
        nameEl.style.color = bill.paid ? 'var(--muted)' : '';
      });
      var nameEl = document.createElement('span');
      nameEl.textContent = bill.name + ' — due ' + bill.due;
      if (bill.paid) { nameEl.style.textDecoration = 'line-through'; nameEl.style.color = 'var(--muted)'; }
      var amt = document.createElement('span');
      amt.style.marginLeft = 'auto';
      amt.style.fontWeight = '700';
      amt.textContent = HL.money(bill.amount);
      row.appendChild(box);
      row.appendChild(nameEl);
      row.appendChild(amt);
      billBox.appendChild(row);
    });
  }

  /* ---------------- Budget ---------------- */

  function renderBudget(state, root) {
    var byCat = HL.spentByCategory(state);
    var spent = HL.totalSpent(state);
    var planned = HL.totalPlanned(state);

    var html = head('Monthly budget by category',
      'Planned amounts are editable — change a number and the totals update straight away. ' +
      'Spent comes from the expense tracker, so the two always agree.');

    html += '<div class="grid grid-2">' +
      '<section class="card"><h2>Where the money is planned</h2><div class="chart-wrap"><div id="budgetDonut"></div><ul class="chart-legend" id="budgetLegend"></ul></div></section>' +
      '<section class="card"><h2>Budget health</h2>' +
      '<p>Planned for the month: <strong>' + HL.money(planned) + '</strong><br>' +
      'Spent so far: <strong>' + HL.money(spent) + '</strong><br>' +
      'Unspent in the plan: <strong class="' + (planned - spent >= 0 ? 'good-text' : 'over-text') + '">' + HL.money(planned - spent) + '</strong></p>' +
      '<p>The biggest planned category is housing at ' + HL.money(state.planned.Housing) +
      ' — about ' + Math.round((state.planned.Housing / state.income) * 100) +
      '% of take-home pay. A common guideline is to keep housing under 30%; this household is at ' +
      Math.round((state.planned.Housing / state.income) * 100) + '%.</p>' +
      '<p><a href="#/calculator">Check the 50/30/20 split for this household &rarr;</a></p></section>' +
      '</div>';

    html += '<section class="card" style="margin-top:18px"><h2>Category detail</h2><div class="table-scroll"><table>' +
      '<thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th><th>Used</th><th>Status</th></tr></thead><tbody>';

    HL.CATEGORIES.forEach(function (c) {
      var p = Number(state.planned[c]) || 0;
      var s = byCat[c] || 0;
      var pct = p > 0 ? Math.round((s / p) * 100) : 0;
      var status = pct > 100 ? '<span class="over-text">Over by ' + HL.money(s - p) + '</span>'
        : pct >= 90 ? '<span style="color:var(--amber);font-weight:700">Nearly used</span>'
        : '<span class="good-text">On track</span>';
      html += '<tr><td><span class="swatch" style="background:' + HL.CATEGORY_COLORS[c] + '"></span> ' + esc(c) + '</td>' +
        '<td class="num"><input type="number" min="0" step="1" value="' + p + '" data-plan="' + esc(c) + '" aria-label="Planned amount for ' + esc(c) + '" style="width:92px;text-align:right;padding:4px 8px"></td>' +
        '<td class="num">' + HL.money(s) + '</td>' +
        '<td class="num">' + HL.money(p - s) + '</td>' +
        '<td><div class="bar"><span class="' + (pct > 100 ? 'over' : pct >= 90 ? 'amber' : '') + '" style="width:' + Math.min(100, pct) + '%"></span></div><div class="bar-label"><span>' + pct + '% used</span></div></td>' +
        '<td>' + status + '</td></tr>';
    });

    html += '</tbody></table></div><p class="hint">Edit any planned amount above — it is saved in your browser and the dashboard updates with it.</p></section>';

    root.innerHTML = html;

    var slices = HL.CATEGORIES
      .map(function (c) { return { label: c, value: Number(state.planned[c]) || 0, color: HL.CATEGORY_COLORS[c] }; })
      .filter(function (d) { return d.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    root.querySelector('#budgetDonut').appendChild(Charts.donut(slices, 210, 'planned for November'));
    root.querySelector('#budgetLegend').innerHTML = slices.map(function (s) {
      return '<li><span class="swatch" style="background:' + s.color + '"></span>' + esc(s.label) +
        '<span class="amt">' + HL.money(s.value) + '</span></li>';
    }).join('');

    root.querySelectorAll('input[data-plan]').forEach(function (input) {
      input.addEventListener('change', function () {
        var v = Math.max(0, Math.round(Number(input.value) || 0));
        state.planned[input.getAttribute('data-plan')] = v;
        HL.saveState(state);
        renderBudget(state, root);
      });
    });
  }

  /* ---------------- Expenses ---------------- */

  function renderExpenses(state, root, editId) {
    var html = head('Expense tracker',
      'Every household purchase in one place. Add an expense below and it counts toward its category everywhere on the site.');

    html += '<section class="card"><h2>Add an expense</h2>' +
      '<form class="inline" id="addExpense">' +
      '<div class="field grow"><label for="fDesc">What was it?</label><input id="fDesc" required maxlength="120" placeholder="e.g. Weekly grocery shop"></div>' +
      '<div class="field"><label for="fAmount">Amount ($)</label><input id="fAmount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
      '<div class="field"><label for="fCat">Category</label><select id="fCat">' + categoryOptions('Groceries') + '</select></div>' +
      '<div class="field"><label for="fDate">Date</label><input id="fDate" type="date" value="2026-11-28" required></div>' +
      '<button class="btn-primary" type="submit">Add expense</button>' +
      '</form></section>';

    html += '<section class="card" style="margin-top:18px"><h2>All expenses <span class="hint" id="expenseCount"></span></h2>' +
      '<form class="inline" id="filterForm" style="margin-bottom:12px">' +
      '<div class="field"><label for="fFilterCat">Category</label><select id="fFilterCat"><option value="">All categories</option>' + categoryOptions('') + '</select></div>' +
      '<div class="field grow"><label for="fSearch">Search</label><input id="fSearch" type="search" placeholder="Search descriptions…"></div>' +
      '</form>' +
      '<div class="table-scroll"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>' +
      '<tbody id="expenseRows"></tbody></table></div>' +
      '<p class="hint" id="expenseTotal"></p></section>';

    root.innerHTML = html;

    var rowsBox = root.querySelector('#expenseRows');
    var countEl = root.querySelector('#expenseCount');
    var totalEl = root.querySelector('#expenseTotal');
    var filterCat = root.querySelector('#fFilterCat');
    var search = root.querySelector('#fSearch');

    function drawRows() {
      var q = search.value.trim().toLowerCase();
      var cat = filterCat.value;
      var list = state.expenses
        .filter(function (e) {
          return (!cat || e.category === cat) && (!q || e.desc.toLowerCase().indexOf(q) !== -1);
        })
        .sort(function (a, b) { return b.date.localeCompare(a.date); });
      var total = list.reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0);
      countEl.textContent = '(' + list.length + ' shown of ' + state.expenses.length + ')';
      totalEl.textContent = 'Shown total: ' + HL.money(total) + ' · Month total: ' + HL.money(HL.totalSpent(state));
      rowsBox.innerHTML = '';
      if (list.length === 0) {
        var empty = document.createElement('tr');
        var cell = document.createElement('td');
        cell.colSpan = 5;
        cell.textContent = 'No expenses match — try a different filter, or add one above.';
        empty.appendChild(cell);
        rowsBox.appendChild(empty);
        return;
      }
      list.forEach(function (e) {
        var tr = document.createElement('tr');
        if (editId === e.id) {
          tr.innerHTML =
            '<td><input type="date" value="' + esc(e.date) + '" data-edit="date" style="width:140px"></td>' +
            '<td><input type="text" value="' + esc(e.desc) + '" data-edit="desc" maxlength="120"></td>' +
            '<td><select data-edit="category">' + categoryOptions(e.category) + '</select></td>' +
            '<td class="num"><input type="number" min="0.01" step="0.01" value="' + e.amount + '" data-edit="amount" style="width:100px;text-align:right"></td>' +
            '<td><div class="row-actions"><button class="btn-primary btn-small" data-save="' + e.id + '">Save</button>' +
            '<button class="btn-ghost btn-small" data-cancel>Cancel</button></div></td>';
          tr.querySelector('[data-save]').addEventListener('click', function () {
            var date = tr.querySelector('[data-edit="date"]').value;
            var desc = tr.querySelector('[data-edit="desc"]').value.trim();
            var amount = parseFloat(tr.querySelector('[data-edit="amount"]').value);
            var category = tr.querySelector('[data-edit="category"]').value;
            if (!date || !desc || !(amount > 0)) { alert('Please fill in a date, a description and an amount over $0.'); return; }
            e.date = date; e.desc = desc; e.amount = amount; e.category = category;
            HL.saveState(state);
            renderExpenses(state, root, null);
          });
          tr.querySelector('[data-cancel]').addEventListener('click', function () {
            renderExpenses(state, root, null);
          });
        } else {
          tr.innerHTML =
            '<td>' + fmtDate(e.date) + '</td><td>' + esc(e.desc) + '</td><td>' + esc(e.category) + '</td>' +
            '<td class="num">' + HL.money(e.amount) + '</td>' +
            '<td><div class="row-actions"><button class="btn-ghost btn-small" data-editbtn="' + e.id + '">Edit</button>' +
            '<button class="btn-danger" data-del="' + e.id + '">Delete</button></div></td>';
          tr.querySelector('[data-editbtn]').addEventListener('click', function () {
            renderExpenses(state, root, e.id);
          });
          tr.querySelector('[data-del]').addEventListener('click', function () {
            if (!confirm('Delete "' + e.desc + '" (' + HL.money(e.amount) + ')?')) return;
            state.expenses = state.expenses.filter(function (x) { return x.id !== e.id; });
            HL.saveState(state);
            renderExpenses(state, root, null);
          });
        }
        rowsBox.appendChild(tr);
      });
    }

    filterCat.addEventListener('change', drawRows);
    search.addEventListener('input', drawRows);
    root.querySelector('#addExpense').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var desc = root.querySelector('#fDesc').value.trim();
      var amount = parseFloat(root.querySelector('#fAmount').value);
      var category = root.querySelector('#fCat').value;
      var date = root.querySelector('#fDate').value;
      if (!desc || !(amount > 0) || !date) { alert('Please fill in a description, an amount over $0 and a date.'); return; }
      state.expenses.push({ id: HL.nextId('e', state.expenses), date: date, desc: desc, amount: amount, category: category });
      HL.saveState(state);
      renderExpenses(state, root, null);
    });
    drawRows();
  }

  /* ---------------- 50/30/20 Calculator ---------------- */

  function renderCalculator(state, root) {
    var byCat = HL.spentByCategory(state);
    var needsCats = ['Housing', 'Groceries', 'Transport', 'Utilities', 'Health'];
    var wantsCats = ['Dining out', 'Entertainment', 'Clothing', 'Personal', 'Subscriptions', 'Other'];
    var needsActual = needsCats.reduce(function (s, c) { return s + (byCat[c] || 0); }, 0);
    var wantsActual = wantsCats.reduce(function (s, c) { return s + (byCat[c] || 0); }, 0);
    var savingsActual = byCat.Savings || 0;

    var html = head('The 50/30/20 calculator',
      'A simple rule for splitting take-home pay: 50% for needs, 30% for wants, 20% for savings and debt payoff. ' +
      'Type your own pay and see the split — then compare it with what this household actually spent.');

    html += '<section class="card"><h2>Your numbers</h2>' +
      '<form class="inline" id="calcForm">' +
      '<div class="field"><label for="cIncome">Monthly take-home pay ($)</label><input id="cIncome" type="number" min="0" step="10" value="' + state.income + '"></div>' +
      '<div class="field"><label for="cNeeds">Needs — actual spent ($)</label><input id="cNeeds" type="number" min="0" step="1" value="' + Math.round(needsActual) + '"></div>' +
      '<div class="field"><label for="cWants">Wants — actual spent ($)</label><input id="cWants" type="number" min="0" step="1" value="' + Math.round(wantsActual) + '"></div>' +
      '<div class="field"><label for="cSave">Savings — actual ($)</label><input id="cSave" type="number" min="0" step="1" value="' + Math.round(savingsActual) + '"></div>' +
      '<button class="btn-primary" type="submit">Calculate</button>' +
      '<button class="btn-ghost" type="button" id="useActual">Use this household\u2019s figures</button>' +
      '</form>' +
      '<div id="calcResult" style="margin-top:18px"></div></section>';

    html += '<section class="card" style="margin-top:18px"><h2>How the rule works</h2>' +
      '<div class="grid grid-3">' +
      '<div><h3>50% — Needs</h3><p>Rent or mortgage, groceries, transport, utilities, insurance and basic healthcare. If needs pass 50%, look at the biggest one first — usually housing.</p></div>' +
      '<div><h3>30% — Wants</h3><p>Eating out, streaming, holidays, new clothes beyond replacements, hobbies. Wants are the easiest dial to turn when money is tight.</p></div>' +
      '<div><h3>20% — Savings</h3><p>Emergency fund first, then extra debt payments, then investing. Pay it on payday, before the month spends it for you.</p></div>' +
      '</div></section>';

    root.innerHTML = html;

    function verdict(actual, target) {
      var diff = actual - target;
      if (diff <= 0) return '<span class="good-text">Under target by ' + HL.money(-diff) + ' — nice.</span>';
      return '<span class="over-text">Over target by ' + HL.money(diff) + '.</span>';
    }

    function calculate() {
      var income = Math.max(0, Number(root.querySelector('#cIncome').value) || 0);
      var needs = Math.max(0, Number(root.querySelector('#cNeeds').value) || 0);
      var wants = Math.max(0, Number(root.querySelector('#cWants').value) || 0);
      var save = Math.max(0, Number(root.querySelector('#cSave').value) || 0);
      var tNeeds = income * 0.5, tWants = income * 0.3, tSave = income * 0.2;
      var box = root.querySelector('#calcResult');
      box.innerHTML = '';
      var grid = document.createElement('div');
      grid.className = 'grid grid-3';
      [
        { label: 'Needs', plan: tNeeds, actual: needs, pct: 50, color: '#0f766e', note: verdict(needs, tNeeds) },
        { label: 'Wants', plan: tWants, actual: wants, pct: 30, color: '#d97706', note: verdict(wants, tWants) },
        { label: 'Savings', plan: tSave, actual: save, pct: 20, color: '#15803d', note: verdict(save, tSave) }
      ].forEach(function (r) {
        var card = document.createElement('div');
        card.innerHTML = '<div class="label" style="color:var(--muted);font-size:0.85rem;text-transform:uppercase;letter-spacing:0.05em">' +
          r.label + ' · ' + r.pct + '%</div>' +
          '<div style="font-size:1.7rem;font-weight:800">' + HL.money0(r.plan) + '</div>' +
          '<div style="color:var(--muted);font-size:0.9rem">Target from ' + HL.money0(income) + ' pay</div>' +
          '<div style="margin-top:8px">You spend ' + HL.money0(r.actual) + ' — ' + r.note + '</div>';
        grid.appendChild(card);
      });
      box.appendChild(grid);
      var bars = Charts.compareBars([
        { label: 'Needs', plan: tNeeds, actual: needs, color: '#0f766e' },
        { label: 'Wants', plan: tWants, actual: wants, color: '#d97706' },
        { label: 'Savings', plan: tSave, actual: save, color: '#15803d' }
      ], 600);
      bars.style.marginTop = '18px';
      box.appendChild(bars);
      var total = needs + wants + save;
      var note = document.createElement('p');
      note.className = 'notice' + (total <= income ? ' good' : '');
      note.style.marginTop = '16px';
      note.textContent = total <= income
        ? 'Your three buckets add up to ' + HL.money(total) + ' against ' + HL.money(income) + ' of pay — ' + HL.money(income - total) + ' unassigned. Give every dollar a job: move the spare into savings.'
        : 'Your three buckets add up to ' + HL.money(total) + ' — ' + HL.money(total - income) + ' more than your pay. Trim wants first: it is the bucket with the least pain per dollar.';
      box.appendChild(note);
    }

    root.querySelector('#calcForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      calculate();
    });
    root.querySelector('#useActual').addEventListener('click', function () {
      root.querySelector('#cIncome').value = state.income;
      root.querySelector('#cNeeds').value = Math.round(needsActual);
      root.querySelector('#cWants').value = Math.round(wantsActual);
      root.querySelector('#cSave').value = Math.round(savingsActual);
      calculate();
    });
    ['#cIncome', '#cNeeds', '#cWants', '#cSave'].forEach(function (sel) {
      root.querySelector(sel).addEventListener('input', calculate);
    });
    calculate();
  }

  /* ---------------- Savings goals ---------------- */

  function renderGoals(state, root) {
    var html = head('Savings goals',
      'What the household is saving toward, and how far along each goal is. Add money to a goal or start a new one — progress is saved in your browser.');

    html += '<section class="card"><h2>Start a new goal</h2>' +
      '<form class="inline" id="addGoal">' +
      '<div class="field grow"><label for="gName">Goal name</label><input id="gName" required maxlength="80" placeholder="e.g. New washing machine"></div>' +
      '<div class="field"><label for="gTarget">Target ($)</label><input id="gTarget" type="number" min="1" step="1" required placeholder="1000"></div>' +
      '<div class="field"><label for="gSaved">Already saved ($)</label><input id="gSaved" type="number" min="0" step="1" value="0"></div>' +
      '<button class="btn-primary" type="submit">Add goal</button>' +
      '</form></section>';

    html += '<div class="grid grid-2" id="goalGrid" style="margin-top:18px"></div>';

    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    html += '<section class="card" style="margin-top:18px"><h2>All goals together</h2>' +
      '<p><strong>' + HL.money(totalSaved) + '</strong> saved toward <strong>' + HL.money(totalTarget) + '</strong> of goals — ' +
      Math.round((totalSaved / Math.max(1, totalTarget)) * 100) + '% of the way there.</p>' +
      '<div class="bar" style="height:14px"><span style="width:' + Math.min(100, Math.round((totalSaved / Math.max(1, totalTarget)) * 100)) + '%"></span></div>' +
      '<p class="hint" style="margin-top:10px">Tip: an automatic transfer on payday beats willpower. Even $50 a month reaches a $600 goal in a year.</p></section>';

    root.innerHTML = html;

    var grid = root.querySelector('#goalGrid');
    state.goals.forEach(function (goal) {
      var pct = goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0;
      var card = document.createElement('section');
      card.className = 'card';
      card.innerHTML =
        '<div class="goal-head"><h3>' + esc(goal.name) + '</h3>' +
        '<button class="btn-danger" data-delgoal="' + goal.id + '">Remove</button></div>' +
        '<p class="goal-amounts"><strong>' + HL.money(goal.saved) + '</strong> of ' + HL.money(goal.target) +
        ' &middot; ' + pct + '% there &middot; ' + HL.money(Math.max(0, goal.target - goal.saved)) + ' to go</p>' +
        '<div class="bar"><span style="width:' + Math.min(100, pct) + '%"></span></div>' +
        '<div class="bar-label"><span>' + pct + '% funded</span><span>' + (pct >= 100 ? 'Goal reached!' : 'Keep going') + '</span></div>' +
        '<p class="hint">' + esc(goal.note || '') + '</p>';
      var actions = document.createElement('div');
      actions.className = 'goal-actions';
      var amount = document.createElement('input');
      amount.type = 'number';
      amount.min = '1';
      amount.step = '1';
      amount.value = '50';
      amount.setAttribute('aria-label', 'Amount to add to ' + goal.name);
      var addBtn = document.createElement('button');
      addBtn.className = 'btn-primary btn-small';
      addBtn.textContent = 'Add money';
      addBtn.addEventListener('click', function () {
        var v = Number(amount.value);
        if (!(v > 0)) { alert('Enter an amount over $0.'); return; }
        goal.saved = Math.round((goal.saved + v) * 100) / 100;
        HL.saveState(state);
        renderGoals(state, root);
      });
      actions.appendChild(amount);
      actions.appendChild(addBtn);
      card.appendChild(actions);
      card.querySelector('[data-delgoal]').addEventListener('click', function () {
        if (!confirm('Remove the goal "' + goal.name + '"?')) return;
        state.goals = state.goals.filter(function (g) { return g.id !== goal.id; });
        HL.saveState(state);
        renderGoals(state, root);
      });
      grid.appendChild(card);
    });

    root.querySelector('#addGoal').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = root.querySelector('#gName').value.trim();
      var target = parseFloat(root.querySelector('#gTarget').value);
      var saved = parseFloat(root.querySelector('#gSaved').value) || 0;
      if (!name || !(target > 0) || saved < 0) { alert('Please give the goal a name and a target over $0.'); return; }
      state.goals.push({ id: HL.nextId('g', state.goals), name: name, target: target, saved: saved, note: '' });
      HL.saveState(state);
      renderGoals(state, root);
    });
  }

  /* ---------------- Guide ---------------- */

  function renderGuide(state, root) {
    var html = head('A household budget that actually sticks',
      'Six habits that matter more than any spreadsheet, plus answers to the questions every household asks first.');

    html += '<div class="tip-list">' +
      '<section class="card"><h3>1. Pay yourself first</h3><p>Move savings out on payday, before the month starts spending. A transfer you never see is a transfer you never miss. Start with $50 if $800 feels impossible.</p></section>' +
      '<section class="card"><h3>2. Give every dollar a job</h3><p>A budget is not a diet — it is a plan. Assign the whole paycheque to categories before the month begins, savings included, so nothing drifts into impulse buys.</p></section>' +
      '<section class="card"><h3>3. Track for two weeks, not forever</h3><p>Most households find their leaks in the first fortnight: subscriptions nobody watches, takeaway on tired evenings, the third coffee. Track briefly, fix the leaks, then check in weekly.</p></section>' +
      '<section class="card"><h3>4. Budget for the irregular stuff</h3><p>Car insurance, school trips, birthdays and Christmas arrive every year and surprise everyone anyway. Divide the yearly cost by 12 and set it aside monthly.</p></section>' +
      '<section class="card"><h3>5. One weekly money date</h3><p>Fifteen minutes, same time each week, both partners if there are two: check what went out, what is left, and what next week holds. Small, regular and boring beats dramatic and rare.</p></section>' +
      '<section class="card"><h3>6. Leave room to be human</h3><p>A budget with no fun money fails in week two. Keep a small "personal" line for each adult — no questions asked — and the rest of the plan survives.</p></section>' +
      '</div>';

    html += '<section class="card" style="margin-top:18px"><h2>Questions households ask first</h2><dl class="faq">' +
      '<dt>How much should we save each month?</dt><dd>Aim for 20% of take-home pay once debts are under control, but any regular amount counts. The Alvarez household saves $800 of $5,400 — about 15% — while building the emergency fund first.</dd>' +
      '<dt>What if our income changes month to month?</dt><dd>Budget from your lowest recent month, not your best. In good months the extra goes straight to savings; in lean months the plan still holds.</dd>' +
      '<dt>Should we use cash envelopes or an app?</dt><dd>Whatever you will actually keep doing. Envelopes work well for groceries and fun money; a tracker like this one works better for spotting patterns over months.</dd>' +
      '<dt>We overspent a category — now what?</dt><dd>Move money between categories, openly, and carry on. An overspend you adjust for is a plan working; an overspend you hide is a plan failing.</dd>' +
      '<dt>Where does the 50/30/20 rule come from?</dt><dd>It is a rule of thumb popularised by Elizabeth Warren\u2019s book "All Your Worth": 50% needs, 30% wants, 20% savings. Treat it as a compass, not a law — high-rent cities bend the needs share upward.</dd>' +
      '</dl></section>';

    root.innerHTML = html;
  }

  global.HearthViews = {
    dashboard: renderDashboard,
    budget: renderBudget,
    expenses: renderExpenses,
    calculator: renderCalculator,
    goals: renderGoals,
    guide: renderGuide
  };
})(window);
