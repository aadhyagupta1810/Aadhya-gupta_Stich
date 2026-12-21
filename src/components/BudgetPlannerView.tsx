import React, { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { LedgerState, PageId } from '../types/ledger';
import { downloadTextFile, formatINR } from '../utils/format';

interface BudgetPlannerViewProps {
  state: LedgerState;
  plannedTotal: number;
  recordedTotal: number;
  remainingBudget: number;
  spentByCategory: Record<string, number>;
  onSetIncome: (amount: number) => void;
  onSetCategoryBudget: (name: string, amount: number) => void;
  onAddCategory: (name: string, amount: number) => boolean;
  onDeleteCategory: (name: string) => void;
  onApplyStudentSplit: () => void;
  onImportState: (jsonText: string) => { ok: boolean; message: string };
  onResetDefault: () => void;
  onNavigate: (page: PageId) => void;
}

const ALLOWANCE_PRESETS = [8000, 12000, 15000, 20000, 25000];

export function BudgetPlannerView({
  state,
  plannedTotal,
  recordedTotal,
  remainingBudget,
  spentByCategory,
  onSetIncome,
  onSetCategoryBudget,
  onAddCategory,
  onDeleteCategory,
  onApplyStudentSplit,
  onImportState,
  onResetDefault,
  onNavigate,
}: BudgetPlannerViewProps) {
  const [newCatName, setNewCatName] = useState('');
  const [newCatAmount, setNewCatAmount] = useState('500');
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoryEntries = Object.entries(state.categories);
  const allocationRatio = state.income > 0 ? Math.round((plannedTotal / state.income) * 100) : 0;

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCatName.trim();
    const amt = Number(newCatAmount);
    if (!name) {
      setFormMsg('Enter a category name before adding.');
      return;
    }
    if (!Number.isFinite(amt) || amt < 0) {
      setFormMsg('Enter a valid non-negative rupee amount.');
      return;
    }
    const added = onAddCategory(name, amt);
    if (!added) {
      setFormMsg(`"${name}" is already in your ledger.`);
      return;
    }
    setNewCatName('');
    setNewCatAmount('500');
    setFormMsg(`Added "${name}" (${formatINR(amt)}) to your ${state.editionMonth} plan.`);
  };

  const handleExportJSON = () => {
    downloadTextFile(
      `pocketpilot-ledger-${state.editionMonth.toLowerCase()}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
    setBackupMsg({ ok: true, text: 'Ledger exported as a local JSON backup.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportState(content);
      setBackupMsg({ ok: result.ok, text: result.message });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetDefault();
    setConfirmReset(false);
    setBackupMsg({ ok: true, text: 'Restored October sample ledger data.' });
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Page Header & Live Snapshot */}
      <section className="border-b border-light-outline-variant pb-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
        <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
          <p className="font-mono text-label-md uppercase text-light-tertiary">
            Section I • Allowance Desk
          </p>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-balance text-light-on-surface">
            Monthly Budget Planner
          </h1>
          <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
            Set your monthly allowance and allocate every rupee across hostel, mess, travel, and study lines. Changes save immediately to your browser and update the front-page balance sheet.
          </p>
        </div>

        <div className="lg:col-span-5 border-l-0 lg:border-l border-light-outline-variant lg:pl-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex justify-between font-mono text-mono-md tabular-nums">
            <span className="text-light-on-surface-variant">Monthly allowance</span>
            <span className="font-semibold">{formatINR(state.income)}</span>
          </div>
          <div className="flex justify-between font-mono text-mono-md tabular-nums">
            <span className="text-light-on-surface-variant">Total planned ({allocationRatio}%)</span>
            <span className="font-semibold">{formatINR(plannedTotal)}</span>
          </div>
          <div className="flex justify-between font-mono text-mono-md tabular-nums">
            <span className="text-light-on-surface-variant">Recorded so far</span>
            <span className="font-semibold">{formatINR(recordedTotal)}</span>
          </div>
          <div className="border-t border-light-primary pt-gutter-sm flex justify-between items-baseline font-mono tabular-nums">
            <span className="text-mono-md">
              {remainingBudget < 0 ? 'Over-allocated by' : 'Unallocated buffer'}
            </span>
            <span
              className={`text-mono-lg ${
                remainingBudget < 0 ? 'text-light-tertiary' : 'text-light-secondary'
              }`}
            >
              {formatINR(Math.abs(remainingBudget))}
            </span>
          </div>
          <div className="w-full h-3 bg-light-surface-container-high border border-light-primary overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                remainingBudget < 0 ? 'bg-light-tertiary' : 'bg-light-secondary'
              }`}
              style={{ width: `${Math.min(100, allocationRatio)}%` }}
            />
          </div>
          <p className="font-mono text-label-sm text-light-on-surface-variant">
            {remainingBudget < 0
              ? 'Warning: planned categories exceed your allowance. Trim a line below to balance.'
              : `${allocationRatio}% assigned • ${formatINR(remainingBudget)} available for savings or surprises.`}
          </p>
        </div>
      </section>

      {/* Allowance Control Strip */}
      <section className="p-gutter-lg border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-xs w-full">
            <label
              htmlFor="monthly-allowance-input"
              className="font-mono text-label-md uppercase text-light-on-surface-variant"
            >
              Monthly Allowance (INR)
            </label>
            <div className="flex items-center border border-light-primary bg-light-surface-bright">
              <span className="px-gutter-sm font-mono text-mono-lg text-light-on-surface-variant border-r border-light-outline-variant">
                ₹
              </span>
              <input
                id="monthly-allowance-input"
                type="number"
                min={0}
                step={250}
                value={state.income}
                onChange={(e) => onSetIncome(Number(e.target.value))}
                className="w-full px-gutter-sm py-gutter-sm bg-transparent font-mono text-mono-lg tabular-nums text-light-on-surface focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-label-sm uppercase text-light-on-surface-variant mr-gutter-xs">
              Quick set:
            </span>
            {ALLOWANCE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onSetIncome(preset)}
                className={`px-gutter-sm py-gutter-xs min-h-[38px] border font-mono text-mono-sm tabular-nums cursor-pointer transition-colors duration-120 whitespace-nowrap ${
                  state.income === preset
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-bright text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {formatINR(preset)}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-light-outline-variant pt-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Need a starting template? Apply a balanced hostel student split (30% rent, 20% mess, 14% social, 16% essentials, 20% buffer).
          </p>
          <button
            type="button"
            onClick={onApplyStudentSplit}
            className="px-gutter-md py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-mono text-label-md uppercase text-light-on-surface hover:bg-light-surface-container-high cursor-pointer whitespace-nowrap"
          >
            Apply Student Split
          </button>
        </div>
      </section>

      {/* Main 12-Col Grid: Category Allocation Ledger + Add / Backup Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <section className="lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md">Category Allocations</h2>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="font-mono text-label-md uppercase text-light-tertiary hover:underline cursor-pointer whitespace-nowrap"
            >
              Inspect khata spending →
            </button>
          </div>

          <div className="border-y-2 border-light-primary divide-y divide-light-outline-variant">
            {categoryEntries.length === 0 ? (
              <p className="py-gutter-lg font-body text-body-md text-light-on-surface-variant">
                No categories configured. Add your first category using the form on the right.
              </p>
            ) : (
              categoryEntries.map(([name, planned]) => {
                const spent = spentByCategory[name] ?? 0;
                const sharePct = state.income > 0 ? Math.round((planned / state.income) * 100) : 0;
                const usedPct = planned > 0 ? Math.round((spent / planned) * 100) : spent > 0 ? 100 : 0;
                const over = spent > planned;
                const maxSlider = Math.max(1000, Math.round(state.income * 0.6 / 100) * 100, planned);

                return (
                  <div key={name} className="py-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                      <div className="min-w-[160px] flex-1">
                        <p className="font-body text-title-md text-light-on-surface">{name}</p>
                        <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          {sharePct}% of allowance • Spent {formatINR(spent)}{' '}
                          {over ? (
                            <span className="text-light-tertiary font-semibold">(Over budget)</span>
                          ) : planned > 0 ? (
                            <span>({usedPct}% used)</span>
                          ) : null}
                        </p>
                      </div>

                      <div className="flex items-center gap-gutter-sm">
                        <div className="flex items-center border border-light-primary bg-light-surface-bright">
                          <span className="px-gutter-xs font-mono text-mono-sm text-light-on-surface-variant border-r border-light-outline-variant">
                            ₹
                          </span>
                          <input
                            type="number"
                            aria-label={`Planned budget for ${name}`}
                            min={0}
                            step={50}
                            value={planned}
                            onChange={(e) => onSetCategoryBudget(name, Number(e.target.value))}
                            className="w-24 px-gutter-sm py-gutter-xs bg-transparent font-mono text-mono-md tabular-nums text-right text-light-on-surface focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCategory(name)}
                          aria-label={`Remove ${name} category`}
                          className="inline-flex items-center justify-center w-9 h-9 border border-light-outline-variant text-light-on-surface-variant hover:border-light-tertiary hover:text-light-tertiary cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="range"
                      aria-label={`Slide budget for ${name}`}
                      className="ledger-slider w-full"
                      min={0}
                      max={maxSlider}
                      step={50}
                      value={Math.min(planned, maxSlider)}
                      onChange={(e) => onSetCategoryBudget(name, Number(e.target.value))}
                    />
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Utility Rail: Add Category + Backup */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <form
            onSubmit={handleAddCategory}
            className="p-gutter-md border border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md"
          >
            <h3 className="font-headline text-title-lg">Add Budget Line</h3>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="new-category-name"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Category Name
              </label>
              <input
                id="new-category-name"
                type="text"
                placeholder="e.g. Laundry & utilities"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-body text-body-md text-light-on-surface focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="new-category-amount"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Monthly Limit (₹)
              </label>
              <input
                id="new-category-amount"
                type="number"
                min={0}
                step={50}
                value={newCatAmount}
                onChange={(e) => setNewCatAmount(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none"
              />
            </div>
            {formMsg && (
              <p className="font-mono text-label-sm text-light-on-surface-variant">{formMsg}</p>
            )}
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Category
            </button>
          </form>

          <div className="p-gutter-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-md">
            <div>
              <h3 className="font-headline text-title-lg">Local Ledger Copy</h3>
              <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                Export your numbers as a JSON file to back up or move across devices.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={handleExportJSON}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-mono text-label-md uppercase text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Export JSON Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-mono text-label-md uppercase text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                Import JSON Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[42px] border font-mono text-label-md uppercase cursor-pointer ${
                  confirmReset
                    ? 'bg-light-tertiary text-light-on-tertiary border-light-tertiary'
                    : 'border-light-outline-variant text-light-tertiary hover:border-light-tertiary'
                }`}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                {confirmReset ? 'Click Again to Reset' : 'Reset Sample Data'}
              </button>
            </div>
            {confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="self-start font-mono text-label-sm underline text-light-on-surface-variant cursor-pointer"
              >
                Cancel reset
              </button>
            )}
            {backupMsg && (
              <p
                className={`font-mono text-label-sm ${
                  backupMsg.ok ? 'text-light-secondary' : 'text-light-tertiary'
                }`}
              >
                {backupMsg.text}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
