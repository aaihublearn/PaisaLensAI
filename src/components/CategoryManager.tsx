import React, { useState } from 'react';
import { Plus, X, Tag, ChevronRight, ChevronDown } from 'lucide-react';
import { Category } from '../types';

interface CategoryManagerProps {
  categories: Category[];
  onAddCategory: (name: string, parentId?: string) => void;
  onRemoveCategory: (id: string) => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onAddCategory, onRemoveCategory }) => {
  const [newCategory, setNewCategory] = useState('');
  const [parentId, setParentId] = useState<string | undefined>(undefined);
  const [isAdding, setIsAdding] = useState(false);
  const [expanded, setExpanded] = useState<string[]>(['exp', 'inc']);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategory.trim()) {
      onAddCategory(newCategory.trim(), parentId);
      setNewCategory('');
      setParentId(undefined);
      setIsAdding(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const renderCategory = (cat: Category, level: number = 0) => {
    const children = categories.filter(c => c.parentId === cat.id);
    const isExpanded = expanded.includes(cat.id);
    const hasChildren = children.length > 0;

    return (
      <div key={cat.id} style={{ marginLeft: `${level * 1.5}rem` }}>
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            padding: '0.5rem 0.75rem', 
            background: 'var(--bg-primary)', 
            borderRadius: '0.5rem',
            border: '1px solid var(--card-border)',
            fontSize: '0.875rem',
            marginBottom: '0.25rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {hasChildren ? (
              <span onClick={() => toggleExpand(cat.id)} style={{ cursor: 'pointer', display: 'flex' }}>
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
            ) : <span style={{ width: 14 }} />}
            <span>{cat.name}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Plus 
              size={14} 
              style={{ cursor: 'pointer', color: 'var(--accent)' }} 
              onClick={() => {
                setParentId(cat.id);
                setIsAdding(true);
              }}
            />
            {!['exp', 'inc', 'other', 'food', 'transport', 'bills', 'rent', 'shopping', 'entertainment', 'salary'].includes(cat.id) && (
              <X 
                size={14} 
                style={{ cursor: 'pointer', color: 'var(--error)' }} 
                onClick={() => onRemoveCategory(cat.id)}
              />
            )}
          </div>
        </div>
        {isExpanded && children.map(child => renderCategory(child, level + 1))}
      </div>
    );
  };

  const rootCategories = categories.filter(c => !c.parentId);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Tag size={20} color="var(--accent)" />
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Category Master</h2>
        </div>
        {!isAdding && (
          <button 
            onClick={() => {
              setParentId(undefined);
              setIsAdding(true);
            }}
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
            <Plus size={14} /> Root
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {parentId ? `Adding sub-category to: ${categories.find(c => c.id === parentId)?.name}` : 'Adding root category'}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              autoFocus
              type="text" 
              placeholder="Category Name" 
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              style={{ 
                flex: 1,
                background: 'var(--bg-primary)', 
                border: '1px solid var(--card-border)', 
                borderRadius: '0.5rem', 
                padding: '0.5rem 0.75rem',
                color: 'white',
                fontSize: '0.875rem'
              }}
            />
            <button 
              type="submit"
              style={{ background: 'var(--success)', color: 'white', border: 'none', borderRadius: '0.5rem', padding: '0.5rem 1rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Save
            </button>
            <button 
              type="button"
              onClick={() => setIsAdding(false)}
              style={{ background: 'transparent', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {rootCategories.map(cat => renderCategory(cat))}
      </div>
    </div>
  );
};

export default CategoryManager;
