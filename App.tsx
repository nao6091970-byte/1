
import React, { useState, useEffect } from 'react';
import { TABS } from './constants';
import Dashboard from './pages/Dashboard';
import ReceiptImport from './pages/ReceiptImport';
import TransactionList from './pages/TransactionList';
import MonthlyReport from './pages/MonthlyReport';
import PriceComparison from './pages/PriceComparison';
import AISavings from './pages/AISavings';
import MealPlan from './pages/MealPlan';
import Settings from './pages/Settings';
import { getDB } from './services/db';
import { AppData } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [db, setDb] = useState<AppData>(getDB());

  const refreshData = () => {
    setDb(getDB());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard db={db} />;
      case 'import': return <ReceiptImport onComplete={refreshData} />;
      case 'list': return <TransactionList db={db} onUpdate={refreshData} />;
      case 'report': return <MonthlyReport db={db} />;
      case 'compare': return <PriceComparison db={db} />;
      case 'savings': return <AISavings db={db} onGenerate={refreshData} />;
      case 'meals': return <MealPlan db={db} onGenerate={refreshData} />;
      case 'settings': return <Settings />;
      default: return <Dashboard db={db} />;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden">
      {/* Header */}
      <header className="bg-white px-4 py-3 shadow-sm z-10 sticky top-0">
        <h1 className="text-xl font-bold text-slate-800">
          {TABS.find(t => t.id === activeTab)?.label || 'Smart-Kakeibo'}
        </h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 px-4 pt-4">
        {renderContent()}
      </main>

      {/* Tab Bar - Scrollable on mobile if many items */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 flex items-center justify-between px-2 py-1 z-20 overflow-x-auto no-scrollbar shadow-lg safe-bottom">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center min-w-[64px] py-1 transition-colors ${
              activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400'
            }`}
          >
            {tab.icon}
            <span className="text-[10px] mt-1 whitespace-nowrap">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
