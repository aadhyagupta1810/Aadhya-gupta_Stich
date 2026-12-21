import React, { useState } from 'react';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { LedgerState, SavingsGoal } from '../types/ledger';
import { formatINR, formatShortDate, monthsUntilLabel } from '../utils/format';

interface SavingsGoalsViewProps {
  state: LedgerState;
  onAddGoal: (goal: {
    name: string;
    target: number;
    saved: number;
    due: string;
    purpose?: string;
  }) => void;
  onAdjustGoalSaved: (goalId: number, delta: number, note?: string) => void;
  onDeleteGoal: (goalId: number) => void;
}

const QUICK_DEPOSITS = [200, 500, 1000];

export function SavingsGoalsView({
  state,
  onAddGoal,
  onAdjustGoalSaved,
  onDeleteGoal,
}: SavingsGoalsViewProps) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('0');
  const [due, setDue] = useState('June 2027');
  const [purpose, setPurpose] = useState('');
  const [formErr, setFormErr] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [customAmounts, setCustomAmounts] = useState<Record<number, string>>({});

  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(target);
    const numericSaved = Number(saved || 0);
    if (!name.trim()) {
      setFormErr('Enter a goal name.');
      return;
    }
    if (!Number.isFinite(numericTarget) || numericTarget < 100) {
      setFormErr('Enter a target of at least ₹100.');
      return;
    }
    if (!Number.isFinite(numericSaved) || numericSaved < 0) {
      setFormErr('Starting amount cannot be negative.');
      return;
    }
    onAddGoal({
      name: name.trim(),
      target: numericTarget,
      saved: numericSaved,
      due: due.trim() || 'Next Semester',
      purpose: purpose.trim() || undefined,
    });
    setName('');
    setTarget('');
    setSaved('0');
    setDue('June 2027');
    setPurpose('');
    setFormErr(null);
    setShowCreateForm(false);
  };

  const applyCustom = (goal: SavingsGoal, sign: 1 | -1) => {
    const raw = customAmounts[goal.id];
    const amt = Number(raw);
    if (!Number.isFinite(amt) || amt <= 0) return;
    onAdjustGoalSaved(
      goal.id,
      sign * amt,
      sign === 1 ? 'Custom deposit' : 'Withdrawn for expense'
    );
    setCustomAmounts((prev) => ({ ...prev, [goal.id]: '' }));
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header & Summary */}
      <section className="border-b border-light-outline-variant pb-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <p className="font-mono text-label-md uppercase text-light-tertiary">
              Section III • Milestone Reserve
            </p>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              Savings Goals
            </h1>
            <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
              Break big semester purchases into calm monthly targets. Every rupee moved into your primary goal updates the front-page ledger automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="self-start md:self-auto inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {showCreateForm ? 'Close Form' : 'New Goal'}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-y-2 border-light-primary divide-y lg:divide-y-0 lg:divide-x divide-light-outline-variant">
          <div className="py-gutter-md lg:pr-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Total Saved
            </p>
            <p className="font-mono text-mono-lg tabular-nums text-light-secondary mt-gutter-xs">
              {formatINR(totalSaved)}
            </p>
          </div>
          <div className="py-gutter-md lg:px-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Combined Target
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {formatINR(totalTarget)}
            </p>
          </div>
          <div className="py-gutter-md lg:px-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Overall Progress
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">{overallPct}%</p>
          </div>
          <div className="py-gutter-md lg:pl-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Active Goals
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {state.goals.length}
            </p>
          </div>
        </div>
      </section>

      {/* Expandable Create Goal Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateGoal}
          className="p-gutter-lg border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-md">Create a Savings Goal</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs lg:col-span-2">
              <label
                htmlFor="goal-name"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Goal Name
              </label>
              <input
                id="goal-name"
                type="text"
                placeholder="e.g. Certification Exam Fee"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-body text-body-md focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="goal-target"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Target (₹)
              </label>
              <input
                id="goal-target"
                type="number"
                min={100}
                placeholder="5000"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-mono text-mono-md tabular-nums focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="goal-saved"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Starting Saved (₹)
              </label>
              <input
                id="goal-saved"
                type="number"
                min={0}
                value={saved}
                onChange={(e) => setSaved(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-mono text-mono-md tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="goal-due"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Target Month
              </label>
              <input
                id="goal-due"
                type="text"
                placeholder="e.g. June 2027"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-body text-body-md focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs md:col-span-2">
              <label
                htmlFor="goal-purpose"
                className="font-mono text-label-sm uppercase text-light-on-surface-variant"
              >
                Why this matters (Optional)
              </label>
              <input
                id="goal-purpose"
                type="text"
                placeholder="Short note to keep you steady"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-gutter-sm py-gutter-xs min-h-[42px] border border-light-primary bg-light-surface-bright font-body text-body-md focus:outline-none"
              />
            </div>
          </div>

          {formErr && <p className="font-mono text-label-sm text-light-tertiary">{formErr}</p>}

          <div className="flex flex-wrap gap-gutter-sm">
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase cursor-pointer"
            >
              Save Goal
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-gutter-lg py-gutter-sm min-h-[44px] border border-light-primary bg-light-surface-bright font-mono text-label-lg uppercase cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Goals Grid */}
      {state.goals.length === 0 ? (
        <div className="p-gutter-xl border border-light-outline-variant bg-light-surface-container-low text-center">
          <h2 className="font-headline text-headline-md">No goals added yet</h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
            Create your first milestone above to start tracking steady monthly deposits.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
          {state.goals.map((goal, index) => {
            const pct = Math.min(100, Math.round((goal.saved / Math.max(1, goal.target)) * 100));
            const remaining = Math.max(0, goal.target - goal.saved);
            const monthsLeft = monthsUntilLabel(goal.due);
            const monthlyPace = remaining > 0 ? Math.ceil(remaining / monthsLeft) : 0;
            const completed = remaining === 0;

            return (
              <article
                key={goal.id}
                className="p-gutter-lg border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-md">
                  <div>
                    <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                      {index === 0 ? 'Primary Front-Page Goal' : `Goal ${index + 1}`} • Target {goal.due}
                    </p>
                    <h2 className="font-headline text-headline-md mt-gutter-xs">{goal.name}</h2>
                    {goal.purpose && (
                      <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                        {goal.purpose}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-lg font-semibold text-light-secondary tabular-nums">
                      {pct}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label={`Delete ${goal.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 border border-light-outline-variant text-light-on-surface-variant hover:border-light-tertiary hover:text-light-tertiary cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="flex flex-col gap-gutter-xs">
                  <div className="w-full h-3 bg-light-surface-container-high border border-light-primary">
                    <div
                      className="h-full bg-light-secondary transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap justify-between gap-gutter-sm font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                    <span>
                      {formatINR(goal.saved)} saved of {formatINR(goal.target)}
                    </span>
                    <span>
                      {completed
                        ? 'Target reached'
                        : `${formatINR(remaining)} left • ~${formatINR(monthlyPace)}/mo`}
                    </span>
                  </div>
                </div>

                {/* Deposit Controls */}
                <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <span className="font-mono text-label-sm uppercase text-light-on-surface-variant mr-gutter-xs">
                      Quick add:
                    </span>
                    {QUICK_DEPOSITS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() =>
                          onAdjustGoalSaved(goal.id, amt, `Quick deposit (${formatINR(amt)})`)
                        }
                        className="px-gutter-sm py-gutter-xs min-h-[38px] border border-light-primary bg-light-surface-bright font-mono text-mono-sm tabular-nums hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                      >
                        +{formatINR(amt)}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <input
                      type="number"
                      min={1}
                      aria-label={`Custom amount for ${goal.name}`}
                      placeholder="Custom ₹"
                      value={customAmounts[goal.id] ?? ''}
                      onChange={(e) =>
                        setCustomAmounts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      className="flex-1 min-w-[120px] px-gutter-sm py-gutter-xs min-h-[40px] border border-light-primary bg-light-surface-bright font-mono text-mono-sm tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => applyCustom(goal, 1)}
                      className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs min-h-[40px] bg-light-secondary text-light-on-secondary font-mono text-label-sm uppercase hover:opacity-90 cursor-pointer"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => applyCustom(goal, -1)}
                      className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs min-h-[40px] border border-light-outline-variant bg-light-surface-bright text-light-on-surface font-mono text-label-sm uppercase hover:border-light-tertiary hover:text-light-tertiary cursor-pointer"
                    >
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Withdraw
                    </button>
                  </div>
                </div>

                {/* Recent Contribution Tape */}
                {goal.history && goal.history.length > 0 && (
                  <div className="border-t border-light-outline-variant pt-gutter-sm">
                    <p className="font-mono text-label-sm uppercase text-light-on-surface-variant mb-gutter-xs">
                      Recent Activity
                    </p>
                    <ul className="divide-y divide-light-outline-variant/60 font-mono text-mono-sm">
                      {goal.history.slice(0, 3).map((item) => (
                        <li
                          key={item.id}
                          className="py-1 flex items-center justify-between gap-gutter-sm"
                        >
                          <span className="font-body text-body-md text-light-on-surface-variant truncate">
                            {item.note || 'Deposit'} • {formatShortDate(item.date)}
                          </span>
                          <span
                            className={`tabular-nums font-semibold whitespace-nowrap ${
                              item.amount >= 0 ? 'text-light-secondary' : 'text-light-tertiary'
                            }`}
                          >
                            {item.amount >= 0 ? '+' : ''}
                            {formatINR(item.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
