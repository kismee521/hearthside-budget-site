const money0 = (value) => '$' + Math.round(value).toLocaleString('en-US');

export function donut(segments) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const gap = segments.length > 1 ? 2.5 : 0;
  let offset = 0;
  const arcs = segments.map((segment) => {
    const fraction = segment.value / total;
    const length = Math.max(0, fraction * circumference - gap);
    const arc = `<circle cx="90" cy="90" r="${radius}" fill="none" stroke="${segment.color}" stroke-width="19" stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 90 90)"><title>${segment.name}: ${money0(segment.value)}</title></circle>`;
    offset += fraction * circumference;
    return arc;
  }).join('');
  return `<svg class="donut" viewBox="0 0 180 180" role="img" aria-label="Spending by category, ${money0(total)} total">
    <circle cx="90" cy="90" r="${radius}" fill="none" stroke="#eff1e9" stroke-width="19"/>${arcs}
    <text x="90" y="82" text-anchor="middle" font-size="9" fill="#849084" font-family="system-ui, sans-serif">Total spent</text>
    <text x="90" y="103" text-anchor="middle" font-size="23" font-weight="650" letter-spacing="-.8" fill="#233b34" font-family="system-ui, sans-serif">${money0(total)}</text>
    <text x="90" y="119" text-anchor="middle" font-size="8" fill="#98a194" font-family="system-ui, sans-serif">this month</text>
  </svg>`;
}

export function weekBars(weeks) {
  const max = Math.max(...weeks.map((week) => week.value), 1);
  return `<div class="weekbars" role="img" aria-label="Weekly spending bar chart">${weeks.map((week, index) => `
    <div class="weekbar">
      <span class="wv money">${money0(week.value)}</span>
      <div class="bar-track"><div class="col${index === weeks.length - 1 ? ' now' : ''}" style="height:${Math.max(3, (week.value / max) * 100)}%"><span class="sr-only">${week.label}: ${money0(week.value)}</span></div></div>
      <span class="wl">${week.label}</span>
    </div>`).join('')}</div>`;
}
