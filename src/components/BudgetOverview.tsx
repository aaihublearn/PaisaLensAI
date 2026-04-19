import React from 'react';
import { CategoryBudget } from '../types';

interface BudgetOverviewProps {
  budgets: CategoryBudget[];
  formatCurrency: (amount: number) => string;
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({ budgets, formatCurrency }) => {
  const getCategoryName = (id: string) => {
    // Basic mapping for mock data names
    return id.charAt(0).toUpperCase() + id.slice(1);
  };

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', marginTop: 0 }}>Budget Allocation</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {budgets.map((budget) => {
          const percent = (budget.spent / budget.limit) * 100;
          const statusClass = percent > 90 ? 'danger' : percent > 75 ? 'warning' : '';
          
          return (
            <div key={budget.categoryId}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{getCategoryName(budget.categoryId)}</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                </span>
              </div>
              <div className="budget-bar">
                <div 
                  className={`budget-progress ${statusClass}`} 
                  style={{ width: `${Math.min(percent, 100)}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BudgetOverview;
