import React from 'react';
import { Insight } from '../types';
import { Lightbulb, TrendingDown, Bell, Zap } from 'lucide-react';

interface AIInsightsProps {
  insights: Insight[];
  currency: string;
}

const AIInsights: React.FC<AIInsightsProps> = ({ insights, currency }) => {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Zap size={20} color="#4f46e5" fill="#4f46e5" />
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Lens AI Insights</h2>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {insights.map((insight) => (
          <div key={insight.id} className={`card insight-card ${insight.type}`}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{
                color: insight.type === 'alert' ? 'var(--error)' : insight.type === 'saving' ? 'var(--success)' : 'var(--accent)'
              }}>
                {insight.type === 'alert' && <Bell size={24} />}
                {insight.type === 'saving' && <TrendingDown size={24} />}
                {insight.type === 'info' && <Lightbulb size={24} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{insight.title}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {insight.description}
                </div>
                {insight.impact && (
                  <div style={{ 
                    marginTop: '0.75rem', 
                    fontSize: '0.75rem', 
                    fontWeight: 700, 
                    color: insight.type === 'saving' ? 'var(--success)' : 'var(--accent)',
                    backgroundColor: insight.type === 'saving' ? '#10b9811a' : '#3b82f61a',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem',
                    display: 'inline-block'
                  }}>
                    {insight.impact}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AIInsights;
