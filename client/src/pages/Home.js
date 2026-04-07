import React from 'react';
import Dashboard from '../components/Dashboard';
import MorningRoutine from '../components/MorningRoutine';
import CoffeeReading from '../components/CoffeeReading';
import CollegeAttendance from '../components/CollegeAttendance';

const TABS = [
  { id: 'dashboard', label: '📊 Dashboard', component: Dashboard },
  { id: 'morning', label: '🌅 Morning', component: MorningRoutine },
  { id: 'coffee', label: '☕ Coffee & Reading', component: CoffeeReading },
  { id: 'college', label: '🎓 College', component: CollegeAttendance },
];

export default function Home() {
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const ActiveComponent = TABS.find((t) => t.id === activeTab)?.component || Dashboard;

  return (
    <div>
      {/* Navigation */}
      <nav
        style={{
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0 20px',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 4, overflowX: 'auto', padding: '8px 0' }}>
          <span style={{ fontWeight: 800, fontSize: 17, color: '#6366f1', marginRight: 16, whiteSpace: 'nowrap' }}>
            Daily Tracker
          </span>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              style={{ whiteSpace: 'nowrap' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '28px 20px' }}>
        <ActiveComponent />
      </main>
    </div>
  );
}
