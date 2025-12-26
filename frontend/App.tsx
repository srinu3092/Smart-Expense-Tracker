import React, { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Expenses from './components/Expenses';
import Budgets from './components/Budgets';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import Sidebar from './components/Sidebar';

type Screen = 'login' | 'register' | 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // Desktop state

  const handleLoginSuccess = () => {
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setCurrentScreen('login');
    setIsSidebarOpen(false);
  };

  const navigateToRegister = () => {
    setCurrentScreen('register');
  };

  const navigateToLogin = () => {
    setCurrentScreen('login');
  };

  const handleNavigate = (screen: Screen) => {
    setCurrentScreen(screen);
    setIsSidebarOpen(false);
  }

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  }

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  }

  // Auth pages don't have the sidebar layout
  if (currentScreen === 'login') {
    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-[#111418] dark:text-white antialiased min-h-screen flex flex-col overflow-x-hidden transition-colors duration-200">
            <Login onLogin={handleLoginSuccess} onRegisterClick={navigateToRegister} />
        </div>
    );
  }

  if (currentScreen === 'register') {
    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-[#111418] dark:text-white antialiased min-h-screen flex flex-col overflow-x-hidden transition-colors duration-200">
            <Register onRegister={handleLoginSuccess} onLoginClick={navigateToLogin} />
        </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light dark:bg-background-dark font-display text-[#111418] dark:text-white antialiased transition-colors duration-200">
      <Sidebar 
        currentScreen={currentScreen} 
        onNavigate={handleNavigate} 
        onLogout={handleLogout} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
      />
      <main className="flex-1 flex flex-col h-full overflow-hidden relative transition-all duration-300">
        {currentScreen === 'dashboard' && (
            <Dashboard onLogout={handleLogout} onNavigate={handleNavigate} onToggleSidebar={toggleSidebar} />
        )}
        {currentScreen === 'expenses' && (
            <Expenses onLogout={handleLogout} onNavigate={handleNavigate} onToggleSidebar={toggleSidebar} />
        )}
        {currentScreen === 'budgets' && (
            <Budgets onLogout={handleLogout} onNavigate={handleNavigate} onToggleSidebar={toggleSidebar} />
        )}
        {currentScreen === 'analytics' && (
            <Analytics onLogout={handleLogout} onNavigate={handleNavigate} onToggleSidebar={toggleSidebar} />
        )}
        {currentScreen === 'settings' && (
            <Settings onLogout={handleLogout} onNavigate={handleNavigate} onToggleSidebar={toggleSidebar} />
        )}
      </main>
    </div>
  );
};

export default App;