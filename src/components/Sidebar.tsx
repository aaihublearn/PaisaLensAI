import React from 'react';
import { LayoutDashboard, PieChart, Wallet, Settings, BrainCircuit, Upload, Sparkles } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
        <BrainCircuit size={32} color="#3b82f6" />
        <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>PaisaLensAI</h1>
      </div>
      
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <SidebarLink 
          icon={<LayoutDashboard size={20} />} 
          label="Dashboard" 
          active={activeTab === 'Dashboard'} 
          onClick={() => setActiveTab('Dashboard')}
        />
        <SidebarLink 
          icon={<Upload size={20} />} 
          label="Import & Setup" 
          active={activeTab === 'Setup'} 
          onClick={() => setActiveTab('Setup')}
        />
        <SidebarLink 
          icon={<PieChart size={20} />} 
          label="Analytics" 
          active={activeTab === 'Analytics'} 
          onClick={() => setActiveTab('Analytics')}
        />
        <SidebarLink 
          icon={<Sparkles size={20} />} 
          label="AI Insights" 
          active={activeTab === 'Insights'} 
          onClick={() => setActiveTab('Insights')}
        />
        <SidebarLink 
          icon={<Wallet size={20} />} 
          label="Budgets" 
          active={activeTab === 'Budgets'} 
          onClick={() => setActiveTab('Budgets')}
        />
        <SidebarLink 
          icon={<Settings size={20} />} 
          label="Settings" 
          active={activeTab === 'Settings'} 
          onClick={() => setActiveTab('Settings')}
        />
      </nav>

      <div style={{ marginTop: 'auto', padding: '1rem', background: '#33415533', borderRadius: '0.75rem' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>AI Power Status</p>
        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--success)', margin: '0.25rem 0 0 0' }}>● Optimized</p>
      </div>
    </aside>
  );
};

const SidebarLink: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.75rem 1rem',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      backgroundColor: active ? '#3b82f61a' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--text-secondary)',
      transition: 'all 0.2s',
      userSelect: 'none'
    }}
    onMouseEnter={(e) => {
      if (!active) e.currentTarget.style.backgroundColor = '#33415533';
    }}
    onMouseLeave={(e) => {
      if (!active) e.currentTarget.style.backgroundColor = 'transparent';
    }}
  >
    {icon}
    <span style={{ fontWeight: active ? 600 : 500 }}>{label}</span>
  </div>
);

export default Sidebar;
