// Hearthside seed data: the Carter household's categories, budgets, transactions, bills and goals.
// Everything here is the family's own starting figures; the app copies them into its store on first
// run, and from then on the store (store.js) is the source of truth.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2e7d5b' },
  { id: 'groceries', name: 'Groceries', color: '#7fb069' },
  { id: 'dining', name: 'Dining Out', color: '#d9932c' },
  { id: 'transport', name: 'Transport', color: '#4d96ff' },
  { id: 'health', name: 'Health', color: '#c1666b' },
  { id: 'fun', name: 'Fun & Leisure', color: '#8e6cc8' },
  { id: 'shopping', name: 'Shopping', color: '#d1607a' },
  { id: 'kids', name: 'Kids & School', color: '#3aa6a0' },
  { id: 'other', name: 'Other', color: '#8a8f6a' },
];

export const MONTHS = [
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-10', label: 'October 2026' },
];

// Monthly budget per category, in dollars.
export const BUDGETS = {
  '2026-11': { housing: 1850, groceries: 780, dining: 320, transport: 260, health: 180, fun: 240, shopping: 300, kids: 210, other: 120 },
  '2026-10': { housing: 1850, groceries: 750, dining: 300, transport: 240, health: 180, fun: 220, shopping: 280, kids: 200, other: 120 },
};

// amount is in dollars; type is 'expense' or 'income'. Income uses category 'income'.
export const TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 'n01', date: '2026-11-01', desc: 'Paycheck — Maya (school district)', category: 'income', type: 'income', amount: 2980 },
  { id: 'n02', date: '2026-11-01', desc: 'Rent — Maple Street apartment', category: 'housing', type: 'expense', amount: 1650 },
  { id: 'n03', date: '2026-11-02', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 142.6 },
  { id: 'n04', date: '2026-11-03', desc: 'City Light & Power — electricity', category: 'housing', type: 'expense', amount: 96.4 },
  { id: 'n05', date: '2026-11-04', desc: 'Metro card top-up — Jonah', category: 'transport', type: 'expense', amount: 50 },
  { id: 'n06', date: '2026-11-05', desc: 'Noodle House — family dinner', category: 'dining', type: 'expense', amount: 64.2 },
  { id: 'n07', date: '2026-11-06', desc: 'Pharmacy — prescriptions', category: 'health', type: 'expense', amount: 38.75 },
  { id: 'n08', date: '2026-11-07', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 128.35 },
  { id: 'n09', date: '2026-11-08', desc: 'Cinema — Saturday matinee', category: 'fun', type: 'expense', amount: 42 },
  { id: 'n10', date: '2026-11-09', desc: 'Water & sewer bill', category: 'housing', type: 'expense', amount: 95.6 },
  { id: 'n11', date: '2026-11-10', desc: 'Fuel — family car', category: 'transport', type: 'expense', amount: 57.3 },
  { id: 'n12', date: '2026-11-11', desc: 'School lunch account — Eli', category: 'kids', type: 'expense', amount: 45 },
  { id: 'n13', date: '2026-11-12', desc: 'Bakery & coffee beans', category: 'groceries', type: 'expense', amount: 36.8 },
  { id: 'n14', date: '2026-11-13', desc: 'Bookshop — winter coats for the kids', category: 'shopping', type: 'expense', amount: 118.4 },
  { id: 'n15', date: '2026-11-14', desc: 'Pizza night — Tony\'s', category: 'dining', type: 'expense', amount: 48.9 },
  { id: 'n16', date: '2026-11-15', desc: 'Paycheck — Jonah (Brightline Studio)', category: 'income', type: 'income', amount: 2980 },
  { id: 'n17', date: '2026-11-15', desc: 'Freelance illustration — Jonah', category: 'income', type: 'income', amount: 640 },
  { id: 'n18', date: '2026-11-16', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 151.2 },
  { id: 'n19', date: '2026-11-17', desc: 'Dentist — co-pay, Maya', category: 'health', type: 'expense', amount: 57.25 },
  { id: 'n20', date: '2026-11-18', desc: 'Car service — oil & brakes check', category: 'transport', type: 'expense', amount: 79.7 },
  { id: 'n21', date: '2026-11-19', desc: 'Hardware store — sink repair kit', category: 'other', type: 'expense', amount: 43.15 },
  { id: 'n22', date: '2026-11-20', desc: 'Sushi Go — anniversary dinner', category: 'dining', type: 'expense', amount: 96.5 },
  { id: 'n23', date: '2026-11-21', desc: 'Farmers market — vegetables & eggs', category: 'groceries', type: 'expense', amount: 58.45 },
  { id: 'n24', date: '2026-11-22', desc: 'Board game cafe — family Sunday', category: 'fun', type: 'expense', amount: 36 },
  { id: 'n25', date: '2026-11-23', desc: 'Kids\' shoes — Eli & June', category: 'kids', type: 'expense', amount: 86.5 },
  { id: 'n26', date: '2026-11-24', desc: 'Clothing — winter layers', category: 'shopping', type: 'expense', amount: 143.2 },
  { id: 'n27', date: '2026-11-25', desc: 'Streaming & music subscriptions', category: 'fun', type: 'expense', amount: 27.98 },
  { id: 'n28', date: '2026-11-25', desc: 'Coffee shop — work session', category: 'dining', type: 'expense', amount: 18.4 },
  { id: 'n29', date: '2026-11-26', desc: 'Green Basket Market — holiday shop', category: 'groceries', type: 'expense', amount: 94.6 },
  { id: 'n30', date: '2026-11-26', desc: 'Gift wrap & cards', category: 'other', type: 'expense', amount: 30.85 },
  { id: 'n31', date: '2026-11-27', desc: 'Art supplies — June\'s class project', category: 'kids', type: 'expense', amount: 26.5 },
  { id: 'n32', date: '2026-11-27', desc: 'Online store — headphones (sale)', category: 'shopping', type: 'expense', amount: 80.4 },
  { id: 'n33', date: '2026-11-27', desc: 'Savings account interest', category: 'income', type: 'income', amount: 41.2 },
  // ---- October 2026 ----
  { id: 'o01', date: '2026-10-01', desc: 'Paycheck — Maya (school district)', category: 'income', type: 'income', amount: 2980 },
  { id: 'o02', date: '2026-10-01', desc: 'Rent — Maple Street apartment', category: 'housing', type: 'expense', amount: 1650 },
  { id: 'o03', date: '2026-10-03', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 136.9 },
  { id: 'o04', date: '2026-10-05', desc: 'City Light & Power — electricity', category: 'housing', type: 'expense', amount: 88.2 },
  { id: 'o05', date: '2026-10-06', desc: 'Metro card top-up — Jonah', category: 'transport', type: 'expense', amount: 50 },
  { id: 'o06', date: '2026-10-08', desc: 'Ramen Bar — lunch with Sam', category: 'dining', type: 'expense', amount: 41.6 },
  { id: 'o07', date: '2026-10-10', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 149.75 },
  { id: 'o08', date: '2026-10-11', desc: 'Pumpkin patch — family day', category: 'fun', type: 'expense', amount: 58 },
  { id: 'o09', date: '2026-10-12', desc: 'Water & sewer bill', category: 'housing', type: 'expense', amount: 91.35 },
  { id: 'o10', date: '2026-10-13', desc: 'Fuel — family car', category: 'transport', type: 'expense', amount: 61.45 },
  { id: 'o11', date: '2026-10-14', desc: 'School photos — Eli & June', category: 'kids', type: 'expense', amount: 52 },
  { id: 'o12', date: '2026-10-15', desc: 'Paycheck — Jonah (Brightline Studio)', category: 'income', type: 'income', amount: 2980 },
  { id: 'o13', date: '2026-10-17', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 127.4 },
  { id: 'o14', date: '2026-10-18', desc: 'Pharmacy — flu shots', category: 'health', type: 'expense', amount: 64 },
  { id: 'o15', date: '2026-10-20', desc: 'Burger Barn — Friday treat', category: 'dining', type: 'expense', amount: 52.3 },
  { id: 'o16', date: '2026-10-21', desc: 'Halloween costumes', category: 'kids', type: 'expense', amount: 74.6 },
  { id: 'o17', date: '2026-10-22', desc: 'Kitchen store — new kettle', category: 'shopping', type: 'expense', amount: 69.99 },
  { id: 'o18', date: '2026-10-24', desc: 'Green Basket Market — weekly shop', category: 'groceries', type: 'expense', amount: 141.05 },
  { id: 'o19', date: '2026-10-25', desc: 'Streaming & music subscriptions', category: 'fun', type: 'expense', amount: 27.98 },
  { id: 'o20', date: '2026-10-27', desc: 'Car insurance — monthly', category: 'transport', type: 'expense', amount: 118 },
  { id: 'o21', date: '2026-10-28', desc: 'Bakery — birthday cake for June', category: 'groceries', type: 'expense', amount: 38.5 },
  { id: 'o22', date: '2026-10-29', desc: 'Gift for Maya\'s sister', category: 'other', type: 'expense', amount: 45 },
  { id: 'o23', date: '2026-10-30', desc: 'Dinner out — Thai place', category: 'dining', type: 'expense', amount: 71.2 },
  { id: 'o24', date: '2026-10-31', desc: 'Trick-or-treat supplies', category: 'other', type: 'expense', amount: 33.6 },
];

