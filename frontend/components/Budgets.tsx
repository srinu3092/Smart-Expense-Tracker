import React, { useState, useEffect } from 'react';
import api from '../api';

interface BudgetsProps {
  onNavigate: (screen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings') => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

interface BudgetCategory {
  id: number;
  name: string;
  description: string;
  spent: number;
  limit: number;
  icon: string;
  color: string;
  barColor: string;
}

const colorSchemes = [
  { color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400', barColor: 'bg-orange-500' },
  { color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400', barColor: 'bg-primary' },
  { color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400', barColor: 'bg-red-500' },
  { color: 'bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400', barColor: 'bg-primary' },
  { color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400', barColor: 'bg-primary' },
];

const iconMap: { [key: string]: string } = {
  // Food & Dining
  'Food & Dining': 'restaurant',
  'Groceries': 'shopping_basket',
  'Coffee & Tea': 'local_cafe',
  'Fast Food': 'fastfood',

  // Transportation
  'Transportation': 'directions_car',
  'Fuel & Gas': 'local_gas_station',
  'Public Transit': 'directions_bus',
  'Parking': 'local_parking',
  'Taxi & Ride Share': 'local_taxi',

  // Housing
  'Housing': 'home',
  'Rent': 'house',
  'Mortgage': 'cottage',
  'Home Maintenance': 'home_repair_service',

  // Shopping
  'Shopping': 'shopping_bag',
  'Clothing': 'checkroom',
  'Electronics': 'devices',
  'Gifts': 'card_giftcard',
  'Personal Care': 'spa',

  // Entertainment
  'Entertainment': 'movie',
  'Movies & Shows': 'theaters',
  'Music & Concerts': 'music_note',
  'Sports & Fitness': 'fitness_center',
  'Hobbies': 'palette',
  'Games': 'sports_esports',

  // Bills & Utilities
  'Bills & Utilities': 'receipt_long',
  'Electricity': 'power',
  'Water': 'water_drop',
  'Internet & Phone': 'wifi',
  'Cable & Streaming': 'tv',

  // Healthcare
  'Healthcare': 'local_hospital',
  'Doctor Visits': 'medical_services',
  'Pharmacy': 'local_pharmacy',
  'Dental': 'medical_services',
  'Vision': 'visibility',
  'Insurance': 'health_and_safety',

  // Education
  'Education': 'school',
  'Tuition': 'account_balance',
  'Books & Supplies': 'menu_book',
  'Online Courses': 'cast_for_education',

  // Travel
  'Travel': 'flight',
  'Flights': 'flight_takeoff',
  'Hotels': 'hotel',
  'Vacation': 'beach_access',

  // Personal & Family
  'Childcare': 'child_care',
  'Pet Care': 'pets',
  'Hair & Beauty': 'content_cut',

  // Financial
  'Bank Fees': 'account_balance',
  'Investments': 'trending_up',
  'Savings': 'savings',
  'Taxes': 'receipt',
  'Donations': 'volunteer_activism',

  // Business
  'Business Expenses': 'business_center',
  'Office Supplies': 'inventory',

  // Subscriptions
  'Subscriptions': 'subscriptions',

  // Miscellaneous
  'Other': 'category',
};

const Budgets: React.FC<BudgetsProps> = ({ onNavigate, onLogout, onToggleSidebar }) => {
  const [budgets, setBudgets] = useState<BudgetCategory[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isBulkEditMode, setIsBulkEditMode] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [newBudget, setNewBudget] = useState({
    category_id: '',
    monthly_limit: '',
    alert_threshold: '0.8'
  });

  const [editBudget, setEditBudget] = useState({
    id: 0,
    monthly_limit: '',
    alert_threshold: '0.8',
    category_name: ''
  });

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      setIsLoading(true);
      const [budgetsRes, categoriesRes] = await Promise.all([
        api.get('/budgets/'),
        api.get('/categories/')
      ]);

      const transformedBudgets = budgetsRes.data.map((b: any, idx: number) => {
        const scheme = colorSchemes[idx % colorSchemes.length];
        return {
          id: b.id,
          name: b.category?.name || 'Unknown',
          description: b.category?.name || 'Category',
          spent: b.spent || 0,
          limit: b.monthly_limit || 0,
          icon: iconMap[b.category?.name] || b.category?.icon || 'category',
          color: scheme.color,
          barColor: scheme.barColor,
        };
      });

      setBudgets(transformedBudgets);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching budgets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalBudget = budgets.reduce((acc, curr) => acc + curr.limit, 0);
  const totalSpent = budgets.reduce((acc, curr) => acc + curr.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const percentSpent = (totalSpent / totalBudget) * 100;

  const filteredBudgets = budgets.filter(b => 
    b.name.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/budgets/', {
        category_id: parseInt(newBudget.category_id),
        monthly_limit: parseFloat(newBudget.monthly_limit),
        alert_threshold: parseFloat(newBudget.alert_threshold)
      });
      setIsModalOpen(false);
      setNewBudget({ category_id: '', monthly_limit: '', alert_threshold: '0.8' });
      showNotification('Budget created successfully');
      fetchBudgets();
    } catch (error: any) {
      console.error('Error creating budget:', error);
      showNotification(error.response?.data?.msg || 'Failed to create budget');
    }
  };

  const handleEditClick = (budget: BudgetCategory) => {
    setEditBudget({
      id: budget.id,
      monthly_limit: budget.limit.toString(),
      alert_threshold: '0.8',
      category_name: budget.name
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/budgets/${editBudget.id}`, {
        monthly_limit: parseFloat(editBudget.monthly_limit),
        alert_threshold: parseFloat(editBudget.alert_threshold)
      });
      setIsEditModalOpen(false);
      showNotification('Budget updated successfully');
      fetchBudgets();
    } catch (error: any) {
      console.error('Error updating budget:', error);
      showNotification(error.response?.data?.msg || 'Failed to update budget');
    }
  };

  const handleResetAll = () => {
    if (totalSpent === 0) {
        showNotification('Spending is already at ₹0');
        return;
    }
    showNotification('Reset functionality requires backend support');
  };

  const showNotification = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleExport = () => {
    const headers = ["Category", "Spent", "Limit", "Remaining"];
    const csvContent = [
      headers.join(","),
      ...budgets.map(b => `${b.name},${b.spent},${b.limit},${b.limit - b.spent}`)
    ].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "budgets.csv";
    link.click();
  };

  return (
    <div className="flex-1 overflow-y-auto relative">
        <header className="sticky top-0 z-20 flex items-center justify-between whitespace-nowrap border-b border-[#f0f2f5] dark:border-gray-800 bg-white/90 dark:bg-[#101722]/90 backdrop-blur-sm px-4 lg:px-8 py-3">
          <div className="flex items-center gap-4">
            <button className="text-[#111418] dark:text-white lg:hidden" onClick={onToggleSidebar}>
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div className="flex items-center gap-2 lg:hidden">
               <div className="size-8 text-primary flex items-center justify-center bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                  <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
               </div>
               <h2 className="text-[#111418] dark:text-white text-lg font-bold">ExpenseTracker</h2>
            </div>
            <h2 className="hidden lg:block text-[#111418] dark:text-white text-lg font-bold">Budgets</h2>
          </div>
          <div className="flex flex-1 justify-end gap-4 items-center">
            <div className="flex gap-2">
              <button className="flex items-center justify-center rounded-full size-10 hover:bg-[#f0f2f5] dark:hover:bg-gray-800 text-[#111418] dark:text-white transition-colors cursor-default" title="Notifications">
                <span className="material-symbols-outlined">notifications</span>
              </button>
              <button className="flex items-center justify-center rounded-full size-10 hover:bg-[#f0f2f5] dark:hover:bg-gray-800 text-[#111418] dark:text-white transition-colors cursor-default" title="Help">
                <span className="material-symbols-outlined">help</span>
              </button>
            </div>
            <div 
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-9 ring-2 ring-white dark:ring-gray-800 cursor-pointer" 
              style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAGUcHMRqmzpK3HuBy8JyHAHtPQ8pA8rdeNsSk-M3yEZRLQFSf8MlKXgwQyHkAyS4qgIknzt3ogSWQScWtVTQuO8etm4fPks9Jilm-eTULFALkHTFRrlkIUobPGwtuBB0b9_qn6rtj7iR2pahbcPrXaN6ozvL2JkeAQWykzpJyFTUaPNS5HRR1SsqHkYeAR5irBNudfF4DIXbSx5215EIkZKJUMQB29p0Cp4iiEKfJducjO7jrsEQpFeq0S3cBIdNsFbfFIS-E-wNs")'}}
              onClick={onLogout}
            ></div>
          </div>
        </header>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
        <main className="p-4 lg:p-8 gap-6 max-w-[1200px] mx-auto w-full animate-slide-down">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="text-[#111418] dark:text-white text-3xl font-bold tracking-tight">Monthly Budget</h2>
              <p className="text-[#60708a] text-sm md:text-base">Manage your spending limits and track expenses effectively.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <select className="appearance-none bg-white dark:bg-gray-800 border border-[#dbdfe6] dark:border-gray-700 text-[#111418] dark:text-white py-2.5 pl-4 pr-10 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer shadow-sm">
                  <option>October 2023</option>
                  <option>September 2023</option>
                  <option>August 2023</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#60708a]">
                  <span className="material-symbols-outlined text-xl">expand_more</span>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-all whitespace-nowrap active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Create New Budget
              </button>
            </div>
          </div>

          {/* Over Budget Alerts */}
          {budgets.filter(b => b.spent > b.limit).map(b => (
            <div key={b.id} className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl p-4 flex gap-4 items-start shadow-sm animate-scale-in mt-6">
                <div className="bg-red-100 dark:bg-red-900/50 rounded-full p-2 text-red-600 dark:text-red-400 shrink-0 animate-badge">
                <span className="material-symbols-outlined">warning</span>
                </div>
                <div className="flex flex-col flex-1">
                <div className="flex justify-between items-start">
                    <p className="text-[#111418] dark:text-white text-sm font-bold">Over Budget Alert</p>
                    <button className="text-[#60708a] hover:text-[#111418] dark:hover:text-white">
                    <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                </div>
                <p className="text-[#111418] dark:text-gray-300 text-sm mt-1">
                    You have exceeded your budget for <span className="font-semibold text-red-600 dark:text-red-400">'{b.name}'</span> by ₹{((b.spent || 0) - (b.limit || 0)).toFixed(2)}. Consider adjusting your limits.
                </p>
                </div>
            </div>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-white dark:bg-[#1e2732] p-6 rounded-xl border border-[#dbdfe6] dark:border-gray-800 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden group animate-fade-in-up" style={{animationDelay: '0.1s'}}>
              <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-primary">account_balance_wallet</span>
              </div>
              <p className="text-[#60708a] text-sm font-medium uppercase tracking-wide">Total Budget</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-[#111418] dark:text-white font-display tabular-nums">₹{totalBudget.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-primary h-full rounded-full animate-progress transition-width" style={{width: '100%'}}></div>
              </div>
            </div>
            <div className="bg-white dark:bg-[#1e2732] p-6 rounded-xl border border-[#dbdfe6] dark:border-gray-800 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden group animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-gray-500">payments</span>
              </div>
              <p className="text-[#60708a] text-sm font-medium uppercase tracking-wide">Spent</p>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-[#111418] dark:text-white font-display tabular-nums">₹{totalSpent.toLocaleString()}</span>
                <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-badge">
                  <span className="material-symbols-outlined text-xs">trending_down</span> 12%
                </span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-[#111418] dark:bg-gray-400 h-full rounded-full animate-progress transition-width" style={{width: `${Math.min(percentSpent, 100)}%`}}></div>
              </div>
            </div>
            <div className="bg-white dark:bg-[#1e2732] p-6 rounded-xl border border-[#dbdfe6] dark:border-gray-800 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden group animate-fade-in-up" style={{animationDelay: '0.3s'}}>
              <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-green-500">savings</span>
              </div>
              <p className="text-[#60708a] text-sm font-medium uppercase tracking-wide">Remaining</p>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-black font-display tabular-nums ${totalRemaining < 0 ? 'text-red-500' : 'text-primary'}`}>
                    ₹{totalRemaining.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 h-1 rounded-full mt-2 overflow-hidden">
                <div className={`h-full rounded-full animate-progress transition-width ${totalRemaining < 0 ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${Math.max(0, Math.min((totalRemaining/totalBudget)*100, 100))}%`}}></div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 mt-6">
            <div className="flex justify-between items-center">
              <h3 className="text-[#111418] dark:text-white text-lg font-bold">Budget Categories</h3>
              <div className="flex gap-2">
                <div className="relative">
                    <button className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-[#dbdfe6] dark:border-gray-700 text-[#111418] dark:text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors peer">
                        <span className="material-symbols-outlined text-lg">filter_list</span>
                        <span className="hidden sm:inline">Filter</span>
                    </button>
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#1a2636] shadow-lg rounded-lg border border-[#dbdfe6] dark:border-gray-700 opacity-0 invisible peer-focus-within:opacity-100 peer-focus-within:visible transition-all z-10 p-2">
                        <input 
                            className="w-full text-sm rounded-md border border-gray-200 dark:border-gray-600 bg-transparent px-2 py-1"
                            placeholder="Filter by name..."
                            value={filterQuery}
                            onChange={(e) => setFilterQuery(e.target.value)}
                        />
                    </div>
                </div>
                <button 
                    onClick={handleExport}
                    className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-[#dbdfe6] dark:border-gray-700 text-[#111418] dark:text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">download</span>
                  <span className="hidden sm:inline">Export</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredBudgets.map((budget, index) => {
                  const percent = Math.min((budget.spent / budget.limit) * 100, 100);
                  const isOver = budget.spent > budget.limit;
                  const statusColor = isOver ? 'bg-red-100 text-red-700 dark:text-red-300 border-red-200' : 'bg-green-100 text-green-700 dark:text-green-300 border-green-200';
                  const statusText = isOver ? 'Exceeded' : 'On Track';
                  
                  return (
                    <div key={budget.id} className="bg-white dark:bg-[#1e2732] p-5 rounded-xl border border-[#dbdfe6] dark:border-gray-800 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-[#232d3b] hover:border-primary/40 dark:hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 animate-fade-in-up group relative" style={{animationDelay: `${0.4 + (index * 0.1)}s`}}>
                        {isBulkEditMode && (
                             <div className="absolute top-2 right-2 z-10">
                                <span className="material-symbols-outlined text-primary cursor-pointer hover:scale-110 transition-transform">check_box_outline_blank</span>
                             </div>
                        )}
                        <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`${budget.color} p-2.5 rounded-lg`}>
                            <span className="material-symbols-outlined">{budget.icon}</span>
                            </div>
                            <div>
                            <h4 className="text-[#111418] dark:text-white font-bold">{budget.name}</h4>
                            <p className="text-[#60708a] text-xs">{budget.description}</p>
                            </div>
                        </div>
                        <span className={`${statusColor} dark:bg-opacity-20 text-xs font-bold px-2.5 py-1 rounded-full border dark:border-opacity-20 animate-badge`}>
                            {statusText}
                        </span>
                        </div>
                        <div className="space-y-2">
                        <div className="flex justify-between text-sm font-medium">
                            <span className={`${isOver ? 'text-red-600 dark:text-red-400' : 'text-[#111418] dark:text-white'}`}>₹{(budget.spent || 0).toFixed(2)} <span className="text-[#60708a] font-normal">spent</span></span>
                            <span className="text-sm text-[#111418] dark:text-white">₹{(budget.limit || 0).toFixed(2)} <span className="text-[#60708a] font-normal">limit</span></span>
                        </div>
                        <div className="w-full bg-[#f0f2f5] dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                            <div className={`${isOver ? 'bg-red-500' : budget.barColor} h-2.5 rounded-full animate-progress transition-width`} style={{width: `${percent}%`}}></div>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className={`${isOver ? 'text-red-600 dark:text-red-400 font-bold' : 'text-[#60708a]'} text-xs`}>{Math.round((budget.spent/budget.limit)*100)}% Used</span>
                            <button
                              onClick={() => handleEditClick(budget)}
                              className="text-primary hover:text-primary/80 text-sm font-semibold flex items-center gap-1"
                            >
                            Edit Budget <span className="material-symbols-outlined text-base">edit</span>
                            </button>
                        </div>
                        </div>
                    </div>
                  )
              })}

              {/* Add New Category Button */}
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#f8f9fa] dark:bg-gray-800/50 p-5 rounded-xl border-2 border-dashed border-[#dbdfe6] dark:border-gray-700 hover:border-primary/50 hover:bg-white dark:hover:bg-gray-800 hover:shadow-md transition-all hover:-translate-y-1 duration-300 flex flex-col items-center justify-center gap-3 group h-full min-h-[160px] animate-fade-in-up"
              >
                <div className="bg-white dark:bg-gray-700 p-3 rounded-full shadow-sm group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-primary text-2xl">add</span>
                </div>
                <span className="text-[#111418] dark:text-white font-bold text-sm">Add New Category</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1e2732] border border-[#dbdfe6] dark:border-gray-800 rounded-xl p-4 md:p-6 mt-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-scale-in" style={{animationDelay: '1s'}}>
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-lg text-primary">
                <span className="material-symbols-outlined">bolt</span>
              </div>
              <div className="flex flex-col">
                <h4 className="text-[#111418] dark:text-white font-bold">Quick Bulk Actions</h4>
                <p className="text-[#60708a] text-sm">Manage multiple budgets at once.</p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <button 
                onClick={handleResetAll}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#f0f2f5] dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-[#111418] dark:text-white px-4 py-2.5 rounded-lg text-sm font-bold transition-colors active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">restart_alt</span>
                Reset All
              </button>
              <button 
                onClick={() => setIsBulkEditMode(!isBulkEditMode)}
                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors active:scale-95 ${isBulkEditMode ? 'bg-primary text-white' : 'bg-[#f0f2f5] dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-[#111418] dark:text-white'}`}
              >
                <span className="material-symbols-outlined text-lg">edit_note</span>
                {isBulkEditMode ? 'Done Editing' : 'Bulk Edit'}
              </button>
            </div>
          </div>
        </main>
        )}

        {/* Create Budget Modal */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#1a2636] shadow-xl animate-scale-in">
                <div className="flex items-center justify-between border-b border-[#dbdfe6] dark:border-gray-700 p-6">
                <h3 className="text-xl font-bold text-[#111418] dark:text-white">Create New Budget</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                    <span className="material-symbols-outlined">close</span>
                </button>
                </div>
                <form onSubmit={handleAddBudget} className="p-6 flex flex-col gap-4">
                <div>
                    <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Category</label>
                    <select
                        required
                        value={newBudget.category_id}
                        onChange={(e) => setNewBudget({...newBudget, category_id: e.target.value})}
                        className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                        <option value="">Select a category...</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Budget Limit (₹)</label>
                    <input
                        required
                        type="number"
                        step="0.01"
                        value={newBudget.monthly_limit}
                        onChange={(e) => setNewBudget({...newBudget, monthly_limit: e.target.value})}
                        className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary"
                        placeholder="500.00"
                    />
                </div>
                <div className="flex justify-end gap-3 mt-4">
                    <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="rounded-lg border border-[#dbdfe6] dark:border-gray-600 px-4 py-2 text-sm font-medium text-[#60708a] dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit"
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 shadow-sm"
                    >
                        Create Budget
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}

        {/* Edit Budget Modal */}
        {isEditModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#1a2636] shadow-xl animate-scale-in">
                <div className="flex items-center justify-between border-b border-[#dbdfe6] dark:border-gray-700 p-6">
                <h3 className="text-xl font-bold text-[#111418] dark:text-white">Edit Budget</h3>
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                    <span className="material-symbols-outlined">close</span>
                </button>
                </div>
                <form onSubmit={handleUpdateBudget} className="p-6 flex flex-col gap-4">
                <div>
                    <label htmlFor="edit-category" className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Category</label>
                    <input
                        id="edit-category"
                        disabled
                        value={editBudget.category_name}
                        className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-gray-100 dark:bg-gray-800 px-3 py-2 text-sm text-[#111418] dark:text-white cursor-not-allowed"
                    />
                    <p className="text-xs text-[#60708a] mt-1">Category cannot be changed</p>
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Budget Limit (₹)</label>
                    <input
                        required
                        type="number"
                        step="0.01"
                        value={editBudget.monthly_limit}
                        onChange={(e) => setEditBudget({...editBudget, monthly_limit: e.target.value})}
                        className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary"
                        placeholder="500.00"
                    />
                </div>
                <div className="flex justify-end gap-3 mt-4">
                    <button
                        type="button"
                        onClick={() => setIsEditModalOpen(false)}
                        className="rounded-lg border border-[#dbdfe6] dark:border-gray-600 px-4 py-2 text-sm font-medium text-[#60708a] dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 shadow-sm"
                    >
                        Update Budget
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}

        {/* Toast Notification */}
        {showToast && (
            <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-white dark:bg-[#1a2636] border border-green-200 dark:border-green-900 rounded-lg shadow-lg shadow-green-900/5 animate-toast">
              <div className="flex items-center justify-center size-8 rounded-full bg-green-100 dark:bg-green-900/30">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-xl">check_circle</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#111418] dark:text-white">Success</span>
                <span className="text-xs text-[#60708a] dark:text-gray-400">{toastMessage}</span>
              </div>
              <button onClick={() => setShowToast(false)} className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
        )}
    </div>
  );
};

export default Budgets;