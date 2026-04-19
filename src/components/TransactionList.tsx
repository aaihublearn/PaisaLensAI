import React, { useState, useMemo } from 'react';
import { Transaction, Category } from '../types';
import { Sparkles, AlertTriangle, CheckSquare, Square, ChevronDown, Search, ArrowUpDown, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onUpdateCategory: (ids: string[], newCategoryId: string) => void;
  formatCurrency: (amount: number) => string;
}

type SortField = 'date' | 'description' | 'amount';
type SortOrder = 'asc' | 'desc';

const TransactionList: React.FC<TransactionListProps> = ({ transactions, categories, onUpdateCategory, formatCurrency }) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showAll, setShowAll] = useState(false);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = (filteredTransactions: Transaction[]) => {
    if (selectedIds.size === filteredTransactions.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredTransactions.map(t => t.id)));
  };

  const handleBulkUpdate = (categoryId: string) => {
    onUpdateCategory(Array.from(selectedIds), categoryId);
    setSelectedIds(new Set());
  };

  const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || id;

  const leafCategories = categories.filter(c => !categories.some(child => child.parentId === c.id));

  const filteredAndSortedTransactions = useMemo(() => {
    let result = transactions.filter(t => 
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCategoryName(t.categoryId).toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      else if (sortField === 'amount') comparison = a.amount - b.amount;
      else if (sortField === 'description') comparison = a.description.localeCompare(b.description);
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [transactions, searchTerm, sortField, sortOrder, categories]);

  const displayedTransactions = showAll ? filteredAndSortedTransactions : filteredAndSortedTransactions.slice(0, 5);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown size={14} style={{ opacity: 0.3 }} />;
    return sortOrder === 'asc' ? <ArrowUp size={14} color="var(--accent)" /> : <ArrowDown size={14} color="var(--accent)" />;
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Transactions</h2>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                background: 'var(--bg-primary)', 
                border: '1px solid var(--card-border)', 
                borderRadius: '0.5rem', 
                padding: '0.5rem 0.75rem 0.5rem 2.25rem',
                color: 'white',
                fontSize: '0.875rem',
                width: '180px'
              }}
            />
          </div>

          {selectedIds.size > 0 && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              background: 'var(--accent)', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.5rem',
              animation: 'fadeIn 0.2s'
            }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white' }}>{selectedIds.size}</span>
              <select 
                onChange={(e) => handleBulkUpdate(e.target.value)}
                style={{ 
                  background: 'white', 
                  border: 'none', 
                  borderRadius: '0.25rem', 
                  fontSize: '0.75rem', 
                  padding: '0.25rem',
                  cursor: 'pointer'
                }}
                defaultValue=""
              >
                <option value="" disabled>Move...</option>
                {leafCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0.75rem 1rem', 
        borderBottom: '1px solid var(--card-border)', 
        marginBottom: '0.5rem',
        gap: '1rem',
        fontSize: '0.75rem',
        fontWeight: 700,
        color: 'var(--text-secondary)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
      }}>
        <div onClick={() => toggleSelectAll(filteredAndSortedTransactions)} style={{ cursor: 'pointer' }}>
          {selectedIds.size > 0 && selectedIds.size === filteredAndSortedTransactions.length ? <CheckSquare size={18} color="var(--accent)" /> : <Square size={18} />}
        </div>
        <div style={{ flex: 1, display: 'flex', gap: '2rem', minWidth: 0 }}>
          <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1, minWidth: 0 }} onClick={() => handleSort('description')}>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Narration</span> <SortIcon field="description" />
          </div>
          <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }} onClick={() => handleSort('date')}>
            Date <SortIcon field="date" />
          </div>
        </div>
        <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => handleSort('amount')}>
          Amount <SortIcon field="amount" />
        </div>
      </div>

      <div className="transaction-list" style={{ 
        maxHeight: showAll ? '600px' : 'none', 
        overflowY: showAll ? 'auto' : 'visible',
        paddingRight: showAll ? '0.5rem' : '0',
        scrollbarWidth: 'thin',
        scrollbarColor: 'var(--card-border) transparent'
      }}>
        {displayedTransactions.map((t) => (
          <div 
            key={t.id} 
            className={`transaction-item ${selectedIds.has(t.id) ? 'selected' : ''}`} 
            style={{ 
              backgroundColor: selectedIds.has(t.id) 
                ? '#3b82f60d' 
                : t.amount > 0 
                  ? 'rgba(16, 185, 129, 0.02)' 
                  : 'transparent',
              borderLeft: t.amount > 0 ? '3px solid var(--success)' : '3px solid transparent'
            }}
          >
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: 0 }}>
              <div onClick={() => toggleSelect(t.id)} style={{ cursor: 'pointer', color: selectedIds.has(t.id) ? 'var(--accent)' : 'var(--text-secondary)', flexShrink: 0 }}>
                {selectedIds.has(t.id) ? <CheckSquare size={18} /> : <Square size={18} />}
              </div>

              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '0.75rem',
                backgroundColor: 'var(--bg-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                flexShrink: 0
              }}>
                {getEmojiForCategory(t.categoryId)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ 
                    whiteSpace: 'nowrap', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis',
                    display: 'block',
                    flex: 1,
                    minWidth: 0
                  }} title={t.description}>
                    {t.description}
                  </span>
                  {t.isAIProcessed && (
                    <span className="ai-badge" style={{ flexShrink: 0 }}>
                      <Sparkles size={10} /> AI
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t.date}</div>
              </div>
            </div>
            
            <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '1.5rem', marginLeft: '1rem' }}>
              <div>
                <div style={{ 
                  fontWeight: 700, 
                  color: t.amount > 0 ? 'var(--success)' : 'var(--error)' 
                }}>
                  {formatCurrency(t.amount)}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                  {t.anomalyDetected && (
                    <div style={{ color: 'var(--error)' }} title={t.anomalyDetected}>
                      <AlertTriangle size={14} />
                    </div>
                  )}
                  
                  {editingId === t.id ? (
                    <select 
                      autoFocus
                      onBlur={() => setEditingId(null)}
                      onChange={(e) => {
                        onUpdateCategory([t.id], e.target.value);
                        setEditingId(null);
                      }}
                      style={{ background: 'var(--bg-secondary)', color: 'white', border: '1px solid var(--accent)', borderRadius: '0.25rem', fontSize: '0.75rem' }}
                      defaultValue={t.categoryId}
                    >
                      {leafCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  ) : (
                    <div 
                      className="category-tag" 
                      onClick={() => setEditingId(t.id)}
                      style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      {getCategoryName(t.categoryId)} <ChevronDown size={10} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAndSortedTransactions.length > 5 && (
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <button 
            onClick={() => setShowAll(!showAll)}
            style={{ 
              background: 'transparent', 
              color: 'var(--accent)', 
              border: '1px solid var(--accent)', 
              borderRadius: '0.5rem', 
              padding: '0.5rem 1.5rem', 
              fontSize: '0.875rem', 
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = 'white'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--accent)'; }}
          >
            {showAll ? 'Show Less' : `View All ${filteredAndSortedTransactions.length} Transactions`}
            {!showAll && <ExternalLink size={14} />}
          </button>
        </div>
      )}
    </div>
  );
};

const getEmojiForCategory = (categoryId: string) => {
  if (categoryId.includes('food') || categoryId.includes('dining') || categoryId.includes('groceries')) return '🍔';
  if (categoryId.includes('shopping')) return '🛍️';
  if (categoryId.includes('transport') || categoryId.includes('fuel')) return '🚗';
  if (categoryId.includes('entertainment')) return '🎬';
  if (categoryId.includes('bills') || categoryId.includes('utilities') || categoryId.includes('subscriptions')) return '📄';
  if (categoryId.includes('rent')) return '🏠';
  if (categoryId.includes('salary') || categoryId.includes('inc')) return '💰';
  return '📦';
};

export default TransactionList;
