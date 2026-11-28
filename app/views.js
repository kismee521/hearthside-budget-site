// Hearthside views: one render function per section. Each returns an HTML
// string built from the store's figures, so what a screenshot shows is
// exactly what the code computes — no placeholder ever reaches the page.

import { CATEGORIES } from './data.js';
import { monthTransactions, totals, spentByCategory, weeklySpending } from './store.js';
import { donut, ring, weekBars } from './charts.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const fmt = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt0 = (v) => '$' + Math.round(v).toLocaleString('en-US');
export const catName = (id) => (CATEGORIES.find((c) => c.id === id)?.name ?? 'Income');
export const catColor = (id) => (CATEGORIES.find((c) => c.id === id)?.color ?? '#2e7d5b');
const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function monthLabel(key) {
  return key === '2026-10' ? 'October 2026' : 'November 2026';
}

function barClass(spent, budget) {
  if (budget <= 0) return spent > 0 ? 'over' : '';
  const r = spent / budget;
  return r > 1 ? 'over' : r > 0.85 ? 'warn' : '';
}
function statusPill(spent, budget) {
  if (budget <= 0) return '<span class="pill">no budget set</span>';
  const left = budget - spent;
  if (left < 0) return `<span class="pill over">${fmt0(-left)} over</span>`;
  if (spent / budget > 0.85) return `<span class="pill warn">${fmt0(left)} left</span>`;
  return `<span class="pill">${fmt0(left)} left</span>`;
}

/* ---------------- Overview ---------------- */

