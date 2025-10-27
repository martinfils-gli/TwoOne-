// Personal Bank Advanced System: Income, Savings, Expenses, Overview with Accountant & Audit

// --------------------
// Core Models
// --------------------

export type TransactionType = 'income' | 'expense' | 'saving' | 'investment' | 'retirement' | 'personal';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
}

export interface Goal {
  id: string;
  name: string;
  category: 'emergency' | 'retirement' | 'travel' | 'education' | 'custom';
  targetAmount: number;
  currentAmount: number;
}

export interface AccountSummary {
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  netBalance: number;
  savingsRate: number;
}

export interface AuditReport extends AccountSummary {
  topSpendingCategory: string;
  emergencyFundStatus: string;
}

// --------------------
// Core Accounting & Audit
// --------------------

export class PersonalBankCore {
  transactions: Transaction[] = [];
  goals: Goal[] = [];

  constructor(transactions: Transaction[] = [], goals: Goal[] = []) {
    this.transactions = transactions;
    this.goals = goals;
  }

  addTransaction(tx: Transaction) {
    this.transactions.push(tx);
  }

  addGoal(goal: Goal) {
    this.goals.push(goal);
  }

  updateGoal(id: string, amount: number) {
    const g = this.goals.find(g => g.id === id);
    if (g) g.currentAmount = Math.max(0, g.currentAmount + amount);
  }

  generateSummary(): AccountSummary {
    const totalIncome = this.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const totalExpenses = this.transactions.filter(t => t.type === 'expense' || t.type === 'personal').reduce((a, b) => a + b.amount, 0);
    const totalSavings = this.transactions.filter(t => t.type === 'saving').reduce((a, b) => a + b.amount, 0);
    const netBalance = totalIncome - (totalExpenses + totalSavings);
    const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;

    return { totalIncome, totalExpenses, totalSavings, netBalance, savingsRate };
  }

  generateAudit(): AuditReport {
    const summary = this.generateSummary();
    const expenseMap: Record<string, number> = {};
    this.transactions.filter(t => t.type === 'expense' || t.type === 'personal').forEach(t => {
      expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount;
    });
    const topSpendingCategory = Object.entries(expenseMap).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    const emergencyGoal = this.goals.find(g => g.category === 'emergency');
    const emergencyFundStatus = emergencyGoal
      ? `${emergencyGoal.currentAmount} / ${emergencyGoal.targetAmount} (${((emergencyGoal.currentAmount / emergencyGoal.targetAmount) * 100).toFixed(1)}%)`
      : 'No emergency fund set';

    return { ...summary, topSpendingCategory, emergencyFundStatus };
  }
}

// --------------------
// Disaster & Recovery Module
// --------------------

export class DisasterSimulator {
  static simulate(core: PersonalBankCore, monthsAhead = 6, disasterFactor = 0.5) {
    const simulation = [];
    let balance = core.generateSummary().netBalance;
    const monthlyIncome = core.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const monthlyExpenses = core.transactions.filter(t => t.type === 'expense' || t.type === 'personal').reduce((a, b) => a + b.amount, 0);

    for (let i = 1; i <= monthsAhead; i++) {
      const reducedIncome = monthlyIncome * (1 - disasterFactor);
      const increasedExpenses = monthlyExpenses * (1 + disasterFactor / 2);
      balance += reducedIncome - increasedExpenses;
      simulation.push({ month: i, balance: Math.max(0, balance), income: reducedIncome, expenses: increasedExpenses });
    }
    return simulation;
  }

  static recoveryPlan(core: PersonalBankCore, targetSavings: number, monthsAhead = 12) {
    const plan = [];
    const currentBalance = core.generateSummary().netBalance;
    const monthlyIncome = core.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const monthlyExpenses = core.transactions.filter(t => t.type === 'expense' || t.type === 'personal').reduce((a, b) => a + b.amount, 0);
    const monthlySavingsTarget = Math.max(0, targetSavings - currentBalance) / monthsAhead;

    for (let i = 1; i <= monthsAhead; i++) {
      const saved = Math.min(monthlyIncome - monthlyExpenses, monthlySavingsTarget);
      plan.push({ month: i, projectedIncome: monthlyIncome, projectedExpenses: monthlyExpenses, saveThisMonth: saved });
    }
    return plan;
  }
}
