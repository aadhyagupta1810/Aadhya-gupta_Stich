import React, { useMemo, useState } from 'react';
import { Download, Pencil, Check, X, Trash2 } from 'lucide-react';
import { ExpenseEntry, LedgerState, PaymentMethod } from '../types/ledger';
import { csvEscape, downloadTextFile, formatINR, getTodayISO } from '../utils/format';

interface ExpenseTrackerViewProps {
  state: LedgerState;
  plannedTotal: number;
  recordedTotal: number;
  spentByCategory: Record<string, number>;
  onAddExpense: (entry: {
    amount: number;
    category: string;
    date: string;
    desc: string;
    method: PaymentMethod;
    note?: string;
  }) => void;
  onUpdateExpense: (id: number, updates: Partial<Omit<ExpenseEntry, 'id'>>) => void;
  onDeleteExpense: (id: number) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Cash', 'Card'];

export function ExpenseTrackerView({
  state,
  plannedTotal,
  recordedTotal,
  spentByCategory,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}: ExpenseTrackerViewProps) {
  const categoryOptions = useMemo(() => {
    const keys = Object.keys(state.categories);
    return keys.length > 0 ? keys : ['General'];
  }, [state.categories]);

  // Quick-log form state
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState(categoryOptions[0] ?? 'Food & mess');
  const [date, setDate] = useState(getTodayISO());
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Filter / sort state
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [sortBy, setSortBy] = useState<'date-desc' | 'amount-desc' | 'amount-asc'>('date-desc');

  // Inline edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editMethod, setEditMethod] = useState<PaymentMethod>('UPI');

  const allCategoryFilterNames = useMemo(() => {
    const set = new Set<string>(Object.keys(state.categories));
    state.expenses.forEach((e) => set.add(e.category));
    return Array.from(set);
  }, [state.categories, state.expenses]);

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.expenses
      .filter((entry) => {
        if (filterCategory !== 'ALL' && entry.category !== filterCategory) return false;
        if (filterMethod !== 'ALL' && (entry.method ?? 'UPI') !== filterMethod) return false;
        if (
          q &&
          !entry.desc.toLowerCase().includes(q) &&
          !entry.category.toLowerCase().includes(q) &&
          !(entry.note ?? '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount-desc') return b.amount - a.amount;
        if (sortBy === 'amount-asc') return a.amount - b.amount;
        if (a.date === b.date) return b.id - a.id;
        return a.date < b.date ? 1 : -1;
      });
  }, [state.expenses, search, filterCategory, filterMethod, sortBy]);

