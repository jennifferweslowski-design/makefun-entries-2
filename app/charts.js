// Small SVG chart builders. No library, no network: every chart is drawn
// from the numbers passed in, as inline SVG inside the page.

function svgOpen(width, height, label) {
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' +
    label + '" xmlns="http://www.w3.org/2000/svg">';
}

function niceMax(values) {
  const top = Math.max.apply(null, values);
  if (top <= 0) return 1;
  const step = Math.pow(10, Math.floor(Math.log10(top)));
  return Math.ceil(top / step) * step;
}

// A line chart with labelled points. points: [{year, value}], unit: suffix.
export function lineChart(points, unit, colour) {
  const w = 640, h = 280, padL = 52, padR = 16, padT = 18, padB = 34;
  const values = points.map((p) => p.value);
  const max = niceMax(values);
  const min = Math.min.apply(null, values.concat([0]));
  const span = max - min || 1;
  const x = (i) => padL + (i * (w - padL - padR)) / (points.length - 1);
  const y = (v) => padT + ((max - v) / span) * (h - padT - padB);
  let out = svgOpen(w, h, 'Line chart, ' + points[0].year + ' to ' +
    points[points.length - 1].year);
  const grid = [0, 0.25, 0.5, 0.75, 1];
  for (const f of grid) {
    const gv = min + f * span;
    const gy = y(gv);
    out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) +
      '" y2="' + gy.toFixed(1) + '" stroke="#dfe5ee" stroke-width="1"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) +
      '" text-anchor="end" font-size="11" fill="#5b6b82">' +
      gv.toFixed(1) + unit + '</text>';
  }
  let path = '';
  points.forEach((p, i) => {
    path += (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(p.value).toFixed(1) + ' ';
  });
  out += '<path d="' + path + '" fill="none" stroke="' + colour +
    '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  points.forEach((p, i) => {
    out += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(p.value).toFixed(1) +
      '" r="4" fill="' + colour + '"><title>' + p.year + ': ' + p.value + unit +
      '</title></circle>';
    if (i % 2 === 0 || i === points.length - 1) {
      out += '<text x="' + x(i).toFixed(1) + '" y="' + (h - 12) +
        '" text-anchor="middle" font-size="11" fill="#5b6b82">' + p.year + '</text>';
    }
  });
  out += '</svg>';
  return out;
}

// A vertical bar chart. bars: [{label, value}], unit: suffix.
export function barChart(bars, unit, colour) {
  const w = 640, h = 280, padL = 52, padR = 16, padT = 18, padB = 34;
  const values = bars.map((b) => b.value);
  const max = niceMax(values);
  const slot = (w - padL - padR) / bars.length;
  const bw = Math.min(46, slot * 0.62);
  const y = (v) => padT + ((max - v) / max) * (h - padT - padB);
  let out = svgOpen(w, h, 'Bar chart of ' + bars.length + ' values');
  const grid = [0, 0.25, 0.5, 0.75, 1];
  for (const f of grid) {
    const gv = f * max;
    const gy = y(gv);
    out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) +
      '" y2="' + gy.toFixed(1) + '" stroke="#dfe5ee" stroke-width="1"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) +
      '" text-anchor="end" font-size="11" fill="#5b6b82">' +
      gv.toFixed(1) + unit + '</text>';
  }
  bars.forEach((b, i) => {
    const bx = padL + i * slot + (slot - bw) / 2;
    const by = y(b.value);
    out += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' +
      bw.toFixed(1) + '" height="' + (h - padB - by).toFixed(1) +
      '" rx="3" fill="' + colour + '"><title>' + b.label + ': ' + b.value + unit +
      '</title></rect>';
    out += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by - 6).toFixed(1) +
      '" text-anchor="middle" font-size="11" fill="#1f2d43" font-weight="600">' +
      b.value + unit + '</text>';
    out += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (h - 12) +
      '" text-anchor="middle" font-size="11" fill="#5b6b82">' + b.label + '</text>';
  });
  out += '</svg>';
  return out;
}

// A horizontal share bar: one row per item, label on the left, percent bar.
export function shareBars(items, colour) {
  const w = 640, rowH = 44, padT = 8;
  const h = padT + items.length * rowH + 8;
  let out = svgOpen(w, h, 'Share bars');
  items.forEach((item, i) => {
    const cy = padT + i * rowH + 18;
    const barW = (item.share / 100) * 380;
    out += '<text x="0" y="' + (cy + 4) + '" font-size="13" fill="#1f2d43">' +
      item.label + '</text>';
    out += '<rect x="150" y="' + (cy - 10) + '" width="' + barW.toFixed(1) +
      '" height="20" rx="4" fill="' + colour + '"><title>' + item.label + ': ' +
      item.share + '%</title></rect>';
    out += '<text x="' + (156 + barW).toFixed(1) + '" y="' + (cy + 4) +
      '" font-size="13" font-weight="600" fill="#1f2d43">' + item.share + '%</text>';
  });
  out += '</svg>';
  return out;
}
