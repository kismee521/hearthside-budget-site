// Hearthside charts: hand-drawn SVG and HTML, no library, so the first load
// stays small and nothing is fetched. Every function returns a markup string
// that views.js drops into the page.

const money0 = (v) => '$' + Math.round(v).toLocaleString('en-US');

// Donut of spending by category: one circle, one stroke arc per segment,
// a small gap between neighbours so each slice reads on its own.
export function donut(segments, size = 172) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = 76;
  const c = 2 * Math.PI * r;
  const gap = 3;
  let walked = 0;
  const arcs = segments.map((seg) => {
    const frac = seg.value / total;
    const len = Math.max(0, frac * c - gap);
    const el = `<circle cx="98" cy="98" r="${r}" fill="none" stroke="${seg.color}" stroke-width="21"
      stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" stroke-dashoffset="${(-walked).toFixed(1)}"
      transform="rotate(-90 98 98)"><title>${seg.name}: ${money0(seg.value)}</title></circle>`;
    walked += frac * c;
    return el;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 196 196" role="img" aria-label="Spending by category donut chart">
    <circle cx="98" cy="98" r="${r}" fill="none" stroke="#efe8d2" stroke-width="21"/>${arcs}
    <text x="98" y="92" text-anchor="middle" font-size="12.5" fill="#71806f">Total spent</text>
    <text x="98" y="118" text-anchor="middle" font-size="25" font-weight="700" fill="#223129" font-family="Georgia, serif">${money0(total)}</text>
    <text x="98" y="136" text-anchor="middle" font-size="11" fill="#71806f">this month</text>
  </svg>`;
}

// A ring that shows one percentage — the savings rate in the overview hero.
// The arc is drawn in a light sage on a translucent track, over deep green.
export function ring(pct, size = 104) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const shown = Math.max(0, Math.min(100, pct));
  const len = (shown / 100) * c;
  return `<svg width="${size}" height="${size}" viewBox="0 0 104 104" role="img" aria-label="Savings rate ${shown} percent">
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="rgba(242,239,227,.25)" stroke-width="9"/>
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="#a8cc8e" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" transform="rotate(-90 52 52)"/>
    <text x="52" y="60" text-anchor="middle" font-size="21" font-weight="700" fill="#f2efe3" font-family="Georgia, serif">${shown}%</text>
  </svg>`;
}

// Vertical bars for weekly spending. The final week is the current one and
// is painted amber; the rest run sage to green. Heights are percentages of
// the tallest week, with the amount printed above each column.
export function weekBars(weeks) {
  const max = Math.max(...weeks.map((w) => w.value), 1);
  return `<div class="weekbars">${weeks.map((w, i) => `
    <div class="weekbar">
      <span class="wv money">${money0(w.value)}</span>
      <div class="col${i === weeks.length - 1 ? ' now' : ''}" style="height:${Math.max(4, (w.value / max) * 100)}%" title="${w.label}: ${money0(w.value)}"></div>
      <span class="wl">${w.label}</span>
    </div>`).join('')}</div>`;
}