// Recurring bills shown on Bills & Goals. `paid` is the starting state for the current cycle.
export const BILLS = [
  { id: 'b1', name: 'Rent — Maple Street', amount: 1650, due: 'Dec 1', note: 'Auto-pay from joint account', paid: false },
  { id: 'b2', name: 'City Light & Power', amount: 118, due: 'Nov 29', note: 'Electricity, estimated from October', paid: false },
  { id: 'b3', name: 'Phone — family plan', amount: 84, due: 'Nov 30', note: 'Two lines, Maya & Jonah', paid: false },
  { id: 'b4', name: 'Internet — Fiber 300', amount: 69, due: 'Dec 3', note: 'Auto-pay', paid: false },
  { id: 'b5', name: 'Car insurance', amount: 142, due: 'Dec 5', note: 'Monthly installment', paid: false },
  { id: 'b6', name: 'Gym — Riverside Fitness', amount: 45, due: 'Dec 8', note: 'Jonah\'s membership', paid: false },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 8400, note: 'Six months of essentials, kept in a separate savings account.' },
  { id: 'g2', name: 'Kyoto trip — spring 2027', target: 3200, saved: 1850, note: 'Flights for four, a week in a machiya townhouse, rail passes.' },
  { id: 'g3', name: 'New laptop for Maya', target: 1200, saved: 640, note: 'For lesson planning and the photography course.' },
];
