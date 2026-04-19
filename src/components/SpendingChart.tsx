import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Transaction, Category } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

interface SpendingChartProps {
  transactions: Transaction[];
  categories: Category[];
}

const SpendingChart: React.FC<SpendingChartProps> = ({ transactions, categories }) => {
  const [viewLevel, setViewLevel] = useState<'all' | 'root'>('root');

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: '#94a3b8',
          boxWidth: 10,
          font: { size: 10 }
        }
      },
    },
    scales: {
      y: {
        grid: { color: '#334155' },
        ticks: { color: '#94a3b8' },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8' },
      },
    },
  };

  const chartData = useMemo(() => {
    // Group by week for the X-axis
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    
    // For simplicity in this prototype, we'll just show the top 3 categories as lines
    const spendingTransactions = transactions.filter(t => t.amount < 0 && t.categoryId !== 'salary');
    
    const targetCategories = categories.filter(c => {
      if (viewLevel === 'root') return !c.parentId;
      return true;
    }).slice(0, 3);

    const datasets = targetCategories.map((cat, index) => {
      const colors = ['#3b82f6', '#10b981', '#f59e0b'];
      const bgColors = ['rgba(59, 130, 246, 0.1)', 'rgba(16, 185, 129, 0.1)', 'rgba(245, 158, 11, 0.1)'];
      
      // Get all sub-category IDs if it's a parent
      const allRelatedIds = [cat.id];
      if (viewLevel === 'root') {
        const children = categories.filter(c => c.parentId === cat.id);
        allRelatedIds.push(...children.map(c => c.id));
      }

      // Mock weekly distribution based on real total for that category
      const total = Math.abs(spendingTransactions
        .filter(t => allRelatedIds.includes(t.categoryId))
        .reduce((sum, t) => sum + t.amount, 0));
      
      const weeklyData = [
        total * 0.2,
        total * 0.3,
        total * 0.25,
        total * 0.25
      ];

      return {
        fill: true,
        label: cat.name,
        data: weeklyData,
        borderColor: colors[index % colors.length],
        backgroundColor: bgColors[index % bgColors.length],
        tension: 0.4,
      };
    });

    return {
      labels: weeks,
      datasets: datasets.length > 0 ? datasets : [{
        fill: true,
        label: 'Overall Spending',
        data: [1200, 1900, 1500, 2100],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      }]
    };
  }, [transactions, categories, viewLevel]);

  return (
    <div className="card" style={{ height: '350px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Spending Trends</h2>
        <select 
          value={viewLevel} 
          onChange={(e) => setViewLevel(e.target.value as any)}
          style={{ 
            background: 'var(--bg-primary)', 
            color: 'white', 
            border: '1px solid var(--card-border)', 
            borderRadius: '0.4rem',
            fontSize: '0.75rem',
            padding: '0.25rem 0.5rem'
          }}
        >
          <option value="root">By Group</option>
          <option value="all">Detailed</option>
        </select>
      </div>
      <div style={{ height: 'calc(100% - 4rem)' }}>
        <Line options={options} data={chartData} />
      </div>
    </div>
  );
};

export default SpendingChart;
