import { CATEGORIES } from './data.js';
import { monthTransactions, totals, spentByCategory, weeklySpending } from './store.js';
import { donut, weekBars } from './charts.js';

export const esc = (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
export const fmt = (value) => '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt0 = (value) => '$' + Math.round(value).toLocaleString('en-US');
export const catName = (id) => (CATEGORIES.find((category) => category.id === id)?.name ?? 'Income');
const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const icon = (name, className = '') => `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

function barClass(spent, budget) {
  if (budget <= 0) return spent > 0 ? 'over' : '';
  const ratio = spent / budget;
  return ratio > 1 ? 'over' : ratio > 0.85 ? 'warn' : '';
}

function statusPill(spent, budget) {
  if (budget <= 0) return '<span class="pill">No budget set</span>';
  const left = budget - spent;
  if (left < 0) return `<span class="pill over">${fmt0(-left)} over</span>`;
  if (spent / budget > 0.85) return `<span class="pill warn">${fmt0(left)} left</span>`;
  return `<span class="pill">${icon('check')} ${fmt0(left)} left</span>`;
}

function shortDescription(description) {
  return esc(description.split(' — ')[0]);
}

export function overviewView(state) {
  const month = state.month;
  const t = totals(month);
  const byCat = spentByCategory(month);
  const segments = CATEGORIES.map((category) => ({ name: category.name, color: category.color, value: byCat[category.id] || 0 })).filter((segment) => segment.value > 0).sort((a, b) => b.value - a.value);
  const rate = t.income > 0 ? Math.max(0, Math.round((t.left / t.income) * 100)) : 0;
  const recent = monthTransactions(month).slice(0, 5);
  const unpaid = state.bills.filter((bill) => !bill.paid).slice(0, 4);
  const otherSpending = segments.slice(5).reduce((sum, segment) => sum + segment.value, 0);
  const ringLength = Math.min(100, rate) * 1.88496;

  return `
  <div class="page-head">
    <div><h1>Good morning, Carters.</h1><p>Here’s <strong>${esc(monthLabel(month))}</strong> at a glance. A calm month starts here.</p></div>
    <span class="page-badge">${icon('spark')} A mindful month</span>
  </div>
  <section class="overview-hero" aria-label="Monthly summary">
    <div class="hero-glow"></div>
    <div class="hero-top">
      <div class="hero-copy"><p class="eyebrow">AVAILABLE AFTER EXPENSES</p><div class="hero-balance money">${fmt0(t.left)}</div><p>A little breathing room for your family. <strong>${rate >= 20 ? 'You’re doing great.' : 'One small step at a time.'}</strong></p></div>
      <div class="hero-aside">
        <div class="rate-ring"><svg viewBox="0 0 74 74" aria-hidden="true"><circle class="ring-track" cx="37" cy="37" r="30"/><circle class="ring-value" cx="37" cy="37" r="30" stroke-dasharray="${ringLength} 188.496"/></svg><strong class="money">${rate}%</strong></div>
        <div class="rate-copy"><strong>Savings rate</strong><span>${icon(rate >= 20 ? 'arrow-up' : 'target')}${rate >= 20 ? 'Above your 20% goal' : 'Your goal is 20%'}</span></div>
      </div>
    </div>
    <div class="hero-stats">
      <div class="hero-stat"><span class="label">${icon('arrow-down')} Money in</span><div class="value money">${fmt0(t.income)}</div></div>
      <div class="hero-stat"><span class="label">${icon('arrow-up')} Money out</span><div class="value money">${fmt0(t.spent)}</div></div>
      <div class="hero-stat"><span class="label">${icon('wallet')} Monthly budget</span><div class="value money">${fmt0(t.budgetTotal)}<small>planned</small></div></div>
    </div>
  </section>
  <div class="grid grid-two">
    <div class="card">
      <div class="card-head"><div><h2>Where your money goes</h2><p class="sub">A closer look at this month’s spending.</p></div><a class="card-link" href="#/budget">View budget ${icon('chevron')}</a></div>
      <div class="donut-wrap">${donut(segments)}
        <ul class="donut-legend">${segments.slice(0, 5).map((segment) => `<li><span class="cat-dot" style="background:${segment.color}"></span><span>${esc(segment.name)}</span><span class="amt money">${fmt0(segment.value)}</span></li>`).join('')}<li class="legend-total"><span></span><span>${segments.length > 5 ? `${segments.length - 5} other categories` : 'All categories'}</span><span class="amt money">${fmt0(otherSpending)}</span></li></ul>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h2>Your spending rhythm</h2><p class="sub">A week-by-week look at money out.</p></div><span class="card-tag">This month</span></div>
      ${weekBars(weeklySpending(month))}
      <div class="chart-foot"><span><span class="trend-dot"></span>Week 4 is still in progress</span><a class="card-link" href="#/transactions">Details ${icon('chevron')}</a></div>
    </div>
  </div>
  <div class="grid grid-two">
    <div class="card">
      <div class="card-head"><div><h2>Recent activity</h2><p class="sub">The little moments that make up your month.</p></div><a class="card-link" href="#/transactions">See all ${icon('chevron')}</a></div>
      <div class="activity-list">${recent.map((transaction) => `<div class="activity"><span class="activity-icon">${icon(transaction.type === 'income' ? 'arrow-down' : 'receipt')}</span><div class="activity-main"><strong>${shortDescription(transaction.desc)}</strong><small>${fmtDate(transaction.date)} · ${esc(catName(transaction.category))}</small></div><span class="activity-amount money ${transaction.type === 'income' ? 'pos' : ''}">${transaction.type === 'income' ? '+' : '−'}${fmt(transaction.amount)}</span></div>`).join('')}</div>
    </div>
    <div class="card">
      <div class="card-head"><div><h2>On the horizon</h2><p class="sub">Upcoming bills, so there are no surprises.</p></div><a class="card-link" href="#/plan">View all ${icon('chevron')}</a></div>
      ${unpaid.map((bill) => { const [monthName, day] = bill.due.split(' '); return `<div class="bill-mini"><span class="date-tile"><small>${esc(monthName)}</small><strong>${esc(day)}</strong></span><div class="activity-main"><strong>${esc(bill.name)}</strong><small>${esc(bill.note)}</small></div><div><span class="activity-amount money">${fmt0(bill.amount)}</span><small class="due-label">Upcoming</small></div></div>`; }).join('') || '<div class="empty-state"><span class="summary-icon">' + icon('check') + '</span><strong>All caught up</strong><p>Everything is paid. Enjoy the quiet.</p></div>'}
    </div>
  </div>`;
}

export function monthLabel(key) {
  return key === '2026-10' ? 'October 2026' : 'November 2026';
}

export function budgetView(state) {
  const month = state.month;
  const byCat = spentByCategory(month);
  const t = totals(month);
  const onTrack = CATEGORIES.filter((category) => (byCat[category.id] || 0) <= (state.budgets[month][category.id] || 0)).length;
  const used = t.budgetTotal > 0 ? Math.round((t.spent / t.budgetTotal) * 100) : 0;
  return `
  <div class="page-head"><div><h1>A plan for every dollar.</h1><p>Your ${esc(monthLabel(month))} envelopes. Adjust an amount and see your plan fall into place.</p></div><span class="page-badge">${icon('check')} ${onTrack} of ${CATEGORIES.length} on track</span></div>
  <div class="summary-strip">
    <div class="summary-item"><span class="summary-icon">${icon('wallet')}</span><div><div class="label">Total budgeted</div><div class="value money">${fmt0(t.budgetTotal)}</div><small>Across ${CATEGORIES.length} categories</small></div></div>
    <div class="summary-item"><span class="summary-icon">${icon('chart')}</span><div><div class="label">Spent so far</div><div class="value money">${fmt0(t.spent)}</div><small>${used}% of your monthly plan</small></div></div>
    <div class="summary-item"><span class="summary-icon">${icon('spark')}</span><div><div class="label">Room in your plan</div><div class="value money">${fmt0(t.budgetTotal - t.spent)}</div><small>Left across all envelopes</small></div></div>
  </div>
  <div class="card table-card">
    <div class="card-head"><div><h2>Monthly envelopes</h2><p class="sub">A flexible plan, not a set of restrictions.</p></div><span class="card-tag">Tap an amount to edit</span></div>
    <div class="table-wrap"><table class="budget-table">
      <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th style="width:24%">Progress</th><th class="num">Status</th></tr></thead>
      <tbody>${CATEGORIES.map((category) => {
        const budget = state.budgets[month][category.id] || 0;
        const spent = byCat[category.id] || 0;
        return `<tr><td><span class="category-cell"><span class="cat-dot" style="background:${category.color}"></span><strong>${esc(category.name)}</strong></span></td><td class="num"><input class="budget-input money" type="number" min="0" step="10" value="${budget}" data-budget="${category.id}" aria-label="Budget for ${esc(category.name)}"></td><td class="num money muted">${fmt(spent)}</td><td><span class="bar" role="progressbar" aria-label="${esc(category.name)} budget used" aria-valuenow="${budget > 0 ? Math.round((spent / budget) * 100) : 0}" aria-valuemin="0" aria-valuemax="100"><span class="${barClass(spent, budget)}" style="width:${budget > 0 ? Math.min(100, (spent / budget) * 100) : 0}%"></span></span></td><td class="num">${statusPill(spent, budget)}</td></tr>`;
      }).join('')}</tbody>
      <tfoot><tr><td><strong>Total</strong></td><td class="num money"><strong>${fmt(t.budgetTotal)}</strong></td><td class="num money"><strong>${fmt(t.spent)}</strong></td><td></td><td class="num">${statusPill(t.spent, t.budgetTotal)}</td></tr></tfoot>
    </table></div>
    <p class="sub table-note">${icon('spark')} Your plan leaves <strong class="money">${fmt(Math.max(0, t.income - t.budgetTotal))}</strong> for savings before a single dollar is spent.</p>
  </div>`;
}

export function txnTableHtml(state, filters) {
  let rows = monthTransactions(state.month);
  if (filters.cat !== 'all') rows = rows.filter((transaction) => transaction.category === filters.cat);
  if (filters.q) rows = rows.filter((transaction) => transaction.desc.toLowerCase().includes(filters.q.toLowerCase()));
  const spent = rows.filter((transaction) => transaction.type === 'expense').reduce((sum, transaction) => sum + transaction.amount, 0);
  const income = rows.filter((transaction) => transaction.type === 'income').reduce((sum, transaction) => sum + transaction.amount, 0);
  if (rows.length === 0) return `<div class="empty-state"><span class="summary-icon">${icon('search')}</span><strong>No transactions found</strong><p>Try another search or a different category.</p></div>`;
  return `<div class="table-wrap"><table class="txn-table">
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th><span class="sr-only">Actions</span></th></tr></thead>
    <tbody>${rows.map((transaction) => `<tr><td class="txn-date">${fmtDate(transaction.date)}</td><td class="txn-desc">${esc(transaction.desc)}</td><td><span class="pill">${esc(catName(transaction.category))}</span></td><td class="num money ${transaction.type === 'income' ? 'pos' : ''}">${transaction.type === 'income' ? '+' : '−'}${fmt(transaction.amount)}</td><td class="num"><button class="icon-btn del-btn" data-del="${transaction.id}" title="Delete this transaction" aria-label="Delete ${esc(transaction.desc)}">${icon('trash')}</button></td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="3"><strong>${rows.length} transactions</strong> <span class="muted">· in ${fmt(income)} · out ${fmt(spent)}</span></td><td class="num money"><strong>${fmt(income - spent)}</strong></td><td></td></tr></tfoot>
  </table></div>`;
}

export function transactionsView(state, filters) {
  const month = state.month;
  const today = month + '-28';
  const rows = monthTransactions(month);
  return `
  <div class="page-head"><div><h1>Every dollar, accounted for.</h1><p>Your ${esc(monthLabel(month))} activity, all in one place. Simple, searchable, and up to date.</p></div><span class="page-badge">${icon('receipt')} ${rows.length} transactions</span></div>
  <div class="card form-card">
    <div class="card-head"><div><h2>Add a transaction</h2><p class="sub">A quick note today makes for a clearer picture tomorrow.</p></div><span class="card-tag">Saved automatically</span></div>
    <form id="txnForm" class="txn-form">
      <div class="field"><label for="fDate">Date</label><input id="fDate" name="date" type="date" value="${today}" min="${month}-01" max="${month}-30" required></div>
      <div class="field"><label for="fDesc">Description</label><input id="fDesc" name="desc" type="text" placeholder="e.g. Corner bakery" required maxlength="60"></div>
      <div class="field"><label for="fCat">Category</label><select id="fCat" name="category">${CATEGORIES.map((category) => `<option value="${category.id}">${esc(category.name)}</option>`).join('')}<option value="income">Income</option></select></div>
      <div class="field"><label for="fType">Type</label><select id="fType" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div class="field"><label for="fAmt">Amount ($)</label><input id="fAmt" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <button class="btn btn-primary" type="submit">${icon('plus')} Add</button>
    </form>
    <p class="form-note" id="formNote" role="status"></p>
  </div>
  <div class="card transaction-card">
    <div class="card-head"><div><h2>Transaction history</h2><p class="sub">Newest first. Your family’s story, one entry at a time.</p></div></div>
    <div class="filters"><div class="field"><label for="filterCat">Category</label><select id="filterCat"><option value="all">All categories</option>${CATEGORIES.map((category) => `<option value="${category.id}" ${filters.cat === category.id ? 'selected' : ''}>${esc(category.name)}</option>`).join('')}<option value="income" ${filters.cat === 'income' ? 'selected' : ''}>Income</option></select></div><div class="field search-field"><label for="filterText">Search</label>${icon('search')}<input id="filterText" type="search" placeholder="Find a transaction" value="${esc(filters.q)}"></div></div>
    <div id="txnTableWrap">${txnTableHtml(state, filters)}</div>
  </div>`;
}

export function planView(state) {
  const unpaidTotal = state.bills.filter((bill) => !bill.paid).reduce((sum, bill) => sum + bill.amount, 0);
  const goalTotal = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  return `
  <div class="page-head"><div><h1>Take care of today. Dream of tomorrow.</h1><p>Keep the essentials on track and make room for what your family is looking forward to.</p></div><span class="page-badge">${icon('spark')} ${fmt0(goalTotal)} saved for dreams</span></div>
  <div class="grid grid-two plan-grid">
    <div class="card">
      <div class="card-head"><div><h2>Upcoming bills</h2><p class="sub">A clear view of what’s next.</p></div><span class="plan-summary money">${fmt0(unpaidTotal)} to go</span></div>
      ${state.bills.map((bill) => `<div class="bill-row"><div class="bill-top"><span class="nm">${esc(bill.name)}</span>${bill.paid ? '<span class="paid-tag">Paid</span>' : ''}<span class="due money">${fmt0(bill.amount)}<br><small class="muted">Due ${esc(bill.due)}</small></span></div><div class="bill-detail"><p>${esc(bill.note)}</p><label class="check"><input type="checkbox" class="bill-check" data-bill="${bill.id}" ${bill.paid ? 'checked' : ''}>${bill.paid ? 'Paid' : 'Mark as paid'}</label></div></div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><div><h2>Our savings goals</h2><p class="sub">Little by little, a little becomes a lot.</p></div><span class="summary-icon">${icon('target')}</span></div>
      ${state.goals.map((goal) => {
        const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
        return `<div class="goal-row"><div class="goal-top"><span class="nm">${esc(goal.name)}</span><span class="due money"><strong>${fmt0(goal.saved)}</strong> <span>of ${fmt0(goal.target)}</span></span></div><p>${esc(goal.note)}</p><span class="bar" role="progressbar" aria-label="${esc(goal.name)} progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></span><div class="goal-foot"><span><strong>${pct}% there</strong> · ${fmt0(goal.target - goal.saved)} to go</span><button class="btn btn-small" data-goal-add="${goal.id}">${icon('plus')} Add $50</button></div></div>`;
      }).join('')}
    </div>
  </div>`;
}
