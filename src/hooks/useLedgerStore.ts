import { useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULT_LEDGER_STATE, STORAGE_KEY } from '../data/seedData';
import { ExpenseEntry, LedgerState, PaymentMethod, SavingsGoal } from '../types/ledger';
import { getTodayISO } from '../utils/format';

function normalizeState(raw: unknown): LedgerState {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_LEDGER_STATE;
  }
  const obj = raw as Partial<LedgerState>;
  const income = typeof obj.income === 'number' && Number.isFinite(obj.income) && obj.income >= 0
    ? obj.income
    : DEFAULT_LEDGER_STATE.income;

  const categories: Record<string, number> =
    obj.categories && typeof obj.categories === 'object' && !Array.isArray(obj.categories)
      ? Object.entries(obj.categories).reduce<Record<string, number>>((acc, [key, value]) => {
          const cleanKey = key.trim();
          const numericVal = Number(value);
          if (cleanKey && Number.isFinite(numericVal) && numericVal >= 0) {
            acc[cleanKey] = Math.round(numericVal);
          }
          return acc;
        }, {})
      : { ...DEFAULT_LEDGER_STATE.categories };

  const expenses: ExpenseEntry[] = Array.isArray(obj.expenses)
    ? obj.expenses
        .filter((e): e is ExpenseEntry => Boolean(e && typeof e === 'object' && typeof e.amount === 'number'))
        .map((e, idx) => ({
          id: typeof e.id === 'number' ? e.id : Date.now() + idx,
          amount: Math.max(0, Math.round(e.amount)),
          category: typeof e.category === 'string' && e.category.trim() ? e.category : 'Other',
          date: typeof e.date === 'string' && e.date ? e.date : getTodayISO(),
          desc: typeof e.desc === 'string' && e.desc.trim() ? e.desc.trim() : 'Untitled spend',
          method: e.method === 'Cash' || e.method === 'Card' || e.method === 'UPI' ? e.method : 'UPI',
          note: typeof e.note === 'string' ? e.note : undefined,
        }))
    : [...DEFAULT_LEDGER_STATE.expenses];

  const goals: SavingsGoal[] = Array.isArray(obj.goals)
    ? obj.goals
        .filter((g): g is SavingsGoal => Boolean(g && typeof g === 'object' && typeof g.name === 'string'))
        .map((g, idx) => ({
          id: typeof g.id === 'number' ? g.id : Date.now() + idx,
          name: g.name.trim() || 'Untitled Goal',
          target: Math.max(1, Math.round(Number(g.target) || 1000)),
          saved: Math.max(0, Math.round(Number(g.saved) || 0)),
          due: typeof g.due === 'string' && g.due.trim() ? g.due.trim() : 'Next Semester',
          purpose: typeof g.purpose === 'string' ? g.purpose : undefined,
          history: Array.isArray(g.history) ? g.history : [],
        }))
    : [...DEFAULT_LEDGER_STATE.goals];

  const skills =
    obj.skills && typeof obj.skills === 'object'
      ? {
          readGuides: Array.isArray(obj.skills.readGuides) ? obj.skills.readGuides : [],
          bestScore: typeof obj.skills.bestScore === 'number' ? obj.skills.bestScore : null,
          lastScore: typeof obj.skills.lastScore === 'number' ? obj.skills.lastScore : null,
          attempts: typeof obj.skills.attempts === 'number' ? obj.skills.attempts : 0,
        }
      : { ...DEFAULT_LEDGER_STATE.skills };

  return {
    income: Math.round(income),
    editionMonth:
      typeof obj.editionMonth === 'string' && obj.editionMonth.trim()
        ? obj.editionMonth.trim()
        : DEFAULT_LEDGER_STATE.editionMonth,
    categories,
    expenses,
    goals,
    skills,
  };
}

function loadInitialState(): LedgerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LEDGER_STATE;
    return normalizeState(JSON.parse(raw));
  } catch {
    return DEFAULT_LEDGER_STATE;
  }
}

