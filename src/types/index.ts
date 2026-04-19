export interface CategoryRule {
  id: string;
  keyword: string;
  categoryId: string;
}

export interface Category {
  id: string;
  name: string;
  parentId?: string;
}

export type TransactionCategory = string; // This will now represent categoryId

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  categoryId: string;
  isAIProcessed: boolean;
  anomalyDetected?: string;
  balance?: number;
}

export interface CategoryBudget {
  categoryId: string;
  spent: number;
  limit: number;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  type: 'saving' | 'alert' | 'info';
  impact?: string;
}

export interface DashboardStats {
  totalBalance: number;
  monthlySpend: number;
  monthlySavings: number;
  topCategoryId: string;
}
