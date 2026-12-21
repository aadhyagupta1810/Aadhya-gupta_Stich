export type PageId = 'home' | 'planner' | 'expenses' | 'savings' | 'skills';

export type PaymentMethod = 'UPI' | 'Cash' | 'Card';

export interface ExpenseEntry {
  id: number;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  desc: string;
  method?: PaymentMethod;
  note?: string;
}

export interface GoalContribution {
  id: number;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface SavingsGoal {
  id: number;
  name: string;
  target: number;
  saved: number;
  due: string;
  purpose?: string;
  history?: GoalContribution[];
}

export interface SkillsProgress {
  readGuides: string[];
  bestScore: number | null;
  lastScore: number | null;
  attempts: number;
}

export interface LedgerState {
  income: number;
  editionMonth: string;
  categories: Record<string, number>;
  expenses: ExpenseEntry[];
  goals: SavingsGoal[];
  skills: SkillsProgress;
}

export interface MoneyGuide {
  id: string;
  kicker: string;
  title: string;
  readTime: string;
  summary: string;
  takeaways: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  hasChaiCalculator?: boolean;
}

export interface ScamScenario {
  id: number;
  channel: string;
  title: string;
  situation: string;
  messagePreview: string;
  options: {
    id: string;
    label: string;
    isSafe: boolean;
    feedback: string;
  }[];
  ruleToRemember: string;
}
