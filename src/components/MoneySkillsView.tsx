import { useState } from 'react';
import { Check, BookOpen, ShieldCheck, ShieldAlert, RotateCcw } from 'lucide-react';
import { MONEY_GUIDES, SCAM_SCENARIOS } from '../data/seedData';
import { LedgerState } from '../types/ledger';
import { formatINR } from '../utils/format';

interface MoneySkillsViewProps {
  state: LedgerState;
  onToggleGuideRead: (guideId: string) => void;
  onRecordQuizScore: (score: number) => void;
}

export function MoneySkillsView({
  state,
  onToggleGuideRead,
  onRecordQuizScore,
}: MoneySkillsViewProps) {
  const [activeTab, setActiveTab] = useState<'guides' | 'simulator'>('guides');
  const [selectedGuideId, setSelectedGuideId] = useState(MONEY_GUIDES[0].id);
  const [dailySpend, setDailySpend] = useState(80);

  // Simulator state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [quizComplete, setQuizComplete] = useState(false);

  const selectedGuide =
    MONEY_GUIDES.find((g) => g.id === selectedGuideId) ?? MONEY_GUIDES[0];
  const isRead = state.skills.readGuides.includes(selectedGuide.id);

  const currentScenario = SCAM_SCENARIOS[scenarioIdx];
  const chosenOption = currentScenario.options.find((opt) => opt.id === selectedOptionId);
  const totalScore = Object.values(answers).filter(Boolean).length;

  const monthlyLeak = dailySpend * 30;
  const semesterLeak = dailySpend * 150;
  const yearlyLeak = dailySpend * 365;
  const allowanceShare =
    state.income > 0 ? Math.round((monthlyLeak / state.income) * 100) : 0;

  const handleSelectOption = (optionId: string, isSafe: boolean) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(optionId);
    setAnswers((prev) => ({ ...prev, [currentScenario.id]: isSafe }));
  };

  const handleNextScenario = () => {
    if (scenarioIdx < SCAM_SCENARIOS.length - 1) {
      setScenarioIdx((prev) => prev + 1);
      setSelectedOptionId(null);
    } else {
      const finalScore = Object.values(answers).filter(Boolean).length;
      onRecordQuizScore(finalScore);
      setQuizComplete(true);
    }
  };

  const handleRestartSimulator = () => {
    setScenarioIdx(0);
    setSelectedOptionId(null);
    setAnswers({});
    setQuizComplete(false);
  };

  const selectNextGuide = () => {
    const idx = MONEY_GUIDES.findIndex((g) => g.id === selectedGuide.id);
    const next = MONEY_GUIDES[(idx + 1) % MONEY_GUIDES.length];
    setSelectedGuideId(next.id);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header & Progress */}
      <section className="border-b border-light-outline-variant pb-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <p className="font-mono text-label-md uppercase text-light-tertiary">
              Section IV • Scam Watch &amp; Guides
            </p>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              Money Skills Desk
            </h1>
            <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
              Short student field guides on UPI safety, micro-spends, and banking hygiene, paired with a 5-scenario scam simulator.
            </p>
          </div>

          <div className="flex items-center border border-light-primary self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('guides')}
              className={`px-gutter-md py-gutter-sm min-h-[44px] font-mono text-label-md uppercase cursor-pointer whitespace-nowrap transition-colors ${
                activeTab === 'guides'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-bright text-light-on-surface hover:bg-light-surface-container-high'
              }`}
            >
              Field Guides ({MONEY_GUIDES.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`px-gutter-md py-gutter-sm min-h-[44px] font-mono text-label-md uppercase cursor-pointer whitespace-nowrap transition-colors border-l border-light-primary ${
                activeTab === 'simulator'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-bright text-light-on-surface hover:bg-light-surface-container-high'
              }`}
            >
              5-Scenario Simulator
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 border-y-2 border-light-primary divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant">
          <div className="py-gutter-md sm:pr-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Guides Completed
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {state.skills.readGuides.length} / {MONEY_GUIDES.length}
            </p>
          </div>
          <div className="py-gutter-md sm:px-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Simulator Best Score
            </p>
            <p className="font-mono text-mono-lg tabular-nums text-light-secondary mt-gutter-xs">
              {state.skills.bestScore !== null ? `${state.skills.bestScore} / 5` : 'Not taken'}
            </p>
          </div>
          <div className="py-gutter-md sm:pl-gutter-lg">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Practice Runs
            </p>
            <p className="font-mono text-mono-lg tabular-nums mt-gutter-xs">
              {state.skills.attempts}
            </p>
          </div>
        </div>
      </section>

      {activeTab === 'guides' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          {/* Index Rail */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-sm">
            <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
              Reading Index
            </p>
            <ul className="border-y-2 border-light-primary divide-y divide-light-outline-variant">
              {MONEY_GUIDES.map((guide, i) => {
                const active = guide.id === selectedGuide.id;
                const read = state.skills.readGuides.includes(guide.id);
                return (
                  <li key={guide.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedGuideId(guide.id)}
                      className={`w-full text-left py-gutter-md px-gutter-sm flex flex-col gap-gutter-xs cursor-pointer transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'hover:bg-light-surface-container-low text-light-on-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-sm font-mono text-label-sm uppercase">
                        <span
                          className={
                            active ? 'text-light-on-primary/80' : 'text-light-on-surface-variant'
                          }
                        >
                          0{i + 1} • {guide.readTime}
                        </span>
                        {read && (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              active ? 'text-light-on-primary' : 'text-light-secondary'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Read
                          </span>
                        )}
                      </div>
                      <span className="font-headline text-title-md">{guide.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-gutter-md p-gutter-md border border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-sm">
              <p className="font-mono text-label-sm uppercase text-light-tertiary">
                Practical Drill
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Finished reading? Test your instincts against 5 realistic student UPI and SMS traps.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('simulator')}
                className="self-start font-mono text-label-md uppercase text-light-primary underline cursor-pointer"
              >
                Open 5-Scenario Simulator →
              </button>
            </div>
          </aside>

          {/* Editorial Essay View */}
          <article className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <header className="border-b border-light-outline-variant pb-gutter-md flex flex-col gap-gutter-sm">
              <p className="font-mono text-label-md uppercase text-light-tertiary">
                {selectedGuide.kicker} • {selectedGuide.readTime}
              </p>
              <h2 className="font-headline text-headline-lg text-balance text-light-on-surface">
                {selectedGuide.title}
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
                {selectedGuide.summary}
              </p>
            </header>

            <div className="p-gutter-md border border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-xs">
              <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                Key Takeaways
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
                {selectedGuide.takeaways.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-gutter-lg max-w-prose">
              {selectedGuide.sections.map((sec) => (
                <section key={sec.heading} className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    {sec.heading}
                  </h3>
                  <p className="font-body text-body-lg leading-relaxed text-light-on-surface-variant">
                    {sec.body}
                  </p>
                </section>
              ))}
            </div>

            {/* Interactive Chai / Micro-Spend Leak Calculator */}
            {selectedGuide.hasChaiCalculator && (
              <section className="p-gutter-lg border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
                  <h3 className="font-headline text-title-lg">
                    Daily Micro-Spend Calculator
                  </h3>
                  <span className="font-mono text-mono-lg tabular-nums text-light-tertiary">
                    {formatINR(dailySpend)} / day
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Daily micro-spend amount in rupees"
                  className="ledger-slider w-full"
                  min={20}
                  max={400}
                  step={10}
                  value={dailySpend}
                  onChange={(e) => setDailySpend(Number(e.target.value))}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
                  <div>
                    <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                      30 Days (Monthly)
                    </p>
                    <p className="font-mono text-mono-lg tabular-nums mt-1">
                      {formatINR(monthlyLeak)}
                    </p>
                    <p className="font-mono text-label-sm text-light-on-surface-variant">
                      {allowanceShare}% of your allowance
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                      1 Semester (5 Months)
                    </p>
                    <p className="font-mono text-mono-lg tabular-nums mt-1">
                      {formatINR(semesterLeak)}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                      1 Full Year
                    </p>
                    <p className="font-mono text-mono-lg tabular-nums text-light-tertiary mt-1">
                      {formatINR(yearlyLeak)}
                    </p>
                  </div>
                </div>
              </section>
            )}

            <div className="border-t border-light-outline-variant pt-gutter-md flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => onToggleGuideRead(selectedGuide.id)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[44px] font-mono text-label-lg uppercase cursor-pointer transition-colors ${
                  isRead
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'bg-light-primary text-light-on-primary hover:opacity-90'
                }`}
              >
                {isRead ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Marked as Read
                  </>
                ) : (
                  <>
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    Mark Guide Read
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={selectNextGuide}
                className="px-gutter-lg py-gutter-sm min-h-[44px] border border-light-primary bg-light-surface-bright font-mono text-label-lg uppercase hover:bg-light-surface-container-high cursor-pointer"
              >
                Next Guide →
              </button>
            </div>
          </article>
        </div>
      ) : (
        /* 5-Scenario Scam Simulator */
        <section className="max-w-3xl w-full flex flex-col gap-gutter-lg">
          {!quizComplete ? (
            <>
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between font-mono text-label-md uppercase text-light-on-surface-variant">
                  <span>
                    Scenario {scenarioIdx + 1} of {SCAM_SCENARIOS.length}
                  </span>
                  <span className="tabular-nums">Score so far: {totalScore}</span>
                </div>
                <div className="w-full h-2.5 bg-light-surface-container-high border border-light-primary">
                  <div
                    className="h-full bg-light-primary transition-all duration-200"
                    style={{
                      width: `${Math.round(((scenarioIdx + (selectedOptionId ? 1 : 0)) / SCAM_SCENARIOS.length) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <article className="p-gutter-lg border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md">
                <div>
                  <p className="font-mono text-label-sm uppercase text-light-tertiary">
                    {currentScenario.channel}
                  </p>
                  <h2 className="font-headline text-headline-md mt-gutter-xs">
                    {currentScenario.title}
                  </h2>
                  <p className="font-body text-body-lg text-light-on-surface-variant mt-gutter-xs">
                    {currentScenario.situation}
                  </p>
                </div>

                <blockquote className="p-gutter-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md text-light-on-surface">
                  {currentScenario.messagePreview}
                </blockquote>

                <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                  <p className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                    What would you do?
                  </p>
                  {currentScenario.options.map((opt) => {
                    const isPicked = selectedOptionId === opt.id;
                    const showResult = selectedOptionId !== null;
                    let cls =
                      'border-light-primary bg-light-surface-bright text-light-on-surface hover:bg-light-surface-container-high';
                    if (showResult) {
                      if (opt.isSafe) {
                        cls =
                          'border-light-secondary bg-light-secondary-container text-light-on-secondary-container';
                      } else if (isPicked && !opt.isSafe) {
                        cls =
                          'border-light-tertiary bg-light-tertiary-container text-light-on-tertiary-container';
                      } else {
                        cls =
                          'border-light-outline-variant bg-light-surface-container text-light-on-surface-variant opacity-75';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={showResult}
                        onClick={() => handleSelectOption(opt.id, opt.isSafe)}
                        className={`w-full text-left px-gutter-md py-gutter-sm min-h-[48px] border font-body text-body-md transition-colors ${
                          showResult ? 'cursor-default' : 'cursor-pointer'
                        } ${cls}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {chosenOption && (
                  <div
                    className={`p-gutter-md border flex flex-col gap-gutter-xs ${
                      chosenOption.isSafe
                        ? 'border-light-secondary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-tertiary bg-light-tertiary-container text-light-on-tertiary-container'
                    }`}
                  >
                    <p className="inline-flex items-center gap-gutter-xs font-mono text-label-md uppercase font-semibold">
                      {chosenOption.isSafe ? (
                        <>
                          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                          Safe Decision
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                          Scam Trap
                        </>
                      )}
                    </p>
                    <p className="font-body text-body-md">{chosenOption.feedback}</p>
                    <p className="font-mono text-label-sm mt-gutter-xs">
                      Rule: {currentScenario.ruleToRemember}
                    </p>
                  </div>
                )}

                {selectedOptionId && (
                  <div className="pt-gutter-xs flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextScenario}
                      className="px-gutter-lg py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase hover:opacity-90 cursor-pointer"
                    >
                      {scenarioIdx < SCAM_SCENARIOS.length - 1
                        ? 'Next Scenario →'
                        : 'See Final Score →'}
                    </button>
                  </div>
                )}
              </article>
            </>
          ) : (
            <div className="p-gutter-xl border-2 border-light-primary bg-light-surface-container-low flex flex-col gap-gutter-md">
              <p className="font-mono text-label-md uppercase text-light-tertiary">
                Simulation Complete
              </p>
              <h2 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
                You spotted {totalScore} out of {SCAM_SCENARIOS.length} traps.
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
                {totalScore === SCAM_SCENARIOS.length
                  ? 'Sharp instincts. You recognized every fake QR request, spoofed classmate alert, and OTP bait cleanly.'
                  : totalScore >= 3
                  ? 'Solid awareness. Review the rule notes below and keep that pause-before-PIN habit active whenever money requests feel urgent.'
                  : 'Good thing you practiced here first. Read the UPI PIN Safety field guide and try the 5 scenarios again to build reflex memory.'}
              </p>

              <ul className="border-y border-light-primary divide-y divide-light-outline-variant">
                {SCAM_SCENARIOS.map((sc) => {
                  const passed = answers[sc.id];
                  return (
                    <li
                      key={sc.id}
                      className="py-gutter-sm flex flex-wrap items-baseline justify-between gap-gutter-sm"
                    >
                      <div>
                        <p className="font-body text-body-md font-medium">{sc.title}</p>
                        <p className="font-mono text-label-sm text-light-on-surface-variant">
                          {sc.ruleToRemember}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-label-sm uppercase font-semibold ${
                          passed ? 'text-light-secondary' : 'text-light-tertiary'
                        }`}
                      >
                        {passed ? 'Passed' : 'Missed'}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-wrap gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleRestartSimulator}
                  className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[44px] bg-light-primary text-light-on-primary font-mono text-label-lg uppercase hover:opacity-90 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Retake Simulator
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('guides')}
                  className="px-gutter-lg py-gutter-sm min-h-[44px] border border-light-primary bg-light-surface-bright font-mono text-label-lg uppercase hover:bg-light-surface-container-high cursor-pointer"
                >
                  Back to Field Guides
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
