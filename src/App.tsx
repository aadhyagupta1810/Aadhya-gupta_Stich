import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { HomeView } from './components/HomeView';
import { BudgetPlannerView } from './components/BudgetPlannerView';
import { ExpenseTrackerView } from './components/ExpenseTrackerView';
import { SavingsGoalsView } from './components/SavingsGoalsView';
import { MoneySkillsView } from './components/MoneySkillsView';
import { useLedgerStore } from './hooks/useLedgerStore';
import { PageId } from './types/ledger';

const VALID_PAGES: PageId[] = ['home', 'planner', 'expenses', 'savings', 'skills'];

function parseHashPage(): PageId {
  const hash = window.location.hash.replace('#/', '').replace('#', '').trim().toLowerCase();
  if (VALID_PAGES.includes(hash as PageId)) {
    return hash as PageId;
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(parseHashPage);
  const store = useLedgerStore();

  useEffect(() => {
    const onHashChange = () => setCurrentPage(parseHashPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  return (
    <Layout
      currentPage={currentPage}
      editionMonth={store.state.editionMonth}
      onNavigate={navigate}
    >
      {currentPage === 'home' && (
        <HomeView
          state={store.state}
          plannedTotal={store.metrics.plannedTotal}
          recordedTotal={store.metrics.recordedTotal}
          remainingBudget={store.metrics.remainingBudget}
          onNavigate={navigate}
        />
      )}

      {currentPage === 'planner' && (
        <BudgetPlannerView
          state={store.state}
          plannedTotal={store.metrics.plannedTotal}
          recordedTotal={store.metrics.recordedTotal}
          remainingBudget={store.metrics.remainingBudget}
          spentByCategory={store.metrics.spentByCategory}
          onSetIncome={store.setIncome}
          onSetCategoryBudget={store.setCategoryBudget}
          onAddCategory={store.addCategory}
          onDeleteCategory={store.deleteCategory}
          onApplyStudentSplit={store.applyStudentSplit}
          onImportState={store.importState}
          onResetDefault={store.resetToDefault}
          onNavigate={navigate}
        />
      )}

      {currentPage === 'expenses' && (
        <ExpenseTrackerView
          state={store.state}
          plannedTotal={store.metrics.plannedTotal}
          recordedTotal={store.metrics.recordedTotal}
          spentByCategory={store.metrics.spentByCategory}
          onAddExpense={store.addExpense}
          onUpdateExpense={store.updateExpense}
          onDeleteExpense={store.deleteExpense}
        />
      )}

      {currentPage === 'savings' && (
        <SavingsGoalsView
          state={store.state}
          onAddGoal={store.addGoal}
          onAdjustGoalSaved={store.adjustGoalSaved}
          onDeleteGoal={store.deleteGoal}
        />
      )}

      {currentPage === 'skills' && (
        <MoneySkillsView
          state={store.state}
          onToggleGuideRead={store.toggleGuideRead}
          onRecordQuizScore={store.recordQuizScore}
        />
      )}
    </Layout>
  );
}
