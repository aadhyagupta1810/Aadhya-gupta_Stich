import { LedgerState, PageId } from '../types/ledger';
import { formatINR } from '../utils/format';

interface HomeViewProps {
  state: LedgerState;
  plannedTotal: number;
  recordedTotal: number;
  remainingBudget: number;
  onNavigate: (page: PageId) => void;
}

export function HomeView({
  state,
  plannedTotal,
  recordedTotal,
  remainingBudget,
  onNavigate,
}: HomeViewProps) {
  const featuredGoal = state.goals[0];
  const goalPct = featuredGoal
    ? Math.min(100, Math.round((featuredGoal.saved / Math.max(1, featuredGoal.target)) * 100))
    : 0;

  const recentExpenses = state.expenses.slice(0, 4);
  const categoryEntries = Object.entries(state.categories);

  return (
    <>
      {/* Lead Broadsheet Headline & Balance Sheet */}
      <section className="border-b border-light-outline-variant pb-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
        <div className="lg:col-span-8 flex flex-col gap-gutter-md">
          <p className="font-mono text-label-md uppercase text-light-tertiary">
            Student-First Rupee Gazette
          </p>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-balance text-light-on-surface">
            Every rupee accounted for, printed like a daily student ledger.
          </h1>
          <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
            Plan your monthly allowance across hostel, mess, metro, and study essentials. Log daily UPI spends, track savings milestones, and practice real trade-offs without connecting a bank account.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase hover:opacity-90 transition-opacity duration-120 cursor-pointer whitespace-nowrap"
            >
              Build my budget
            </button>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm min-h-[44px] border border-light-primary bg-light-surface-container-low text-light-on-surface font-mono text-label-lg uppercase hover:bg-light-surface-container-high transition-colors duration-120 cursor-pointer whitespace-nowrap"
            >
              Explore money skills
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 border-l-0 lg:border-l border-light-outline-variant lg:pl-gutter-lg flex flex-col gap-gutter-sm">
          <p className="font-mono text-label-md uppercase text-light-on-surface-variant">
            {state.editionMonth} Snapshot
          </p>
          <div className="flex justify-between font-mono text-mono-md tabular-nums">
            <span className="text-light-on-surface-variant">Monthly allowance</span>
            <span className="font-semibold">{formatINR(state.income)}</span>
          </div>
          <div className="flex justify-between font-mono text-mono-md tabular-nums">
            <span className="text-light-on-surface-variant">Planned expenses</span>
            <span className="font-semibold">{formatINR(plannedTotal)}</span>
          </div>
          <div className="flex justify-between font-mono text-mono-md tabular-nums">
            <span className="text-light-on-surface-variant">Recorded spending</span>
            <span className="font-semibold">{formatINR(recordedTotal)}</span>
          </div>
          <div className="border-t border-light-primary pt-gutter-sm flex justify-between font-mono text-mono-lg tabular-nums">
            <span>Remaining</span>
            <span className={remainingBudget < 0 ? 'text-light-tertiary' : 'text-light-secondary'}>
              {formatINR(remainingBudget)}
            </span>
          </div>
        </div>
      </section>

      {/* 3-Column Broadsheet Front Page */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Column 1: Category Summary */}
        <section className="lg:col-span-4 flex flex-col gap-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant pb-gutter-lg lg:pb-0 lg:pr-gutter-xl">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md">I. Budget Summary</h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="font-mono text-label-md uppercase text-light-tertiary hover:underline cursor-pointer whitespace-nowrap"
            >
              Edit plan →
            </button>
          </div>
          <div className="flex flex-col divide-y divide-light-outline-variant border-y border-light-primary font-body text-body-md">
            {categoryEntries.length === 0 ? (
              <p className="py-gutter-md text-light-on-surface-variant">
                No categories planned yet. Open the Budget Planner to set up your allowance.
              </p>
            ) : (
              categoryEntries.map(([category, amount]) => (
                <div
                  key={category}
                  className="py-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <span>{category}</span>
                  <span className="font-mono tabular-nums font-medium">{formatINR(amount)}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Column 2: Recent Khata Tape */}
        <section className="lg:col-span-4 flex flex-col gap-gutter-md border-b lg:border-b-0 lg:border-r border-light-outline-variant pb-gutter-lg lg:pb-0 lg:pr-gutter-xl">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md">II. Recent Khata</h2>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="font-mono text-label-md uppercase text-light-tertiary hover:underline cursor-pointer whitespace-nowrap"
            >
              Log spend →
            </button>
          </div>
          <ul className="flex flex-col divide-y divide-light-outline-variant border-y border-light-primary font-mono text-mono-sm">
            {recentExpenses.length === 0 ? (
              <li className="py-gutter-md font-body text-body-md text-light-on-surface-variant">
                No spends logged yet. Record your first daily expense in the Expense Tracker.
              </li>
            ) : (
              recentExpenses.map((entry) => (
                <li
                  key={entry.id}
                  className="py-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <p className="font-body text-body-md font-medium text-light-on-surface truncate">
                      {entry.desc}
                    </p>
                    <p className="text-light-on-surface-variant">
                      {entry.category} • {entry.date}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold whitespace-nowrap">
                    {formatINR(entry.amount)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>

        {/* Column 3: Savings & Dispatch */}
        <section className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md">III. Goals &amp; Dispatch</h2>
            <button
              type="button"
              onClick={() => onNavigate('savings')}
              className="font-mono text-label-md uppercase text-light-tertiary hover:underline cursor-pointer whitespace-nowrap"
            >
              All goals →
            </button>
          </div>

          {featuredGoal ? (
            <div className="p-gutter-md border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-sm">
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <h3 className="font-headline text-title-lg">{featuredGoal.name}</h3>
                <span className="font-mono text-mono-md font-semibold text-light-secondary tabular-nums">
                  {goalPct}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-light-surface-container-high border border-light-primary">
                <div
                  className="h-full bg-light-secondary transition-all duration-200"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {formatINR(featuredGoal.saved)} saved of {formatINR(featuredGoal.target)}
              </p>
            </div>
          ) : (
            <div className="p-gutter-md border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-title-lg">No active savings goal</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Set a target for a laptop, trip, or emergency cushion to track steady monthly progress.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('savings')}
                className="self-start font-mono text-label-md uppercase text-light-primary underline cursor-pointer"
              >
                Add first goal →
              </button>
            </div>
          )}

          <article className="p-gutter-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
            <p className="font-mono text-label-md uppercase text-light-tertiary">
              Scam Watch • Featured Lesson
            </p>
            <h3 className="font-headline text-title-lg">
              Why receiving money on UPI never needs your PIN
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Entering a UPI PIN or approving a collect request always sends funds out. Read the 3-minute guide or test yourself in the 5-scenario simulator.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="self-start font-mono text-label-md uppercase text-light-primary underline cursor-pointer"
            >
              Open Money Skills →
            </button>
          </article>
        </section>
      </div>
    </>
  );
}
