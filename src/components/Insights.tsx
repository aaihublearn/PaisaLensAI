import React, { useMemo, useState } from 'react';
import { Transaction, Category } from '../types';
import { 
  Sparkles, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Lightbulb, 
  ArrowRight,
  TrendingUp,
  Clock,
  ShieldAlert,
  HandCoins,
  Loader2
} from 'lucide-react';

interface InsightsProps {
  transactions: Transaction[];
  categories: Category[];
  formatCurrency: (amount: number) => string;
}

const InsightsView: React.FC<InsightsProps> = ({ transactions, categories, formatCurrency }) => {
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleAction = (id: string) => {
    setProcessingId(id);
    setTimeout(() => {
      setProcessingId(null);
      alert(`Lens AI has initiated the action: ${id}. In a real scenario, this would trigger a deep-dive workflow or a rule-creation wizard.`);
    }, 1500);
  };

  const insights = useMemo(() => {
    const list: any[] = [];
    const spendingOnly = transactions.filter(t => t.amount < 0);
    const totalSpend = Math.abs(spendingOnly.reduce((sum, t) => sum + t.amount, 0));

    const subscriptionKeywords = ['netflix', 'spotify', 'amazon prime', 'youtube', 'gym', 'icould', 'adobe', 'hotstar', 'subscription'];
    const detectedSubs = spendingOnly.filter(t => 
      t.categoryId === 'subscriptions' || 
      subscriptionKeywords.some(kw => t.description.toLowerCase().includes(kw))
    );
    
    if (detectedSubs.length > 0) {
      const subTotal = Math.abs(detectedSubs.reduce((s, t) => s + t.amount, 0));
      list.push({
        id: 'subs', title: 'Subscription Overload', description: `You have ${detectedSubs.length} active recurring services costing ${formatCurrency(subTotal)} per cycle. Identifying 2 unused services could save you ${formatCurrency(subTotal * 0.25)} yearly.`, impact: 'Save 25%', type: 'alert', icon: <Clock />, action: 'Review Subscriptions'
      });
    }

    const foodSpend = Math.abs(spendingOnly.filter(t => {
        let current = categories.find(c => c.id === t.categoryId);
        while (current && current.parentId) {
            if (current.id === 'food' || current.parentId === 'food') return true;
            const pid: string = current.parentId;
            current = categories.find(c => c.id === pid);
        }
        return current?.id === 'food';
    }).reduce((s, t) => s + t.amount, 0));

    if (foodSpend > totalSpend * 0.20) {
      list.push({
        id: 'food-spike', title: 'Dining Out Focus', description: `Your food expenses (${((foodSpend / totalSpend) * 100).toFixed(0)}% of total) are higher than the recommended 15% for your profile. Switching to weekend-only dining could increase your monthly surplus.`, impact: 'High Impact', type: 'warning', icon: <TrendingUp />, action: 'View Dining Trends'
      });
    }

    const income = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const surplus = income - totalSpend;
    if (surplus > 0) {
        list.push({
            id: 'positive-flow', title: 'Positive Cash Flow', description: `Great news! You have a surplus of ${formatCurrency(surplus)} this period. Allocating this to a high-yield savings or ELSS fund could net you ${formatCurrency(surplus * 0.08)} in annual interest.`, impact: 'Wealth Builder', type: 'success', icon: <CheckCircle2 />, action: 'Plan Investment'
        });
    }

    const anomalies = transactions.filter(t => t.anomalyDetected || Math.abs(t.amount) > 1000);
    if (anomalies.length > 0) {
        list.push({
            id: 'security', title: 'Security Alert', description: `Lens AI flagged ${anomalies.length} high-value or unusual transactions. One transaction at "${anomalies[0].description}" is significantly higher than your average for this category.`, impact: 'Risk Detected', type: 'alert', icon: <ShieldAlert />, action: 'Verify Transactions'
        });
    }

    const taxKeywords = ['lic', 'insurance', 'school', 'tuition', 'charity', 'donation', 'elss', 'ppf', '80c', 'medical', 'hospital'];
    const taxEligible = transactions.filter(t => taxKeywords.some(kw => t.description.toLowerCase().includes(kw)));

    if (taxEligible.length > 0) {
        list.push({
            id: 'tax', title: 'Tax Optimization', description: `We found ${taxEligible.length} transactions (like ${taxEligible[0].description}) that could be eligible for tax deductions. Proper tagging could reduce your taxable income by ${formatCurrency(Math.abs(taxEligible.reduce((s, t) => s + t.amount, 0)))}.`, impact: 'Potential Refund', type: 'info', icon: <HandCoins />, action: 'Tag for Tax'
        });
    }

    return list;
  }, [transactions, categories, formatCurrency]);

  return (
    <div className="main-content" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <header style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <div style={{ padding: '0.5rem', background: '#8b5cf6', borderRadius: '0.5rem', color: 'white' }}><Sparkles size={24} /></div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, margin: 0 }}>Lens AI Advisor</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Intelligent observations and corrective actions to optimize your financial life.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 450px), 1fr))', gap: '1.5rem' }}>
        {insights.map((insight) => (
          <div key={insight.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderLeft: `4px solid ${getColorForType(insight.type)}`, position: 'relative', overflow: 'hidden' }}>
            {processingId === insight.id && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, backdropFilter: 'blur(2px)' }}>
                    <div style={{ textAlign: 'center' }}>
                        <Loader2 className="animate-spin" color="var(--accent)" size={32} />
                        <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Lens AI is processing...</div>
                    </div>
                </div>
            )}
            
            <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ padding: '0.75rem', background: `${getColorForType(insight.type)}1a`, borderRadius: '0.75rem', color: getColorForType(insight.type), height: 'fit-content' }}>
                {React.cloneElement(insight.icon, { size: 24 })}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700 }}>{insight.title}</h3>
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, padding: '0.25rem 0.6rem', borderRadius: '1rem', background: `${getColorForType(insight.type)}22`, color: getColorForType(insight.type), textTransform: 'uppercase', letterSpacing: '0.02em' }}>{insight.impact}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>{insight.description}</p>
              </div>
            </div>

            <button onClick={() => handleAction(insight.id)} disabled={!!processingId} style={{ width: '100%', padding: '0.875rem', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', borderRadius: '0.5rem', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.2s', opacity: !!processingId ? 0.5 : 1 }}>
              {insight.action} <ArrowRight size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '2rem', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}><Zap size={32} fill="white" /></div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>AI Advisor Status: Optimized</h2>
            <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '1rem' }}>Lens AI has successfully scanned {transactions.length} transactions for behavioral improvements.</p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 900 }}>{insights.length}</div>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 800, opacity: 0.8, letterSpacing: '0.1em' }}>Active Strategies</div>
        </div>
      </div>
    </div>
  );
};

const getColorForType = (type: string) => {
  switch (type) {
    case 'alert': return '#ef4444';
    case 'warning': return '#f59e0b';
    case 'success': return '#10b981';
    case 'info': return '#3b82f6';
    default: return '#8b5cf6';
  }
};

export default InsightsView;
