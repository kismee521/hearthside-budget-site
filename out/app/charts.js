// Tiny hand-rolled charts, drawn as SVG and HTML so the site needs no library and
// its first load stays small. Both functions return markup strings.

const money0 = (v) => '$' + Math.round(v).toLocaleString('en-US');

// A donut of spending by category. Segments are stroke arcs on one circle.
export function donut(segments, size = 190) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = 74, c = 2 * Math.PI * r, gap = 2.5;
  let offset = 0;
  const arcs = segments.map((seg) => {
    const frac = seg.value / total;
    const len = Math.max(0, frac * c - gap);
    const el = `<circle cx="95" cy="95" r="${r}" fill="none" stroke="${seg.color}" stroke-width="26"
      stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"
      transform="rotate(-90 95 95)"><title>${seg.name}: ${money0(seg.value)}</title></circle>`;
    offset += frac * c;
    return el;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 190 190" role="img" aria-label="Spending by category">
    <circle cx="95" cy="95" r="${r}" fill="none" stroke="#eee5d3" stroke-width="26"/>${arcs}
    <text x="95" y="90" text-anchor="middle" font-size="13" fill="#5c6a61">Total spent</text>
    <text x="95" y="114" text-anchor="middle" font-size="24" font-weight="700" fill="#25312a" font-family="Georgia, serif">${money0(total)}</text>
  </svg>`;
}

// Vertical bars for weekly spending; the last week is highlighted as the current one.
export function weekBars(weeks) {
  const max = Math.max(...weeks.map((w) => w.value), 1);
  return `<div class="weekbars">${weeks.map((w, i) => `
    <div class="weekbar">
      <span class="wv money">${money0(w.value)}</span>
      <div class="col${i === weeks.length - 1 ? ' now' : ''}" style="height:${Math.max(3, (w.value / max) * 100)}%"></div>
      <span class="wl">${w.label}</span>
    </div>`).join('')}</div>`;
}
