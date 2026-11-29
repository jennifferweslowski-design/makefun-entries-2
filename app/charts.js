/* Hearth & Ledger — chart helpers.
   Builds small inline SVG charts (donut + grouped bars) with no library,
   so the site needs no network and no dependency. */

(function (global) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function textEl(x, y, content, attrs) {
    var t = el('text', Object.assign({ x: x, y: y }, attrs || {}));
    t.textContent = content;
    return t;
  }

  /* Donut chart: slices is [{label, value, color}]. `subtitle` labels the
     centre figure (e.g. "spent in November" or "planned for November").
     Returns an SVG element plus a legend list the caller places beside it. */
  function donut(slices, size, subtitle) {
    var total = slices.reduce(function (s, d) { return s + Math.max(0, d.value); }, 0);
    var svg = el('svg', {
      width: size, height: size,
      viewBox: '0 0 ' + size + ' ' + size,
      role: 'img',
      'aria-label': 'Spending by category chart'
    });
    var cx = size / 2, cy = size / 2;
    var radius = size / 2 - 14;
    var thickness = 34;
    var circumference = 2 * Math.PI * radius;
    var offset = 0;

    slices.forEach(function (d) {
      if (d.value <= 0 || total <= 0) return;
      var frac = d.value / total;
      var seg = el('circle', {
        cx: cx, cy: cy, r: radius,
        fill: 'none', 'stroke-width': thickness, stroke: d.color,
        'stroke-dasharray': (frac * circumference - 2) + ' ' + circumference,
        'stroke-dashoffset': -offset * circumference,
        transform: 'rotate(-90 ' + cx + ' ' + cy + ')'
      });
      svg.appendChild(seg);
      offset += frac;
    });

    var center = textEl(cx, cy - 4, global.HearthLedger.money0(total), {
      'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#1f2937'
    });
    var centerSub = textEl(cx, cy + 18, subtitle || 'spent in November', {
      'text-anchor': 'middle', 'font-size': 11, fill: '#6b7280'
    });
    svg.appendChild(center);
    svg.appendChild(centerSub);
    return svg;
  }

  /* Grouped bar chart: rows is [{month, income, spent}].
     Draws two bars per month with a small legend. */
  function incomeBars(rows, width, height) {
    var max = 0;
    rows.forEach(function (r) { max = Math.max(max, r.income, r.spent); });
    max = Math.ceil(max / 1000) * 1000;
    var padL = 52, padB = 26, padT = 14;
    var chartW = width - padL - 8;
    var chartH = height - padT - padB;
    var svg = el('svg', {
      width: width, height: height,
      viewBox: '0 0 ' + width + ' ' + height,
      role: 'img',
      'aria-label': 'Income versus spending by month'
    });

    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = padT + chartH * (1 - f);
      svg.appendChild(el('line', { x1: padL, y1: y, x2: width - 8, y2: y, stroke: '#e5e0d8', 'stroke-width': 1 }));
      svg.appendChild(textEl(padL - 6, y + 4, '$' + Math.round(max * f / 1000) + 'k', {
        'text-anchor': 'end', 'font-size': 11, fill: '#6b7280'
      }));
    });

    var slot = chartW / rows.length;
    var barW = Math.min(26, slot / 3);
    rows.forEach(function (r, i) {
      var x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
      var hA = (r.income / max) * chartH;
      var hB = (r.spent / max) * chartH;
      svg.appendChild(el('rect', {
        x: x0, y: padT + chartH - hA, width: barW, height: hA,
        rx: 3, fill: '#0f766e'
      }));
      svg.appendChild(el('rect', {
        x: x0 + barW + 6, y: padT + chartH - hB, width: barW, height: hB,
        rx: 3, fill: '#d97706'
      }));
      svg.appendChild(textEl(x0 + barW, padT + chartH + 18, r.month, {
        'text-anchor': 'middle', 'font-size': 12, fill: '#374151'
      }));
    });

    var legend = document.createElement('div');
    legend.className = 'chart-legend';
    legend.innerHTML =
      '<li><span class="swatch" style="background:#0f766e"></span>Income</li>' +
      '<li><span class="swatch" style="background:#d97706"></span>Spent</li>';
    var holder = document.createElement('div');
    holder.appendChild(svg);
    holder.appendChild(legend);
    return holder;
  }

  /* Horizontal comparison bars for the 50/30/20 calculator: rows is
     [{label, plan, actual, color}]. */
  function compareBars(rows, width) {
    var max = 0;
    rows.forEach(function (r) { max = Math.max(max, r.plan, r.actual); });
    var wrap = document.createElement('div');
    rows.forEach(function (r) {
      var row = document.createElement('div');
      row.style.marginBottom = '14px';
      var head = document.createElement('div');
      head.style.display = 'flex';
      head.style.justifyContent = 'space-between';
      head.style.fontSize = '0.9rem';
      head.innerHTML = '<strong></strong><span></span>';
      head.firstChild.textContent = r.label;
      head.lastChild.textContent =
        'Target ' + global.HearthLedger.money0(r.plan) +
        ' · Actual ' + global.HearthLedger.money0(r.actual);
      var bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = '14px';
      var fill = document.createElement('span');
      fill.style.width = Math.min(100, (r.actual / max) * 100) + '%';
      fill.style.background = r.color;
      bar.appendChild(fill);
      var mark = document.createElement('div');
      mark.style.position = 'relative';
      mark.style.height = '0';
      var tick = document.createElement('div');
      tick.style.position = 'absolute';
      tick.style.left = Math.min(100, (r.plan / max) * 100) + '%';
      tick.style.top = '-16px';
      tick.style.width = '2px';
      tick.style.height = '18px';
      tick.style.background = '#1f2937';
      tick.title = 'Target';
      mark.appendChild(tick);
      row.appendChild(head);
      row.appendChild(bar);
      row.appendChild(mark);
      wrap.appendChild(row);
    });
    return wrap;
  }

  global.HearthCharts = {
    donut: donut,
    incomeBars: incomeBars,
    compareBars: compareBars
  };
})(window);
