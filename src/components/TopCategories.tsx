import React, { useMemo } from 'react';
import { Transaction, Category } from '../types';

interface TopCategoriesProps {
  transactions: Transaction[];
  categories: Category[];
  formatCurrency: (amount: number) => string;
}

const TopCategories: React.FC<TopCategoriesProps> = ({ transactions, categories, formatCurrency }) => {
  const getAggregatedData = (isExpense: boolean) => {
    const filtered = transactions.filter(t => isExpense ? t.amount < 0 : t.amount > 0);
    const total = Math.abs(filtered.reduce((sum, t) => sum + t.amount, 0));
    
    const categoryMap: Record<string, number> = {};
    
    filtered.forEach(t => {
      // Leaf level aggregation as requested
      const targetCategoryId = t.categoryId;
      categoryMap[targetCategoryId] = (categoryMap[targetCategoryId] || 0) + Math.abs(t.amount);
    });

    return Object.entries(categoryMap)
      .map(([id, amount]) => ({
        id,
        name: categories.find(c => c.id === id)?.name || id,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3); // Showing top 3 for each to save space on dashboard
  };

  const topExpenses = useMemo(() => getAggregatedData(true), [transactions, categories]);
  const topIncome = useMemo(() => getAggregatedData(false), [transactions, categories]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
      {/* Top Expenses */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0 }}>Top Expenses</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {topExpenses.map((cat) => (
            <div key={cat.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '0.75rem',
                    backgroundColor: 'var(--bg-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.125rem',
                    flexShrink: 0
                  }}>
                    {getEmojiForCategory(cat.id)}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{cat.percentage.toFixed(0)}% of expenses</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.875rem', marginTop: '0.25rem', color: 'var(--error)' }}>
                  {formatCurrency(cat.amount)}
                </div>
              </div>
              <div className="budget-bar" style={{ height: '6px' }}>
                <div 
                  className="budget-progress" 
                  style={{ 
                    width: `${cat.percentage}%`,
                    backgroundColor: '#ef4444'
                  }}
                ></div>
              </div>
            </div>
          ))}
          {topExpenses.length === 0 && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>No expenses found.</p>}
        </div>
      </div>

      {/* Top Income */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0 }}>Top Income Sources</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {topIncome.map((cat) => (
            <div key={cat.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '0.75rem',
                    backgroundColor: 'var(--bg-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.125rem',
                    flexShrink: 0
                  }}>
                    💰
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{cat.percentage.toFixed(0)}% of income</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.875rem', marginTop: '0.25rem', color: 'var(--success)' }}>
                  {formatCurrency(cat.amount)}
                </div>
              </div>
              <div className="budget-bar" style={{ height: '6px' }}>
                <div 
                  className="budget-progress" 
                  style={{ 
                    width: `${cat.percentage}%`,
                    backgroundColor: '#10b981'
                  }}
                ></div>
              </div>
            </div>
          ))}
          {topIncome.length === 0 && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>No income found.</p>}
        </div>
      </div>
    </div>
  );
};

const getEmojiForCategory = (id: string) => {
  if (id.includes('food')) return '🍔';
  if (id.includes('shopping')) return '🛍️';
  if (id.includes('transport')) return '🚗';
  if (id.includes('entertainment')) return '🎬';
  if (id.includes('bills')) return '📄';
  if (id.includes('rent')) return '🏠';
  if (id.includes('salary')) return '💰';
  return '📦';
};

export default TopCategories;
