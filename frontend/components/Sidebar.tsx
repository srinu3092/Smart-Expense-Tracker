import React from 'react';

interface SidebarProps {
  currentScreen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings';
  onNavigate: (screen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings') => void;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onNavigate, onLogout, isOpen, onClose, isCollapsed, onToggleCollapse }) => {
  const menuItems = [
    { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
    { id: 'expenses', icon: 'receipt_long', label: 'Expenses' },
    { id: 'budgets', icon: 'credit_card', label: 'Budgets' },
    { id: 'analytics', icon: 'bar_chart', label: 'Analytics' },
    { id: 'settings', icon: 'settings', label: 'Settings' },
  ] as const;

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 flex flex-col justify-between border-r border-[#e5e7eb] dark:border-gray-800 bg-white dark:bg-[#1a2230] transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} ${isCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-6'} py-5 border-b border-[#f0f2f5] dark:border-gray-700 min-h-[73px] transition-all duration-300`}>
            <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
                <div className="size-8 text-primary flex-shrink-0">
                <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path clipRule="evenodd" d="M39.475 21.6262C40.358 21.4363 40.6863 21.5589 40.7581 21.5934C40.7876 21.655 40.8547 21.857 40.8082 22.3336C40.7408 23.0255 40.4502 24.0046 39.8572 25.2301C38.6799 27.6631 36.5085 30.6631 33.5858 33.5858C30.6631 36.5085 27.6632 38.6799 25.2301 39.8572C24.0046 40.4502 23.0255 40.7407 22.3336 40.8082C21.8571 40.8547 21.6551 40.7875 21.5934 40.7581C21.5589 40.6863 21.4363 40.358 21.6262 39.475C21.8562 38.4054 22.4689 36.9657 23.5038 35.2817C24.7575 33.2417 26.5497 30.9744 28.7621 28.762C30.9744 26.5497 33.2417 24.7574 35.2817 23.5037C36.9657 22.4689 38.4054 21.8562 39.475 21.6262ZM4.41189 29.2403L18.7597 43.5881C19.8813 44.7097 21.4027 44.9179 22.7217 44.7893C24.0585 44.659 25.5148 44.1631 26.9723 43.4579C29.9052 42.0387 33.2618 39.5667 36.4142 36.4142C39.5667 33.2618 42.0387 29.9052 43.4579 26.9723C44.1631 25.5148 44.659 24.0585 44.7893 22.7217C44.9179 21.4027 44.7097 19.8813 43.5881 18.7597L29.2403 4.41187C27.8527 3.02428 25.8765 3.02573 24.2861 3.36776C22.6081 3.72863 20.7334 4.58419 18.8396 5.74801C16.4978 7.18716 13.9881 9.18353 11.5858 11.5858C9.18354 13.988 7.18717 16.4978 5.74802 18.8396C4.58421 20.7334 3.72865 22.6081 3.36778 24.2861C3.02574 25.8765 3.02429 27.8527 4.41189 29.2403Z" fill="currentColor" fillRule="evenodd"></path>
                </svg>
                </div>
                {!isCollapsed && (
                    <h2 className="text-[#111418] dark:text-white text-lg font-bold leading-tight whitespace-nowrap animate-fade-in">ExpenseTracker</h2>
                )}
            </div>
            <button className="lg:hidden text-gray-500" onClick={onClose}>
                <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-2 p-4 flex-1 overflow-y-auto overflow-x-hidden">
            {menuItems.map((item) => (
                <button 
                    key={item.id}
                    onClick={() => {
                        onNavigate(item.id);
                        if (window.innerWidth < 1024) onClose();
                    }}
                    title={isCollapsed ? item.label : ''}
                    className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-3 gap-3'} py-2 rounded-lg transition-all duration-200 group relative ${
                        currentScreen === item.id 
                        ? 'bg-primary/10 text-primary dark:text-blue-400' 
                        : 'text-[#60708a] dark:text-gray-400 hover:bg-[#f0f2f5] dark:hover:bg-gray-700'
                    }`}
                >
                <span className="material-symbols-outlined flex-shrink-0" style={currentScreen === item.id ? {fontVariationSettings: "'FILL' 1"} : {}}>{item.icon}</span>
                {!isCollapsed && (
                    <p className="text-sm font-medium leading-normal whitespace-nowrap animate-fade-in">{item.label}</p>
                )}
                {/* Hover Tooltip for collapsed state */}
                {isCollapsed && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        {item.label}
                    </div>
                )}
                </button>
            ))}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-[#f0f2f5] dark:border-gray-700">
            {/* Desktop Collapse Toggle */}
            <button 
                onClick={onToggleCollapse}
                className={`hidden lg:flex items-center justify-center w-full p-2 mb-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${isCollapsed ? '' : 'ml-auto w-auto self-end'}`}
                title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
                <span className="material-symbols-outlined">
                    {isCollapsed ? 'chevron_right' : 'chevron_left'}
                </span>
            </button>

            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors`} onClick={onLogout} title="Sign Out">
                <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 ring-2 ring-white dark:ring-gray-600 flex-shrink-0" data-alt="User avatar profile picture" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBiG_gklYUkVc0IfqEMUjvO4TZ9Yc6n1qLcgMxYM7LZrGnwRqCcuCn7NYcvXdNA19yd7PtTM1L6M0GUi9RohrsMQpm5DRgBztbFUWFHKouDvB9LP2IkBZKpR-h6XUz2LghmbfSwU9foQOCp1R9s-ESNI6oBoyrQnfSFvRYJMtNBFxJyV1kLrk9msD1NKQTlvll0HxIqtSpO5Y9sHmrGzFNht0FUEDxNTjVBVOXs9lIOYQHZmP3HyjOxBpINREWi71IFKnTLaAbggTU")'}}></div>
                {!isCollapsed && (
                    <div className="flex flex-col animate-fade-in overflow-hidden">
                        <h1 className="text-[#111418] dark:text-white text-sm font-medium leading-normal truncate">Alex Doe</h1>
                        <p className="text-[#60708a] dark:text-gray-400 text-xs font-normal leading-normal truncate">Sign Out</p>
                    </div>
                )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;