export function overviewView(state) {
  const month = state.month;
  const t = totals(month);
  const byCat = spentByCategory(month);
  const segments = CATEGORIES
    .map((c) => ({ name: c.name, color: c.color, value: byCat[c.id] || 0 }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topFive = segments.slice(0, 5);
  const restTotal = segments.slice(5).reduce((s, x) => s + x.value, 0);
  const rate = t.income > 0 ? Math.max(0, Math.round((t.left / t.income) * 100)) : 0;
  const recent = monthTransactions(month).slice(0, 5);
  const unpaid = state.bills.filter((b) => !b.paid).slice(0, 3);
  const tightest = CATEGORIES
    .map((c) => ({ c, spent: byCat[c.id] || 0, budget: state.budgets[month][c.id] || 0 }))
    .filter((x) => x.budget > 0)
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget)
    .slice(0, 4);

  return `
  <div class="page-head">
    <h1>Morning, Carters.</h1>
    <p>Here is the household at a glance for ${esc(monthLabel(month))}: what has come in, what has gone out, and what is still free to give a job to.</p>
  </div>

  <section class="hero" aria-label="Month summary">
    <div>
      <span class="hero-label">Left after expenses</span>
      <div class="hero-value money">${fmt0(t.left)}</div>
      <p class="hero-note">Room to breathe. Hold the line for the rest of the month and this turns into savings on the 1st.</p>
      <div class="hero-stats">
        <div><span class="hs-label">↓ Money in</span><div class="hs-value money">${fmt0(t.income)}</div></div>
        <div><span class="hs-label">↑ Money out</span><div class="hs-value money">${fmt0(t.spent)}</div></div>
        <div><span class="hs-label">▦ Month's budget</span><div class="hs-value money">${fmt0(t.budgetTotal)} <small>planned</small></div></div>
      </div>
    </div>
    <div class="hero-side">
      ${ring(rate)}
      <span class="hs-title">Savings rate</span>
      <span class="hs-cap">${rate >= 20 ? '↑ Past the 20% goal' : 'Goal is 20% — nearly there'}</span>
    </div>
  </section>

  <div class="grid grid-two">
    <div class="card">
      <h2>Where it went</h2>
      <p class="sub">Spending by category, ${esc(monthLabel(month))}. <a href="#/budget">Open the budget</a></p>
      <div class="donut-wrap">${donut(segments)}
        <ul class="donut-legend">
          ${topFive.map((s) => `<li><span class="cat-dot" style="background:${s.color}"></span>${esc(s.name)}<span class="amt money">${fmt0(s.value)}</span></li>`).join('')}
          ${restTotal > 0 ? `<li class="other"><span class="cat-dot" style="background:#c9c2a8"></span>Everything else<span class="amt money">${fmt0(restTotal)}</span></li>` : ''}
        </ul>
      </div>
    </div>
    <div class="card">
      <h2>Week by week</h2>
      <p class="sub">The spending pace — the amber bar is this week, still open.</p>
      ${weekBars(weeklySpending(month))}
      <h2 style="margin-top:18px">Watch list</h2>
      <p class="sub">The envelopes closest to their line.</p>
      ${tightest.map((x) => `
        <div class="cat-row">
          <span class="cat-dot" style="background:${x.c.color}"></span>
          <span class="cat-name">${esc(x.c.name)}</span>
          <span class="cat-fig money">${fmt0(x.spent)} of ${fmt0(x.budget)}</span>
          <span class="bar"><span class="${barClass(x.spent, x.budget)}" style="width:${Math.min(100, (x.spent / x.budget) * 100)}%"></span></span>
        </div>`).join('')}
    </div>
  </div>

  <div class="grid grid-two">
    <div class="card">
      <h2>Recent transactions</h2>
      <p class="sub">The latest five across all accounts. <a href="#/transactions">See all</a></p>
      <table><tbody>
      ${recent.map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${esc(x.desc)}</td><td class="num money ${x.type === 'income' ? 'pos' : ''}">${x.type === 'income' ? '+' : '−'}${fmt(x.amount)}</td></tr>`).join('')}
      </tbody></table>
    </div>
    <div class="card">
      <h2>Coming up</h2>
      <p class="sub">Bills due before the next paycheck. <a href="#/plan">All bills &amp; goals</a></p>
      ${unpaid.map((b) => `
        <div class="bill-row"><div class="bill-top">
          <span class="nm">${esc(b.name)}</span>
          <span class="due"><span class="money">${fmt0(b.amount)}</span><br><span class="muted">due ${esc(b.due)}</span></span>
        </div><p class="sub" style="margin:2px 0 0">${esc(b.note)}</p></div>`).join('') || '<p class="sub">Everything is paid. Enjoy the quiet.</p>'}
    </div>
  </div>`;
}

/* ---------------- Budget ---------------- */

export function budgetView(state) {
  const month = state.month;
  const byCat = spentByCategory(month);
  const t = totals(month);
  return `
  <div class="page-head">
    <h1>The ${esc(monthLabel(month))} budget</h1>
    <p>Nine envelopes, set on the 1st and adjusted only at the Sunday review. Type a new amount in any envelope and everything — overview, watch list, what's left — updates at once.</p>
  </div>
  <div class="card">
    <table>
      <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th style="width:26%">Progress</th><th class="num">Status</th></tr></thead>
      <tbody>
      ${CATEGORIES.map((c) => {
        const budget = state.budgets[month][c.id] || 0;
        const spent = byCat[c.id] || 0;
        return `<tr>
          <td><span class="cat-dot" style="background:${c.color};margin-right:8px"></span><strong>${esc(c.name)}</strong></td>
          <td class="num"><input class="budget-input money" type="number" min="0" step="10" value="${budget}" data-budget="${c.id}" aria-label="Budget for ${esc(c.name)}"></td>
          <td class="num money">${fmt(spent)}</td>
          <td><span class="bar"><span class="${barClass(spent, budget)}" style="width:${budget > 0 ? Math.min(100, (spent / budget) * 100) : 0}%"></span></span></td>
          <td class="num">${statusPill(spent, budget)}</td>
        </tr>`;
      }).join('')}
      <tr><td><strong>Total</strong></td><td class="num money"><strong>${fmt(t.budgetTotal)}</strong></td><td class="num money"><strong>${fmt(t.spent)}</strong></td><td></td><td class="num">${statusPill(t.spent, t.budgetTotal)}</td></tr>
      </tbody>
    </table>
    <p class="sub" style="margin-top:12px">Income this month is <strong class="money">${fmt(t.income)}</strong>, so a budget of <strong class="money">${fmt(t.budgetTotal)}</strong> plans to keep <strong class="money">${fmt(Math.max(0, t.income - t.budgetTotal))}</strong> for savings before a single dollar is spent.</p>
  </div>`;
}

/* ---------------- Transactions ---------------- */

export function txnTableHtml(state, filters) {
  let rows = monthTransactions(state.month);
  if (filters.cat !== 'all') rows = rows.filter((t) => t.category === filters.cat);
  if (filters.q) rows = rows.filter((t) => t.desc.toLowerCase().includes(filters.q.toLowerCase()));
  const spent = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  if (rows.length === 0) return '<p class="sub" style="padding:10px 2px">No transactions match. Try a different category or search.</p>';
  return `<table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>
    ${rows.map((x) => `<tr>
      <td style="white-space:nowrap">${fmtDate(x.date)}</td>
      <td>${esc(x.desc)}</td>
      <td><span class="pill" style="background:${x.type === 'income' ? 'var(--green-tint)' : 'var(--amber-tint)'};color:${x.type === 'income' ? 'var(--green-deep)' : 'var(--amber-deep)'}">${esc(catName(x.category))}</span></td>
      <td class="num money ${x.type === 'income' ? 'pos' : ''}">${x.type === 'income' ? '+' : '−'}${fmt(x.amount)}</td>
      <td class="num"><button class="icon-btn del-btn" data-del="${x.id}" title="Delete this transaction" aria-label="Delete ${esc(x.desc)}">✕</button></td>
    </tr>`).join('')}
    </tbody>
    <tfoot><tr><td colspan="3"><strong>${rows.length} shown</strong> <span class="muted">· in ${fmt(income)} · out ${fmt(spent)}</span></td><td class="num money"><strong>${fmt(income - spent)}</strong></td><td></td></tr></tfoot>
  </table>`;
}

export function transactionsView(state, filters) {
  const month = state.month;
  const today = month + '-28';
  return `
  <div class="page-head">
    <h1>Transactions — ${esc(monthLabel(month))}</h1>
    <p>Every dollar in and out, newest first. Add the coffee you almost forgot, delete the duplicate the bank invented, and the whole site keeps up.</p>
  </div>
  <div class="card" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    <p class="sub">It lands in the list below and in every total on the site.</p>
    <form id="txnForm" class="txn-form">
      <div class="field"><label for="fDate">Date</label><input id="fDate" name="date" type="date" value="${today}" min="${month}-01" max="${month}-30" required></div>
      <div class="field"><label for="fDesc">Description</label><input id="fDesc" name="desc" type="text" placeholder="e.g. Corner bakery" required maxlength="60"></div>
      <div class="field"><label for="fCat">Category</label><select id="fCat" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}<option value="income">Income</option></select></div>
      <div class="field"><label for="fType">Type</label><select id="fType" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div class="field"><label for="fAmt">Amount ($)</label><input id="fAmt" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <button class="btn btn-primary" type="submit">Add</button>
    </form>
    <p class="form-note" id="formNote" role="status"></p>
  </div>
  <div class="card">
    <div class="filters">
      <div class="field"><label for="filterCat">Category</label><select id="filterCat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filters.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="income" ${filters.cat === 'income' ? 'selected' : ''}>Income</option></select></div>
      <div class="field" style="flex:1;min-width:200px"><label for="filterText">Search descriptions</label><input id="filterText" type="search" placeholder="Try “market” or “paycheck”" value="${esc(filters.q)}"></div>
    </div>
    <div id="txnTableWrap">${txnTableHtml(state, filters)}</div>
  </div>`;
}

/* ---------------- Bills & Goals ---------------- */

export function planView(state) {
  const unpaidTotal = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  return `
  <div class="page-head">
    <h1>Bills &amp; goals</h1>
    <p>What is already spoken for, and what we are saving toward. Tick a bill off when it clears; feed a goal when the month allows.</p>
  </div>
  <div class="grid grid-two">
    <div class="card">
      <h2>Upcoming bills</h2>
      <p class="sub"><strong class="money">${fmt0(unpaidTotal)}</strong> still to go out before the next cycle.</p>
      ${state.bills.map((b) => `
        <div class="bill-row">
          <div class="bill-top">
            <span class="nm">${esc(b.name)}</span>
            ${b.paid ? '<span class="paid-tag">Paid</span>' : ''}
            <span class="due"><span class="money">${fmt0(b.amount)}</span><br><span class="muted">due ${esc(b.due)}</span></span>
          </div>
          <p class="sub" style="margin:3px 0 6px">${esc(b.note)}</p>
          <label class="check"><input type="checkbox" class="bill-check" data-bill="${b.id}" ${b.paid ? 'checked' : ''}> Mark as paid</label>
        </div>`).join('')}
    </div>
    <div class="card">
      <h2>Savings goals</h2>
      <p class="sub">Fed from whatever is left at month's end — and from the button below, any time.</p>
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div class="goal-row">
          <div class="goal-top">
            <span class="nm">${esc(g.name)}</span>
            <span class="due"><span class="money">${fmt0(g.saved)}</span> <span class="muted">of ${fmt0(g.target)}</span></span>
          </div>
          <p class="sub" style="margin:3px 0 7px">${esc(g.note)}</p>
          <span class="bar"><span style="width:${pct}%"></span></span>
          <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
            <span class="muted" style="font-size:13px">${pct}% there · ${fmt0(g.target - g.saved)} to go</span>
            <button class="btn btn-small" data-goal-add="${g.id}" style="margin-left:auto">+ Add $50</button>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}
