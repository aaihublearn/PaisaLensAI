import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  trend?: number;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, trend }) => {
  return (
    <div className="card stat-card">
      <span className="stat-label">{label}</span>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
        <span className="stat-value">{value}</span>
        {trend !== undefined && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: trend > 0 ? 'var(--success)' : 'var(--error)',
            marginBottom: '0.5rem'
          }}>
            {trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
