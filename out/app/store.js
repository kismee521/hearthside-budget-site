// Hearthside store: the single source of truth for the app.
// State is seeded from data.js on first run and then kept in localStorage, so edits
// (budgets, new transactions, paid bills, goal top-ups) survive a reload.

import { BUDGETS, TRANSACTIONS, BILLS, GOALS } from './data.js';

const KEY = 'hearthside-budget-v1';

function seed() {
  return {
    month: '2026-11',
    budgets: structuredClone(BUDGETS),
    transactions: structuredClone(TRANSACTIONS),
    bills: structuredClone(BILLS),
    goals: structuredClone(GOALS),
    seq: 1000,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.transactions && parsed.budgets) return parsed;
    }
  } catch { /* storage unavailable: fall through to a fresh seed */ }
  return seed();
}

let state = load();
const listeners = new Set();

export function getState() { return state; }

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

function commit() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep running in-memory */ }
  for (const fn of listeners) fn(state);
}

export function setMonth(month) { state.month = month; commit(); }

export function setBudget(month, categoryId, amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  state.budgets[month] = { ...state.budgets[month], [categoryId]: value };
  commit();
}

export function addTransaction({ date, desc, category, type, amount }) {
  state.seq += 1;
  state.transactions.push({ id: 'u' + state.seq, date, desc, category, type, amount });
  commit();
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  commit();
}

export function toggleBillPaid(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) { bill.paid = !bill.paid; commit(); }
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) { goal.saved = Math.min(goal.target, goal.saved + amount); commit(); }
}

// ---------- derived figures ----------

export function monthTransactions(month) {
  return state.transactions
    .filter((t) => t.date.startsWith(month))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function totals(month) {
  const txns = monthTransactions(month);
  const income = txns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = txns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const budgetTotal = Object.values(state.budgets[month] || {}).reduce((s, v) => s + v, 0);
  return { income, spent, left: income - spent, budgetTotal, unspentBudget: budgetTotal - spent };
}

export function spentByCategory(month) {
  const out = {};
  for (const t of monthTransactions(month)) {
    if (t.type === 'expense') out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

// Spending per week of the month: week 1 = days 1-7, week 2 = 8-14, and so on.
export function weeklySpending(month) {
  const weeks = [0, 0, 0, 0, 0];
  for (const t of monthTransactions(month)) {
    if (t.type !== 'expense') continue;
    const day = Number(t.date.slice(8, 10));
    weeks[Math.min(4, Math.floor((day - 1) / 7))] += t.amount;
  }
  return weeks.map((v, i) => ({ label: 'Week ' + (i + 1), value: v })).filter((w, i) => i < 4 || w.value > 0);
}