export function useLedgerStore() {
  const [state, setState] = useState<LedgerState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode failures
    }
  }, [state]);

  const setIncome = useCallback((amount: number) => {
    const clean = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
    setState((prev) => ({ ...prev, income: clean }));
  }, []);

  const setCategoryBudget = useCallback((name: string, amount: number) => {
    const clean = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
    setState((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [name]: clean,
      },
    }));
  }, []);

  const addCategory = useCallback((name: string, amount: number) => {
    const cleanName = name.trim();
    if (!cleanName) return false;
    const cleanAmount = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
    let added = false;
    setState((prev) => {
      const exists = Object.keys(prev.categories).some(
        (k) => k.toLowerCase() === cleanName.toLowerCase()
      );
      if (exists) return prev;
      added = true;
      return {
        ...prev,
        categories: {
          ...prev.categories,
          [cleanName]: cleanAmount,
        },
      };
    });
    return added;
  }, []);

  const deleteCategory = useCallback((name: string) => {
    setState((prev) => {
      const next = { ...prev.categories };
      delete next[name];
      return { ...prev, categories: next };
    });
  }, []);

  const applyStudentSplit = useCallback(() => {
    setState((prev) => {
      const inc = prev.income;
      return {
        ...prev,
        categories: {
          'Hostel & rent': Math.round((inc * 0.30) / 50) * 50,
          'Food & mess': Math.round((inc * 0.20) / 50) * 50,
          'Transport & metro': Math.round((inc * 0.06) / 50) * 50,
          'Study materials': Math.round((inc * 0.06) / 50) * 50,
          'Subscriptions': Math.round((inc * 0.04) / 50) * 50,
          'Social & chai': Math.round((inc * 0.14) / 50) * 50,
        },
      };
    });
  }, []);

  const addExpense = useCallback(
    (entry: {
      amount: number;
      category: string;
      date: string;
      desc: string;
      method: PaymentMethod;
      note?: string;
    }) => {
      const newEntry: ExpenseEntry = {
        id: Date.now(),
        amount: Math.max(1, Math.round(entry.amount)),
        category: entry.category,
        date: entry.date || getTodayISO(),
        desc: entry.desc.trim(),
        method: entry.method,
        note: entry.note?.trim() || undefined,
      };
      setState((prev) => ({
        ...prev,
        expenses: [newEntry, ...prev.expenses],
      }));
    },
    []
  );

  const updateExpense = useCallback((id: number, updates: Partial<Omit<ExpenseEntry, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((exp) =>
        exp.id === id
          ? {
              ...exp,
              ...updates,
              amount:
                updates.amount !== undefined
                  ? Math.max(1, Math.round(updates.amount))
                  : exp.amount,
            }
          : exp
      ),
    }));
  }, []);

  const deleteExpense = useCallback((id: number) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((exp) => exp.id !== id),
    }));
  }, []);

  const addGoal = useCallback(
    (goal: { name: string; target: number; saved: number; due: string; purpose?: string }) => {
      const initialSaved = Math.max(0, Math.round(goal.saved));
      const newGoal: SavingsGoal = {
        id: Date.now(),
        name: goal.name.trim(),
        target: Math.max(100, Math.round(goal.target)),
        saved: initialSaved,
        due: goal.due.trim() || 'March 2027',
        purpose: goal.purpose?.trim() || undefined,
        history:
          initialSaved > 0
            ? [{ id: Date.now() + 1, amount: initialSaved, date: getTodayISO(), note: 'Starting balance' }]
            : [],
      };
      setState((prev) => ({
        ...prev,
        goals: [...prev.goals, newGoal],
      }));
    },
    []
  );

  const adjustGoalSaved = useCallback((goalId: number, delta: number, note?: string) => {
    const cleanDelta = Math.round(delta);
    if (!cleanDelta) return;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const nextSaved = Math.max(0, g.saved + cleanDelta);
        const applied = nextSaved - g.saved;
        if (applied === 0) return g;
        const entry = {
          id: Date.now(),
          amount: applied,
          date: getTodayISO(),
          note: note?.trim() || (applied > 0 ? 'Manual deposit' : 'Manual withdrawal'),
        };
        return {
          ...g,
          saved: nextSaved,
          history: [entry, ...(g.history ?? [])].slice(0, 12),
        };
      }),
    }));
  }, []);

  const updateGoal = useCallback((goalId: number, updates: Partial<Omit<SavingsGoal, 'id' | 'history'>>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              ...updates,
              target: updates.target !== undefined ? Math.max(100, Math.round(updates.target)) : g.target,
              saved: updates.saved !== undefined ? Math.max(0, Math.round(updates.saved)) : g.saved,
            }
          : g
      ),
    }));
  }, []);

  const deleteGoal = useCallback((goalId: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  }, []);

  const toggleGuideRead = useCallback((guideId: string) => {
    setState((prev) => {
      const exists = prev.skills.readGuides.includes(guideId);
      const nextRead = exists
        ? prev.skills.readGuides.filter((id) => id !== guideId)
        : [...prev.skills.readGuides, guideId];
      return {
        ...prev,
        skills: {
          ...prev.skills,
          readGuides: nextRead,
        },
      };
    });
  }, []);

  const recordQuizScore = useCallback((score: number) => {
    setState((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        lastScore: score,
        bestScore: prev.skills.bestScore === null ? score : Math.max(prev.skills.bestScore, score),
        attempts: prev.skills.attempts + 1,
      },
    }));
  }, []);

  const importState = useCallback((jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText);
      const normalized = normalizeState(parsed);
      setState(normalized);
      return { ok: true, message: 'Ledger backup restored into your browser.' };
    } catch {
      return { ok: false, message: 'Could not read that file. Please choose a valid PocketPilot JSON backup.' };
    }
  }, []);

  const resetToDefault = useCallback(() => {
    setState(DEFAULT_LEDGER_STATE);
  }, []);

  const metrics = useMemo(() => {
    const plannedTotal = Object.values(state.categories).reduce((sum, val) => sum + val, 0);
    const recordedTotal = state.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remainingBudget = state.income - plannedTotal;
    const unspentAllowance = state.income - recordedTotal;

    const spentByCategory = state.expenses.reduce<Record<string, number>>((acc, exp) => {
      acc[exp.category] = (acc[exp.category] ?? 0) + exp.amount;
      return acc;
    }, {});

    return {
      plannedTotal,
      recordedTotal,
      remainingBudget,
      unspentAllowance,
      spentByCategory,
    };
  }, [state]);

  return {
    state,
    metrics,
    setIncome,
    setCategoryBudget,
    addCategory,
    deleteCategory,
    applyStudentSplit,
    addExpense,
    updateExpense,
    deleteExpense,
    addGoal,
    adjustGoalSaved,
    updateGoal,
    deleteGoal,
    toggleGuideRead,
    recordQuizScore,
    importState,
    resetToDefault,
  };
}
