import React, { useMemo, useState } from 'react';
import { Transaction, Category } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Activity, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  Zap,
  BarChart3,
  PieChart as DoughnutIcon,
  Smile,
  ShieldCheck,
  ShoppingBag,
  ArrowLeft,
  X
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface AnalyticsProps {
  transactions: Transaction[];
  categories: Category[];
  currency: string;
  formatCurrency: (amount: number) => string;
}

const Analytics: React.FC<AnalyticsProps> = ({ transactions, categories, formatCurrency }) => {
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const analyticsData = useMemo(() => {
    const filteredByMonth = selectedMonth 
      ? transactions.filter(t => new Date(t.date.replace(/-/g, '/')).toLocaleString('default', { month: 'short' }) === selectedMonth)
      : transactions;

    const totalIncome = filteredByMonth.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = Math.abs(filteredByMonth.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));
    const savings = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;
    const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

    const monthlyData: Record<string, { income: number; expense: number }> = {};
    transactions.forEach(t => {
      const month = new Date(t.date.replace(/-/g, '/')).toLocaleString('default', { month: 'short' });
      if (!monthlyData[month]) monthlyData[month] = { income: 0, expense: 0 };
      if (t.amount > 0) monthlyData[month].income += t.amount;
      else monthlyData[month].expense += Math.abs(t.amount);
    });

    const rootCategorySpend: Record<string, { amount: number; id: string }> = {};
    filteredByMonth.filter(t => t.amount < 0).forEach(t => {
      let current = categories.find(c => c.id === t.categoryId);
      while (current && current.parentId) {
        const parentId: string = current.parentId;
        const parent = categories.find(c => c.id === parentId);
        if (parent) current = parent;
        else break;
      }
      const rootName = current?.name || 'Other';
      const rootId = current?.id || 'other';
      if (!rootCategorySpend[rootName]) rootCategorySpend[rootName] = { amount: 0, id: rootId };
      rootCategorySpend[rootName].amount += Math.abs(t.amount);
    });

    let displayCategoryData: Record<string, { amount: number; id: string }> = {};
    let drilldownTitle = selectedMonth ? `Spending in ${selectedMonth}` : "Where's it going?";
    let currentTotal = totalExpense;

    if (selectedParentId) {
      const parentName = categories.find(c => c.id === selectedParentId)?.name;
      drilldownTitle = selectedMonth ? `${parentName} in ${selectedMonth}` : `Inside ${parentName}`;
      
      const targetTransactions = filteredByMonth.filter(t => {
        if (t.amount >= 0) return false;
        let current = categories.find(c => c.id === t.categoryId);
        if (current?.id === selectedParentId) return true;
        while (current && current.parentId) {
          if (current.parentId === selectedParentId) return true;
          const parentId: string = current.parentId;
          current = categories.find(c => c.id === parentId);
        }
        return false;
      });

      currentTotal = targetTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);

      targetTransactions.forEach(t => {
        let current = categories.find(c => c.id === t.categoryId);
        let immediateChild = current;
        while (current && current.parentId && current.parentId !== selectedParentId) {
          const parentId: string = current.parentId;
          current = categories.find(c => c.id === parentId);
          immediateChild = current;
        }
        const name = immediateChild?.name || 'Other';
        const id = immediateChild?.id || 'other';
        if (!displayCategoryData[name]) displayCategoryData[name] = { amount: 0, id };
        displayCategoryData[name].amount += Math.abs(t.amount);
      });
    } else {
      displayCategoryData = rootCategorySpend;
    }

    return {
      totalIncome,
      totalExpense,
      savings,
      savingsRate,
      expenseRatio,
      monthlyData,
      displayCategoryData,
      drilldownTitle,
      currentTotal,
      avgTransaction: totalExpense / filteredByMonth.filter(t => t.amount < 0).length || 0
    };
  }, [transactions, categories, selectedParentId, selectedMonth]);

  const barChartData = {
    labels: Object.keys(analyticsData.monthlyData),
    datasets: [
      { label: 'Money In', data: Object.values(analyticsData.monthlyData).map(d => d.income), backgroundColor: '#10b981', borderRadius: 4 },
      { label: 'Money Out', data: Object.values(analyticsData.monthlyData).map(d => d.expense), backgroundColor: '#3b82f6', borderRadius: 4 }
    ]
  };

  const doughnutData = {
    labels: Object.keys(analyticsData.displayCategoryData),
    datasets: [{
      data: Object.values(analyticsData.displayCategoryData).map(d => d.amount),
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#94a3b8'],
      borderWidth: 0,
    }]
  };

  const handleBarClick = (event: any, elements: any[]) => {
    if (elements.length > 0) {
      const index = elements[0].index;
      const month = barChartData.labels[index];
      setSelectedMonth(month === selectedMonth ? null : month);
    }
  };

  const handleDoughnutClick = (event: any, elements: any[]) => {
    if (elements.length > 0 && !selectedParentId) {
      const index = elements[0].index;
      const categoryName = doughnutData.labels[index];
      const categoryId = analyticsData.displayCategoryData[categoryName].id;
      const hasChildren = categories.some(c => c.parentId === categoryId);
      if (hasChildren) setSelectedParentId(categoryId);
    }
  };

  return (
    <div className="main-content" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <header style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <div style={{ padding: '0.5rem', background: 'var(--accent)', borderRadius: '0.5rem', color: 'white' }}>
            <Smile size={24} />
          </div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, margin: 0 }}>How are you doing?</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          {selectedMonth ? `Showing insights specifically for ${selectedMonth}.` : 'Simple insights to help you understand where your money goes.'}
        </p>
      </header>

      <div className="grid" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}><span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Your Savings Score</span><ShieldCheck size={18} /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success)' }}>{analyticsData.savingsRate.toFixed(0)}% saved</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{selectedMonth ? `In ${selectedMonth}, you saved ` : "You're keeping "}{analyticsData.savingsRate.toFixed(0)}% of your earnings.</div>
          <div className="budget-bar" style={{ height: '4px', marginTop: '0.5rem' }}><div className="budget-progress" style={{ width: `${Math.min(analyticsData.savingsRate, 100)}%`, backgroundColor: 'var(--success)' }}></div></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}><span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Spending Habit</span><Activity size={18} /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: analyticsData.expenseRatio > 70 ? 'var(--error)' : 'var(--accent)' }}>{analyticsData.expenseRatio.toFixed(0)}% spent</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{selectedMonth ? `In ${selectedMonth}, you spent ` : 'You spend '}{analyticsData.expenseRatio.toFixed(0)}% of your income.</div>
          <div className="budget-bar" style={{ height: '4px', marginTop: '0.5rem' }}><div className="budget-progress" style={{ width: `${Math.min(analyticsData.expenseRatio, 100)}%`, backgroundColor: analyticsData.expenseRatio > 70 ? 'var(--error)' : 'var(--accent)' }}></div></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}><span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Average Expense</span><ShoppingBag size={18} /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatCurrency(analyticsData.avgTransaction)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Average cost per purchase {selectedMonth ? `in ${selectedMonth}` : ''}.</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Simplified Cash Flow */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BarChart3 size={20} color="var(--accent)" />Monthly Comparison</h3>
            {selectedMonth && (
              <button onClick={() => setSelectedMonth(null)} style={{ background: 'rgba(59, 130, 246, 0.1)', border: 'none', color: 'var(--accent)', borderRadius: '0.4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><X size={12} /> Clear ({selectedMonth})</button>
            )}
          </div>
          <div style={{ height: '400px' }}>
            <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false, onClick: handleBarClick, scales: { y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } }, x: { grid: { display: false }, ticks: { color: '#94a3b8' } } }, plugins: { legend: { position: 'top', labels: { color: '#94a3b8' } } } }} />
          </div>
        </div>

        {/* Simplified Breakdown with Drilldown & Month Filter */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.125rem' }}><DoughnutIcon size={20} color="var(--accent)" />{analyticsData.drilldownTitle}</h3>
            {selectedParentId && (
              <button onClick={() => setSelectedParentId(null)} style={{ background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-secondary)', borderRadius: '0.4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><ArrowLeft size={12} /> Back</button>
            )}
          </div>
          <div style={{ height: '400px', position: 'relative' }}>
            <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, onClick: handleDoughnutClick, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20 } } }, cutout: '75%' }} />
            <div style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{selectedParentId ? 'Sub-total' : 'Total Spent'}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatCurrency(analyticsData.currentTotal)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: '1px solid var(--accent)' }}>
        <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Zap size={20} color="var(--accent)" />Personal Tips for You</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.75rem', height: 'fit-content' }}><ArrowUpRight color="var(--success)" /></div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Grow Your Savings</div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>You're already saving {analyticsData.savingsRate.toFixed(0)}% of your income! If you could cut back on "Entertainment" by just a tiny bit, you'd reach your next goal <span style={{ color: 'white', fontWeight: 600 }}> 3 months faster. </span></p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.75rem', height: 'fit-content' }}><BarChart3 color="var(--accent)" /></div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Small Changes, Big Impact</div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>Your average expense is {formatCurrency(analyticsData.avgTransaction)}. We've noticed you have a lot of small, repeated purchases. Combining these could help you keep more money in your pocket every month!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
