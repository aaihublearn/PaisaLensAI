import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertCircle } from 'lucide-react';
import { CSVParserService } from '../services/CSVParserService';
import { Transaction } from '../types';

interface BankStatementUploadProps {
  onUpload: (transactions: Transaction[]) => void;
}

const BankStatementUpload: React.FC<BankStatementUploadProps> = ({ onUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadStats, setUploadStats] = useState<{ count: number; dateRange: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFile = (file: File) => {
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        try {
          const transactions = CSVParserService.parseBankStatement(text);
          if (transactions.length > 0) {
            // Calculate stats using local date parsing (replace - with / to avoid UTC shift)
            const dates = transactions
              .map(t => new Date(t.date.replace(/-/g, '/')).getTime())
              .filter(d => !isNaN(d))
              .sort((a, b) => a - b);
              
            if (dates.length > 0) {
              const firstDate = new Date(dates[0]).toLocaleDateString();
              const lastDate = new Date(dates[dates.length - 1]).toLocaleDateString();
              
              setUploadStats({
                count: transactions.length,
                dateRange: `${firstDate} to ${lastDate}`
              });
            }
            
            onUpload(transactions);
            setUploadStatus('success');
          } else {
            setUploadStatus('error');
          }
        } catch (err) {
          console.error('Parsing error:', err);
          setUploadStatus('error');
        }
      };
      reader.readAsText(file);
    } else {
      setUploadStatus('error');
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleReset = () => {
    setUploadStatus('idle');
    setUploadStats(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Import Bank Statement</h2>
        {uploadStatus !== 'idle' && (
          <button 
            onClick={handleReset}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--accent)', 
              fontSize: '0.875rem', 
              fontWeight: 600, 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            Reset Import
          </button>
        )}
      </div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={onDrop}
        onClick={() => uploadStatus === 'idle' && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? 'var(--accent)' : 'var(--card-border)'}`,
          borderRadius: '0.75rem',
          padding: '2rem',
          textAlign: 'center',
          cursor: uploadStatus === 'idle' ? 'pointer' : 'default',
          backgroundColor: isDragging ? '#3b82f61a' : 'transparent',
          transition: 'all 0.2s'
        }}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={onFileChange} 
          accept=".csv" 
          style={{ display: 'none' }} 
        />
        
        {uploadStatus === 'idle' && (
          <>
            <UploadCloud size={48} color="var(--text-secondary)" style={{ marginBottom: '1rem' }} />
            <div style={{ fontWeight: 600 }}>Drop your CSV file here or click to browse</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Supports standard HDFC Bank CSV format
            </div>
          </>
        )}

        {uploadStatus === 'success' && uploadStats && (
          <div style={{ color: 'var(--success)' }}>
            <CheckCircle size={48} style={{ marginBottom: '1rem' }} />
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>Statement Import Complete!</div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '1rem', 
              marginTop: '1.5rem', 
              textAlign: 'left',
              background: 'var(--bg-primary)',
              padding: '1rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--card-border)'
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Transactions</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>{uploadStats.count}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date Range</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'white' }}>{uploadStats.dateRange}</div>
              </div>
            </div>

            <div style={{ fontSize: '0.75rem', marginTop: '1rem', color: 'var(--text-secondary)' }}>
              Lens AI has automatically categorized your transactions.
            </div>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div style={{ color: 'var(--error)' }}>
            <AlertCircle size={48} style={{ marginBottom: '1rem' }} />
            <div style={{ fontWeight: 600 }}>Upload failed. Please check the file format.</div>
            <button 
              onClick={(e) => { e.stopPropagation(); setUploadStatus('idle'); }} 
              style={{ 
                marginTop: '1rem', 
                background: 'transparent', 
                border: '1px solid var(--error)', 
                color: 'var(--error)',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.25rem',
                cursor: 'pointer'
              }}
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BankStatementUpload;
