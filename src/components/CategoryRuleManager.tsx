import React, { useState } from 'react';
import { Category, CategoryRule } from '../types';
import { Wand2, Plus, X, Trash2 } from 'lucide-react';

interface CategoryRuleManagerProps {
  categories: Category[];
  rules: CategoryRule[];
  onApplyRule: (keyword: string, categoryId: string) => void;
  onRemoveRule: (id: string) => void;
}

const CategoryRuleManager: React.FC<CategoryRuleManagerProps> = ({ categories, rules, onApplyRule, onRemoveRule }) => {
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<string>(categories.find(c => !categories.some(child => child.parentId === c.id))?.id || 'other');
  const [showForm, setShowForm] = useState(false);

  const leafCategories = categories.filter(c => !categories.some(child => child.parentId === c.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      onApplyRule(keyword.trim(), categoryId);
      setKeyword('');
      setShowForm(false);
    }
  };

  const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || id;

  return (
    <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ padding: '0.5rem', background: '#4f46e533', borderRadius: '0.5rem', color: '#818cf8' }}>
            <Wand2 size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', margin: 0 }}>Smart Categorization Rules</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Auto-categorize transactions by keyword</p>
          </div>
        </div>
        {!showForm ? (
          <button 
            onClick={() => setShowForm(true)}
            style={{ 
              background: 'var(--accent)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '0.5rem', 
              padding: '0.5rem 1rem', 
              fontSize: '0.75rem', 
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            <Plus size={14} /> New Rule
          </button>
        ) : (
          <button 
            onClick={() => setShowForm(false)}
            style={{ background: 'transparent', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', animation: 'fadeIn 0.2s' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
              If narration contains...
            </label>
            <input 
              type="text" 
              placeholder="e.g. Uber, Amazon, Netflix" 
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ 
                width: '100%', 
                background: 'var(--bg-primary)', 
                border: '1px solid var(--card-border)', 
                borderRadius: '0.5rem', 
                padding: '0.625rem',
                color: 'white',
                fontSize: '0.875rem'
              }}
            />
          </div>
          <div style={{ width: '150px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
              Set category to
            </label>
            <select 
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              style={{ 
                width: '100%', 
                background: 'var(--bg-primary)', 
                border: '1px solid var(--card-border)', 
                borderRadius: '0.5rem', 
                padding: '0.625rem',
                color: 'white',
                fontSize: '0.875rem'
              }}
            >
              {leafCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <button 
            type="submit"
            style={{ 
              background: 'var(--success)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '0.5rem', 
              padding: '0.625rem 1.25rem', 
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Apply Rule
          </button>
        </form>
      )}

      {rules.length > 0 && (
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Active Rules</h3>
          {rules.map(rule => (
            <div 
              key={rule.id} 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                background: 'rgba(255,255,255,0.03)', 
                padding: '0.625rem 0.875rem', 
                borderRadius: '0.5rem',
                border: '1px solid rgba(255,255,255,0.05)'
              }}
            >
              <div style={{ fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Keyword:</span> <span style={{ fontWeight: 600 }}>"{rule.keyword}"</span>
                <span style={{ margin: '0 0.75rem', color: 'var(--text-secondary)' }}>→</span>
                <span style={{ color: 'var(--text-secondary)' }}>Category:</span> <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{getCategoryName(rule.categoryId)}</span>
              </div>
              <Trash2 
                size={16} 
                style={{ cursor: 'pointer', color: 'rgba(239, 68, 68, 0.6)' }} 
                onClick={() => onRemoveRule(rule.id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryRuleManager;
