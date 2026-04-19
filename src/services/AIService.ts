import { Transaction, TransactionCategory, Insight, CategoryBudget, Category } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'exp', name: 'Expenses' },
  { id: 'inc', name: 'Income' },
  { id: 'food', name: 'Food', parentId: 'exp' },
  { id: 'groceries', name: 'Groceries', parentId: 'food' },
  { id: 'dining', name: 'Dining Out', parentId: 'food' },
  { id: 'transport', name: 'Transport', parentId: 'exp' },
  { id: 'fuel', name: 'Fuel', parentId: 'transport' },
  { id: 'public-transport', name: 'Public Transport', parentId: 'transport' },
  { id: 'bills', name: 'Bills', parentId: 'exp' },
  { id: 'utilities', name: 'Utilities', parentId: 'bills' },
  { id: 'subscriptions', name: 'Subscriptions', parentId: 'bills' },
  { id: 'rent', name: 'Rent', parentId: 'exp' },
  { id: 'shopping', name: 'Shopping', parentId: 'exp' },
  { id: 'entertainment', name: 'Entertainment', parentId: 'exp' },
  { id: 'salary', name: 'Salary', parentId: 'inc' },
  { id: 'other', name: 'Other', parentId: 'exp' },
];

export const mockTransactions: Transaction[] = [
  // { id: '1', description: 'Netflix Subscription', amount: -15.99, date: '2026-04-15', categoryId: 'subscriptions', isAIProcessed: true },
  // { id: '2', description: 'Starbucks Coffee', amount: -5.50, date: '2026-04-14', categoryId: 'dining', isAIProcessed: true },
  // { id: '3', description: 'Amazon Shopping', amount: -120.00, date: '2026-04-13', categoryId: 'shopping', isAIProcessed: true },
  // { id: '4', description: 'Salary Deposit', amount: 5000.00, date: '2026-04-01', categoryId: 'salary', isAIProcessed: true },
  // { id: '5', description: 'Uber Ride', amount: -22.40, date: '2026-04-12', categoryId: 'public-transport', isAIProcessed: true },
  // { id: '6', description: 'Grocery Store', amount: -85.20, date: '2026-04-11', categoryId: 'groceries', isAIProcessed: true },
  // { id: '7', description: 'Monthly Rent', amount: -1500.00, date: '2026-04-01', categoryId: 'rent', isAIProcessed: true },
  // { id: '8', description: 'Electric Bill', amount: -95.00, date: '2026-04-05', categoryId: 'utilities', isAIProcessed: true },
  // { id: '9', description: 'Movie Theater', amount: -30.00, date: '2026-04-10', categoryId: 'entertainment', isAIProcessed: true },
  // { id: '10', description: 'Amazon Shopping', amount: -450.00, date: '2026-04-16', categoryId: 'shopping', isAIProcessed: true, anomalyDetected: 'High spend detected' },
];

export const mockBudgets: CategoryBudget[] = [
  { categoryId: 'food', spent: 450, limit: 600 },
  { categoryId: 'shopping', spent: 570, limit: 500 },
  { categoryId: 'transport', spent: 120, limit: 200 },
  { categoryId: 'entertainment', spent: 80, limit: 150 },
  { categoryId: 'bills', spent: 110, limit: 150 },
];

export const AIService = {
  categorize(description: string): TransactionCategory {
    const desc = description.toLowerCase();
    if (desc.includes('netflix')) return 'subscriptions';
    if (desc.includes('electric') || desc.includes('bill')) return 'utilities';
    if (desc.includes('starbucks') || desc.includes('coffee')) return 'dining';
    if (desc.includes('grocery') || desc.includes('super market')) return 'groceries';
    if (desc.includes('amazon') || desc.includes('shopping')) return 'shopping';
    if (desc.includes('uber') || desc.includes('auto')) return 'public-transport';
    if (desc.includes('salary')) return 'salary';
    if (desc.includes('rent')) return 'rent';
    if (desc.includes('movie') || desc.includes('cinema')) return 'entertainment';
    return 'other';
  },

  getInsights(transactions: Transaction[]): Insight[] {
    const insights: Insight[] = [];
    
    // Anomaly detection
    const anomalies = transactions.filter(t => t.anomalyDetected);
    anomalies.forEach(a => {
      insights.push({
        id: `anomaly-${a.id}`,
        title: 'Unusual Spending',
        description: `${a.anomalyDetected} at ${a.description}.`,
        type: 'alert',
        impact: `Amount: ${Math.abs(a.amount).toFixed(2)}`
      });
    });

    // Patterns - need to aggregate for 'food' which is a parent
    const foodCategories = ['food', 'groceries', 'dining'];
    const foodSpend = transactions
      .filter(t => foodCategories.includes(t.categoryId))
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    if (foodSpend > 400) {
      insights.push({
        id: 'food-pattern',
        title: 'Dining Insight',
        description: 'Your food spending is up by 15% this month compared to your average.',
        type: 'info',
        impact: 'Recommendation: Home cooking'
      });
    }

    insights.push({
      id: 'sub-save',
      title: 'Subscription Optimization',
      description: 'You have 3 active video subscriptions. Switch to annual plans to save more per year.',
      type: 'saving',
      impact: 'Potential Savings'
    });

    return insights;
  }
};
