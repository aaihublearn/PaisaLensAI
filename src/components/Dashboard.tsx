import React, { useMemo } from 'react';
import StatCard from './StatCard';
import TransactionList from './TransactionList';
import BankStatementUpload from './BankStatementUpload';
import TopCategories from './TopCategories';
import CategoryRuleManager from './CategoryRuleManager';
import CategoryManager from './CategoryManager';
import { AIService } from '../services/AIService';
import { Transaction, Category, CategoryRule } from '../types';
import { List } from 'lucide-react';

interface DashboardProps {
  viewOnlySetup?: boolean;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  rules: CategoryRule[];
  setRules: React.Dispatch<React.SetStateAction<CategoryRule[]>>;
  currency: string;
  setCurrency: (c: string) => void;
  formatCurrency: (amount: number) => string;
}

const Dashboard: React.FC<DashboardProps> = ({
  viewOnlySetup = false,
  transactions,
  setTransactions,
  categories,
  setCategories,
  rules,
  setRules,
  currency,
  setCurrency,
  formatCurrency
}) => {
  const stats = useMemo(() => {
    const sortedByDate = [...transactions].sort((a, b) => 
      new Date(b.date.replace(/-/g, '/')).getTime() - new Date(a.date.replace(/-/g, '/')).getTime()
    );
    
    const latestWithBalance = sortedByDate.find(t => t.balance !== undefined);
    const totalBalance = (latestWithBalance?.balance !== undefined) 
      ? latestWithBalance.balance 
      : transactions.reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = Math.abs(transactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0));

    return {
      totalBalance,
      totalIncome,
      totalExpense
    };
  }, [transactions]);

  const handleUpload = (newTransactions: Transaction[]) => {
    const processed = newTransactions.map(t => {
      let matchedId = t.categoryId;
      for (const rule of rules) {
        if (t.description.toLowerCase().includes(rule.keyword.toLowerCase())) {
          matchedId = rule.categoryId;
          break;
        }
      }
      return { ...t, categoryId: matchedId };
    });

    setTransactions(prev => {
      const uniqueNew = processed.filter(newT => 
        !prev.some(oldT => 
          oldT.date === newT.date && 
          oldT.description === newT.description && 
          oldT.amount === newT.amount
        )
      );
      return [...uniqueNew, ...prev];
    });
  };

  const handleUpdateCategory = (ids: string[], newCategoryId: string) => {
    setTransactions(prev => prev.map(t => 
      ids.includes(t.id) ? { ...t, categoryId: newCategoryId, isAIProcessed: false } : t
    ));
  };

  const handleApplyRule = (keyword: string, categoryId: string) => {
    const newRule: CategoryRule = {
      id: Date.now().toString(),
      keyword,
      categoryId
    };
    setRules(prev => [...prev, newRule]);
    
    setTransactions(prev => prev.map(t => 
      t.description.toLowerCase().includes(keyword.toLowerCase()) 
        ? { ...t, categoryId, isAIProcessed: false } 
        : t
    ));
  };

  const handleRemoveRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
  };

  const handleAddCategory = (name: string, parentId?: string) => {
    const newCat: Category = {
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      parentId
    };
    setCategories(prev => [...prev, newCat]);
  };

  const handleRemoveCategory = (idToRemove: string) => {
    setCategories(prev => prev.filter(c => c.id !== idToRemove));
    setTransactions(prev => prev.map(t => 
      t.categoryId === idToRemove ? { ...t, categoryId: 'other' } : t
    ));
  };

  if (viewOnlySetup) {
    return (
      <div className="main-content">
        <header style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, marginBottom: '0.5rem' }}>Import & Setup</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Configure your categories and upload your financial data.</p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <BankStatementUpload onUpload={handleUpload} />
            <CategoryRuleManager 
              categories={categories} 
              rules={rules}
              onApplyRule={handleApplyRule} 
              onRemoveRule={handleRemoveRule}
            />
          </div>
          <div>
            <CategoryManager 
              categories={categories} 
              onAddCategory={handleAddCategory} 
              onRemoveCategory={handleRemoveCategory} 
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, marginBottom: '0.5rem' }}>Financial Overview</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Manage your expenses with Lens AI precision.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Currency:</span>
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              style={{ 
                background: 'var(--bg-secondary)', 
                color: 'white', 
                border: '1px solid var(--card-border)', 
                borderRadius: '0.5rem', 
                padding: '0.4rem 0.6rem',
                fontSize: '0.875rem',
                cursor: 'pointer'
              }}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
            </select>
          </div>
        </div>
      </header>

      {/* Primary Stats */}
      <div className="grid" style={{ marginBottom: '2rem' }}>
        <StatCard label="Total Balance" value={formatCurrency(stats.totalBalance)} />
        <StatCard label="Total Income" value={formatCurrency(stats.totalIncome)} />
        <StatCard label="Total Expense" value={formatCurrency(stats.totalExpense)} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <section>
          <TopCategories transactions={transactions} categories={categories} formatCurrency={formatCurrency} />
        </section>

        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <List size={18} color="var(--accent)" />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0 }}>Transaction Ledger</h2>
          </div>
          <TransactionList 
            transactions={transactions} 
            categories={categories}
            onUpdateCategory={handleUpdateCategory} 
            formatCurrency={formatCurrency}
          />
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