  const uniqueDays = useMemo(() => new Set(state.expenses.map((e) => e.date)).size, [state.expenses]);
  const dailyAvg = uniqueDays > 0 ? Math.round(recordedTotal / uniqueDays) : 0;
  const largestSpend = useMemo(
    () => state.expenses.reduce((max, e) => (e.amount > max ? e.amount : max), 0),
    [state.expenses]
  );
  const utilizationPct = plannedTotal > 0 ? Math.round((recordedTotal / plannedTotal) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Enter an amount greater than ₹0.');
      setSavedMsg(null);
      return;
    }
    if (!desc.trim()) {
      setErrorMsg('Add a short description for your khata line.');
      setSavedMsg(null);
      return;
    }
    const chosenCat = categoryOptions.includes(category) ? category : categoryOptions[0];
    onAddExpense({
      amount: numericAmount,
      category: chosenCat,
      date: date || getTodayISO(),
      desc: desc.trim(),
      method,
      note: note.trim() || undefined,
    });
    setSavedMsg(`Logged ${formatINR(numericAmount)} under ${chosenCat}.`);
    setErrorMsg(null);
    setAmount('');
    setDesc('');
    setNote('');
  };

  const startEdit = (entry: ExpenseEntry) => {
    setEditingId(entry.id);
    setEditDesc(entry.desc);
    setEditAmount(String(entry.amount));
    setEditCategory(entry.category);
    setEditDate(entry.date);
    setEditMethod(entry.method ?? 'UPI');
  };

  const saveEdit = () => {
    if (editingId === null) return;
    const numeric = Number(editAmount);
    if (!Number.isFinite(numeric) || numeric <= 0 || !editDesc.trim()) return;
    onUpdateExpense(editingId, {
      desc: editDesc.trim(),
      amount: numeric,
      category: editCategory,
      date: editDate,
      method: editMethod,
    });
    setEditingId(null);
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Method', 'Amount (INR)', 'Note'];
    const rows = filteredExpenses.map((e) => [
      csvEscape(e.date),
      csvEscape(e.desc),
      csvEscape(e.category),
      csvEscape(e.method ?? 'UPI'),
      csvEscape(e.amount),
      csvEscape(e.note ?? ''),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadTextFile(
      `pocketpilot-khata-${state.editionMonth.toLowerCase()}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header & Summary KPI Strip */}
      <section className="border-b border-light-outline-variant pb-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <p className="font-mono text-label-md uppercase text-light-tertiary">
              Section II • Daily Khata Tape
            </p>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              Expense Tracker
            </h1>
            <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
              Record every UPI tap, cash chai, and metro recharge in seconds. Filter your tape and track real spending against your planned limits.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredExpenses.length === 0}
            className="self-start md:self-auto inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[44px] border border-light-primary bg-light-surface-container-low font-mono text-label-md uppercase text-light-on-surface hover:bg-light-surface-container-high disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download CSV
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-y-2 border-light-primary divide-y lg:divide-y-0 lg:divide-x divide-light-outline-variant">
          <div className="py-gutter-md lg:pr-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Recorded Total
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {formatINR(recordedTotal)}
            </p>
          </div>
          <div className="py-gutter-md lg:px-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Avg per Active Day
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {formatINR(dailyAvg)}
            </p>
          </div>
          <div className="py-gutter-md lg:px-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Largest Entry
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {formatINR(largestSpend)}
            </p>
          </div>
          <div className="py-gutter-md lg:pl-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Planned Budget Used
            </p>
            <p
              className={`font-mono text-mono-lg tabular-nums mt-gutter-xs ${
                utilizationPct > 100 ? 'text-light-tertiary' : 'text-light-secondary'
              }`}
            >
              {utilizationPct}%
            </p>
          </div>
        </div>
      </section>

      {/* Form + Category Progress Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 p-gutter-lg border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-md">Log a Spend</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="exp-amount"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Amount (₹)
              </label>
              <input
                id="exp-amount"
                type="number"
                min={1}
                placeholder="250"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="exp-date"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Date
              </label>
              <input
                id="exp-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-mono text-mono-sm text-light-on-surface focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="exp-desc"
              className="font-mono text-label-sm uppercase text-light-on-surface-variant"
            >
              Description
            </label>
            <input
              id="exp-desc"
              type="text"
              placeholder="e.g. Canteen lunch & cold coffee"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-body text-body-md text-light-on-surface focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="exp-category"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Category
              </label>
              <select
                id="exp-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-body text-body-md text-light-on-surface focus:outline-none"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                Payment Mode
              </span>
              <div className="grid grid-cols-3 border border-light-primary">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setMethod(pm)}
                    className={`min-h-[42px] font-mono text-label-sm uppercase cursor-pointer transition-colors ${
                      method === pm
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-bright text-light-on-surface hover:bg-light-surface-container-high'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="exp-note"
              className="font-mono text-label-sm uppercase text-light-on-surface-variant"
            >
              Note (Optional)
            </label>
            <input
              id="exp-note"
              type="text"
              placeholder="Merchant, split info, or receipt memo"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-gutter-sm py-gutter-xs min-h-[40px] border border-light-outline-variant bg-light-surface-bright font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="font-mono text-label-sm text-light-tertiary">{errorMsg}</p>
          )}
          {savedMsg && (
            <p className="font-mono text-label-sm text-light-secondary">{savedMsg}</p>
          )}

          <button
            type="submit"
            className="w-full px-gutter-lg py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase hover:opacity-90 cursor-pointer"
          >
            Record in Khata
          </button>
        </form>

        {/* Spending vs Planned Bars */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md">Spent vs. Planned</h2>
          <div className="border-y border-light-primary divide-y divide-light-outline-variant">
            {Object.entries(state.categories).map(([cat, limit]) => {
              const spent = spentByCategory[cat] ?? 0;
              const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : spent > 0 ? 100 : 0;
              const status =
                spent > limit
                  ? { label: 'Over budget', cls: 'text-light-tertiary' }
                  : pct >= 75
                  ? { label: 'Near limit', cls: 'text-light-warning' }
                  : { label: 'On track', cls: 'text-light-secondary' };

              return (
                <div key={cat} className="py-gutter-sm flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
                    <span className="font-body text-body-md font-medium">{cat}</span>
                    <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                      {formatINR(spent)} / {formatINR(limit)} •{' '}
                      <span className={`font-semibold ${status.cls}`}>{status.label}</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-light-surface-container-high border border-light-primary">
                    <div
                      className={`h-full transition-all duration-200 ${
                        spent > limit
                          ? 'bg-light-tertiary'
                          : pct >= 75
                          ? 'bg-light-warning'
                          : 'bg-light-secondary'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter & Khata Tape Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md">
            Full Khata Ledger ({filteredExpenses.length})
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-sm w-full lg:w-auto">
            <input
              type="search"
              aria-label="Search expenses"
              placeholder="Search item or note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[180px] px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-body text-body-md focus:outline-none"
            />
            <select
              aria-label="Filter by category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-mono text-label-sm focus:outline-none"
            >
              <option value="ALL">All categories</option>
              {allCategoryFilterNames.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by payment mode"
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-mono text-label-sm focus:outline-none"
            >
              <option value="ALL">All modes</option>
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort expenses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date-desc' | 'amount-desc' | 'amount-asc')}
              className="px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-mono text-label-sm focus:outline-none"
            >
              <option value="date-desc">Newest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border-y-2 border-light-primary">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-primary bg-light-surface-container-low font-mono text-label-sm uppercase text-light-on-surface-variant">
                <th className="py-gutter-sm px-gutter-sm">Date</th>
                <th className="py-gutter-sm px-gutter-sm">Description</th>
                <th className="py-gutter-sm px-gutter-sm">Category</th>
                <th className="py-gutter-sm px-gutter-sm">Mode</th>
                <th className="py-gutter-sm px-gutter-sm text-right">Amount</th>
                <th className="py-gutter-sm px-gutter-sm text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    No khata entries match the current filters.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((entry) => {
                  const isEditing = editingId === entry.id;
                  return (
                    <tr key={entry.id} className="hover:bg-light-surface-container-low/60">
                      {isEditing ? (
                        <>
                          <td className="py-gutter-xs px-gutter-sm">
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="px-gutter-xs py-1 border border-light-primary bg-light-surface-bright font-mono text-mono-sm"
                            />
                          </td>
                          <td className="py-gutter-xs px-gutter-sm">
                            <input
                              type="text"
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              className="w-full px-gutter-xs py-1 border border-light-primary bg-light-surface-bright font-body text-body-md"
                            />
                          </td>
                          <td className="py-gutter-xs px-gutter-sm">
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              className="px-gutter-xs py-1 border border-light-primary bg-light-surface-bright font-body text-body-md"
                            >
                              {allCategoryFilterNames.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-gutter-xs px-gutter-sm">
                            <select
                              value={editMethod}
                              onChange={(e) => setEditMethod(e.target.value as PaymentMethod)}
                              className="px-gutter-xs py-1 border border-light-primary bg-light-surface-bright font-mono text-mono-sm"
                            >
                              {PAYMENT_METHODS.map((pm) => (
                                <option key={pm} value={pm}>
                                  {pm}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-gutter-xs px-gutter-sm text-right">
                            <input
                              type="number"
                              min={1}
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="w-24 px-gutter-xs py-1 border border-light-primary bg-light-surface-bright font-mono text-mono-md text-right tabular-nums"
                            />
                          </td>
                          <td className="py-gutter-xs px-gutter-sm text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={saveEdit}
                              aria-label="Save entry"
                              className="inline-flex items-center justify-center w-8 h-8 border border-light-secondary text-light-secondary hover:bg-light-secondary hover:text-light-on-secondary cursor-pointer mr-1"
                            >
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel edit"
                              className="inline-flex items-center justify-center w-8 h-8 border border-light-outline-variant text-light-on-surface-variant cursor-pointer"
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                            {entry.date}
                          </td>
                          <td className="py-gutter-sm px-gutter-sm">
                            <p className="font-body text-body-md font-medium text-light-on-surface">
                              {entry.desc}
                            </p>
                            {entry.note && (
                              <p className="font-body text-label-sm text-light-on-surface-variant">
                                {entry.note}
                              </p>
                            )}
                          </td>
                          <td className="py-gutter-sm px-gutter-sm font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                            {entry.category}
                          </td>
                          <td className="py-gutter-sm px-gutter-sm font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                            {entry.method ?? 'UPI'}
                          </td>
                          <td className="py-gutter-sm px-gutter-sm font-mono text-mono-md font-semibold text-right tabular-nums whitespace-nowrap">
                            {formatINR(entry.amount)}
                          </td>
                          <td className="py-gutter-sm px-gutter-sm text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => startEdit(entry)}
                              aria-label={`Edit ${entry.desc}`}
                              className="inline-flex items-center justify-center w-8 h-8 border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary cursor-pointer mr-1"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteExpense(entry.id)}
                              aria-label={`Delete ${entry.desc}`}
                              className="inline-flex items-center justify-center w-8 h-8 border border-light-outline-variant text-light-on-surface-variant hover:border-light-tertiary hover:text-light-tertiary cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
