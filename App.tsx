import React, { useState, useEffect } from 'react';
import { db } from './db.ts';
import { User, UserRole } from './types.ts';
import { ICONS } from './constants.tsx';
import Dashboard from './pages/Dashboard.tsx';
import Inventory from './pages/Inventory.tsx';
import Orders from './pages/Orders.tsx';
import OrderDetails from './pages/OrderDetails.tsx';
import Reports from './pages/Reports.tsx';
import Settings from './pages/Settings.tsx';
import Help from './pages/Help.tsx';
import Login from './pages/Login.tsx';
import AiAssistant from './components/AiAssistant.tsx';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'orders' | 'reports' | 'settings' | 'help'>('dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Simple Auth Check
  useEffect(() => {
    const savedUser = localStorage.getItem('erp_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('erp_user');
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <Login onLogin={(user) => {
      setCurrentUser(user);
      localStorage.setItem('erp_user', JSON.stringify(user));
    }} />;
  }

  const renderContent = () => {
    if (selectedOrderId) {
      return (
        <OrderDetails 
          orderId={selectedOrderId} 
          onBack={() => setSelectedOrderId(null)} 
          user={currentUser}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard onSelectOrder={setSelectedOrderId} />;
      case 'inventory': return <Inventory user={currentUser} />;
      case 'orders': return <Orders onSelectOrder={setSelectedOrderId} />;
      case 'reports': return <Reports />;
      case 'settings': return <Settings user={currentUser} />;
      case 'help': return <Help />;
      default: return <Dashboard onSelectOrder={setSelectedOrderId} />;
    }
  };

  const getPageTitle = () => {
    if (selectedOrderId) return 'অর্ডারের বিবরণ';
    switch (activeTab) {
      case 'dashboard': return 'ড্যাশবোর্ড';
      case 'orders': return 'অর্ডার সমূহ';
      case 'inventory': return 'ইনভেন্টরি';
      case 'reports': return 'রিপোর্ট';
      case 'settings': return 'সেটিংস';
      case 'help': return 'সহায়তা';
      default: return 'ড্যাশবোর্ড';
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-100 overflow-hidden font-['Inter',_'Hind_Siliguri',_sans-serif]">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative inset-y-0 left-0 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out z-30
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center`}>
              <ICONS.Dashboard className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tight uppercase">AmarERP</h1>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            <SidebarItem 
              icon={<ICONS.Dashboard size={20} />} 
              label="ড্যাশবোর্ড" 
              active={activeTab === 'dashboard' && !selectedOrderId} 
              onClick={() => { setActiveTab('dashboard'); setSelectedOrderId(null); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={<ICONS.Orders size={20} />} 
              label="অর্ডার সমূহ" 
              active={activeTab === 'orders' || !!selectedOrderId} 
              onClick={() => { setActiveTab('orders'); setSelectedOrderId(null); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={<ICONS.Inventory size={20} />} 
              label="ইনভেন্টরি" 
              active={activeTab === 'inventory'} 
              onClick={() => { setActiveTab('inventory'); setSelectedOrderId(null); setIsSidebarOpen(false); }} 
            />
            {currentUser.role === UserRole.ADMIN && (
              <>
                <SidebarItem 
                  icon={<ICONS.Reports size={20} />} 
                  label="রিপোর্ট" 
                  active={activeTab === 'reports'} 
                  onClick={() => { setActiveTab('reports'); setSelectedOrderId(null); setIsSidebarOpen(false); }} 
                />
                <SidebarItem 
                  icon={<ICONS.Settings size={20} />} 
                  label="সেটিংস" 
                  active={activeTab === 'settings'} 
                  onClick={() => { setActiveTab('settings'); setSelectedOrderId(null); setIsSidebarOpen(false); }} 
                />
              </>
            )}
            <div className="pt-4 border-t border-slate-800 mt-4">
              <SidebarItem 
                icon={<ICONS.Help size={20} />} 
                label="সহায়তা" 
                active={activeTab === 'help'} 
                onClick={() => { setActiveTab('help'); setSelectedOrderId(null); setIsSidebarOpen(false); }} 
              />
            </div>
          </nav>

          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 px-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-indigo-400 font-bold">
                {currentUser.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-400">{currentUser.role === UserRole.ADMIN ? 'অ্যাডমিন' : 'স্টাফ'}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ICONS.Logout size={18} />
              লগআউট
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h2 className="text-lg font-bold">{getPageTitle()}</h2>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {renderContent()}
        </div>

        <AiAssistant />
      </main>
    </div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick: () => void; }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all
      ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
  >
    {icon}
    {label}
  </button>
);

export default App;