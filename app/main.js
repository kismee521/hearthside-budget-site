// Hearthside entry point: hash routing, the month switcher, and every control's wiring.
// Rendering is pure (views.js builds strings from the store); this file owns the DOM.

import { getState, subscribe, setMonth, setBudget, addTransaction, deleteTransaction, toggleBillPaid, addToGoal } from './store.js';
import { overviewView, budgetView, transactionsView, txnTableHtml, planView } from './views.js';

const filters = { cat: 'all', q: '' };
const root = document.getElementById('viewRoot');
const monthSelect = document.getElementById('monthSelect');

const RENDER = {
  overview: (s) => overviewView(s),
  budget: (s) => budgetView(s),
  transactions: (s) => transactionsView(s, filters),
  plan: (s) => planView(s),
};

function currentRoute() {
  const name = location.hash.replace('#/', '').split('/')[0];
  return RENDER[name] ? name : 'overview';
}

function render() {
  const state = getState();
  const route = currentRoute();
  monthSelect.value = state.month;
  for (const section of root.children) {
    const name = section.id.replace('view-', '');
    const active = name === route;
    section.classList.toggle('active', active);
    if (active) section.innerHTML = RENDER[name](state);
  }
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === route);
  }
}

monthSelect.addEventListener('change', () => setMonth(monthSelect.value));
window.addEventListener('hashchange', render);
subscribe(render);

/* --- controls, wired once by delegation so re-renders keep working --- */

root.addEventListener('change', (e) => {
  const state = getState();
  if (e.target.matches('[data-budget]')) setBudget(state.month, e.target.dataset.budget, e.target.value);
  if (e.target.matches('.bill-check')) toggleBillPaid(e.target.dataset.bill);
  if (e.target.id === 'filterCat') {
    filters.cat = e.target.value;
    document.getElementById('txnTableWrap').innerHTML = txnTableHtml(getState(), filters);
  }
  if (e.target.id === 'fCat') {
    document.getElementById('fType').value = e.target.value === 'income' ? 'income' : 'expense';
  }
});

root.addEventListener('input', (e) => {
  if (e.target.id === 'filterText') {
    filters.q = e.target.value;
    document.getElementById('txnTableWrap').innerHTML = txnTableHtml(getState(), filters);
  }
});

root.addEventListener('click', (e) => {
  const del = e.target.closest('[data-del]');
  if (del) { deleteTransaction(del.dataset.del); return; }
  const add = e.target.closest('[data-goal-add]');
  if (add) addToGoal(add.dataset.goalAdd, 50);
});

root.addEventListener('submit', (e) => {
  if (e.target.id !== 'txnForm') return;
  e.preventDefault();
  const form = new FormData(e.target);
  const category = String(form.get('category'));
  const type = category === 'income' ? 'income' : String(form.get('type'));
  addTransaction({
    date: String(form.get('date')),
    desc: String(form.get('desc')).trim(),
    category,
    type,
    amount: Math.round(Number(form.get('amount')) * 100) / 100,
  });
  const note = document.getElementById('formNote');
  if (note) note.textContent = 'Added — the totals above already count it.';
});

if (!location.hash) location.hash = '#/overview';
render();
