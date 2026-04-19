import React, { useState, useMemo, useEffect } from 'react';
import { Transaction, Category, CategoryRule } from './types';
import { mockTransactions, INITIAL_CATEGORIES } from './services/AIService';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import InsightsView from './components/Insights';
import BudgetOverview from './components/BudgetOverview';
import { mockBudgets } from './services/AIService';
import './styles/theme.css';

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [rules, setRules] = useState<CategoryRule[]>([]);
  const [currency, setCurrency] = useState<string>(() => {
    try {
      return new Intl.NumberFormat().resolvedOptions().currency || 'USD';
    } catch (e) {
      return 'USD';
    }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return (
          <Dashboard 
            transactions={transactions}
            setTransactions={setTransactions}
            categories={categories}
            setCategories={setCategories}
            rules={rules}
            setRules={setRules}
            currency={currency}
            setCurrency={setCurrency}
            formatCurrency={formatCurrency}
          />
        );
      case 'Setup':
        return (
          <Dashboard 
            viewOnlySetup={true}
            transactions={transactions}
            setTransactions={setTransactions}
            categories={categories}
            setCategories={setCategories}
            rules={rules}
            setRules={setRules}
            currency={currency}
            setCurrency={setCurrency}
            formatCurrency={formatCurrency}
          />
        );
      case 'Analytics':
        return (
          <Analytics 
            transactions={transactions}
            categories={categories}
            currency={currency}
            formatCurrency={formatCurrency}
          />
        );
      case 'Insights':
        return (
          <InsightsView 
            transactions={transactions}
            categories={categories}
            formatCurrency={formatCurrency}
          />
        );
      case 'Budgets':
        return (
          <div className="main-content">
            <header style={{ marginBottom: '2.5rem' }}>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 800, marginBottom: '0.5rem' }}>Budgets</h1>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Manage and set your monthly limits.</p>
            </header>
            <div style={{ maxWidth: '600px' }}>
              <BudgetOverview budgets={mockBudgets} formatCurrency={formatCurrency} />
            </div>
          </div>
        );
      case 'Settings':
        return (
          <div className="main-content">
            <header style={{ marginBottom: '2.5rem' }}>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 800, marginBottom: '0.5rem' }}>Settings</h1>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Configure your PaisaLensAI experience.</p>
            </header>
            <div className="card">
              <p>Account and AI model settings will be available here.</p>
            </div>
          </div>
        );
      default:
        return <Dashboard 
          transactions={transactions}
          setTransactions={setTransactions}
          categories={categories}
          setCategories={setCategories}
          rules={rules}
          setRules={setRules}
          currency={currency}
          setCurrency={setCurrency}
          formatCurrency={formatCurrency}
        />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      {renderContent()}
    </div>
  );
}

export default App;
