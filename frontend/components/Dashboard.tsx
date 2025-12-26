import React, { useState, useEffect } from 'react';
import api from '../api';

interface DashboardProps {
  onLogout: () => void;
  onNavigate: (screen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings') => void;
  onToggleSidebar: () => void;
}

interface AnalyticsSummary {
  total_expenses: number;
  expense_count: number;
  average_expense: number;
  period_start?: string;
  period_end?: string;
}

interface CategoryData {
  category_id: number;
  category_name: string;
  total_amount: number;
  percentage: number;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout, onNavigate, onToggleSidebar }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [newExpense, setNewExpense] = useState({
    category_id: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [summaryRes, categoryRes, categoriesRes] = await Promise.all([
        api.get('/analytics/summary'),
        api.get('/analytics/by-category'),
        api.get('/categories/')
      ]);
      setSummary(summaryRes.data);
      setCategoryData(categoryRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/expenses/', {
        amount: parseFloat(newExpense.amount),
        category_id: parseInt(newExpense.category_id),
        date: newExpense.date,
        description: newExpense.description
      });
      setIsAddModalOpen(false);
      setNewExpense({
        category_id: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
      });
      // Refresh dashboard data
      fetchDashboardData();
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense');
    }
  };

  const totalExpenses = summary?.total_expenses || 0;
  const expenseCount = summary?.expense_count || 0;
  const averageExpense = summary?.average_expense || 0;

  // Get top category
  const topCategory = categoryData.length > 0 ? categoryData[0] : null;

  // Generate colors for categories
  const categoryColors = ['#3d84f5', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

  return (
    <div className="flex-1 overflow-y-auto relative">
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#1A222F]/90 backdrop-blur-md border-b border-[#f0f2f5] dark:border-gray-800 px-4 md:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-[#60708a] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <div className="size-8 text-primary flex items-center justify-center bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
            </div>
            <h2 className="text-[#111418] dark:text-white text-lg font-bold">ExpenseTracker</h2>
          </div>
          <h2 className="hidden lg:block text-[#111418] dark:text-white text-xl font-bold">Dashboard</h2>
        </div>

        <div className="flex items-center gap-4">
          <button className="flex items-center justify-center rounded-full size-10 text-[#60708a] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors active:scale-95">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <div
            className="bg-center bg-no-repeat bg-cover rounded-full size-9 border border-gray-200 dark:border-gray-700 hover:ring-2 ring-primary/20 transition-all cursor-pointer relative group"
            style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCkWU740q9sBIONRKyHmjndsgQknJjZEkytQ6-hK60ZPIrhWSrWirx2aq4dsRnEpXxM-PhKJZ4Pku6XcTXs8yEvpumPtgnmd0eqp_qmnKoTTJ7NLWFgh8-1bZ4m3AaGfHr5AylIVje_yr_pfVCTQUEdeUjP1h4SrKvmM9xvdAzM8XpJF_-zfS8pKGzpVHUBbUkNFAOCAVEdxYwT4yJjZ1tZiGvVtGK6_Ttfn41xXz4nflHF562BGWlQ0bS2su47exFYI4zLc2-z-nE")'}}
            onClick={onLogout}
            title="Sign Out"
          >
            <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/10 transition-colors"></div>
          </div>
        </div>
      </header>

      <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-fade-in-down" style={{animationDelay: '0.1s'}}>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-[-0.033em] text-[#111418] dark:text-white">Overview</h1>
            <p className="text-[#60708a] dark:text-gray-400 text-base font-normal mt-1">Your financial health at a glance</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 active:scale-95 text-white rounded-lg h-10 px-4 text-sm font-bold tracking-[0.015em] transition-all shadow-sm min-w-[140px] hover:shadow-md hover:shadow-primary/20 group"
            >
              <span className="material-symbols-outlined text-[20px] transition-transform group-hover:rotate-90">add</span>
              <span>Add Expense</span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col gap-3 rounded-xl p-5 bg-white dark:bg-[#1A222F] border border-[#dbdfe6] dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-scale-in" style={{animationDelay: '0.4s'}}>
                <div className="flex justify-between items-start">
                  <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg text-primary">
                    <span className="material-symbols-outlined">payments</span>
                  </div>
                </div>
                <div>
                  <p className="text-[#60708a] dark:text-gray-400 text-sm font-medium">Total Expenses</p>
                  <p className="text-[#111418] dark:text-white text-2xl font-bold mt-1">₹{(totalExpenses || 0).toFixed(2)}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl p-5 bg-white dark:bg-[#1A222F] border border-[#dbdfe6] dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-scale-in" style={{animationDelay: '0.5s'}}>
                <div className="flex justify-between items-start">
                  <div className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded-lg text-purple-600 dark:text-purple-400">
                    <span className="material-symbols-outlined">receipt_long</span>
                  </div>
                </div>
                <div>
                  <p className="text-[#60708a] dark:text-gray-400 text-sm font-medium">Total Transactions</p>
                  <p className="text-[#111418] dark:text-white text-2xl font-bold mt-1">{expenseCount}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl p-5 bg-white dark:bg-[#1A222F] border border-[#dbdfe6] dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-scale-in" style={{animationDelay: '0.6s'}}>
                <div className="flex justify-between items-start">
                  <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded-lg text-green-600 dark:text-green-400">
                    <span className="material-symbols-outlined">analytics</span>
                  </div>
                </div>
                <div>
                  <p className="text-[#60708a] dark:text-gray-400 text-sm font-medium">Average Expense</p>
                  <p className="text-[#111418] dark:text-white text-2xl font-bold mt-1">₹{(averageExpense || 0).toFixed(2)}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl p-5 bg-white dark:bg-[#1A222F] border border-[#dbdfe6] dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-scale-in" style={{animationDelay: '0.7s'}}>
                <div className="flex justify-between items-start">
                  <div className="bg-pink-50 dark:bg-pink-900/30 p-2 rounded-lg text-pink-600 dark:text-pink-400">
                    <span className="material-symbols-outlined">category</span>
                  </div>
                </div>
                <div>
                  <p className="text-[#60708a] dark:text-gray-400 text-sm font-medium">Top Category</p>
                  <p className="text-[#111418] dark:text-white text-xl font-bold mt-1">{topCategory?.category_name || 'N/A'}</p>
                  {topCategory && <p className="text-[#60708a] dark:text-gray-500 text-xs mt-1">₹{(topCategory.total_amount || 0).toFixed(2)} ({(topCategory.percentage || 0).toFixed(1)}%)</p>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#1A222F] rounded-xl p-6 border border-[#dbdfe6] dark:border-gray-800 shadow-sm flex flex-col h-full animate-scale-in" style={{animationDelay: '0.8s'}}>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-[#111418] dark:text-white">Spending by Category</h3>
                </div>
                {categoryData.length > 0 && totalExpenses > 0 ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-8 grow">
                    <div className="relative size-48 rounded-full shadow-inner" style={{
                      background: `conic-gradient(${categoryData.map((cat, idx) => {
                        const prevPercentage = categoryData.slice(0, idx).reduce((sum, c) => sum + (c.percentage || 0), 0);
                        const color = categoryColors[idx % categoryColors.length];
                        return `${color} ${prevPercentage}% ${prevPercentage + (cat.percentage || 0)}%`;
                      }).join(', ')})`
                    }}>
                      <div className="absolute inset-0 m-auto size-32 bg-white dark:bg-[#1A222F] rounded-full flex items-center justify-center shadow-sm z-10">
                        <div className="text-center">
                          <span className="block text-xs text-[#60708a] dark:text-gray-400 font-medium">Total</span>
                          <span className="block text-lg font-bold text-[#111418] dark:text-white">₹{(totalExpenses || 0).toFixed(0)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 min-w-[140px]">
                      {categoryData.slice(0, 5).map((cat, idx) => (
                        <div key={cat.category_id} className="flex items-center justify-between gap-2 group cursor-default">
                          <div className="flex items-center gap-2">
                            <div className="size-3 rounded-full group-hover:scale-125 transition-transform duration-200" style={{backgroundColor: categoryColors[idx % categoryColors.length]}}></div>
                            <span className="text-sm text-[#111418] dark:text-gray-300">{cat.category_name}</span>
                          </div>
                          <span className="text-sm font-medium text-[#60708a] dark:text-gray-400">{(cat.percentage || 0).toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 text-[#60708a]">No expense data available</div>
                )}
              </div>

              <div className="bg-white dark:bg-[#1A222F] rounded-xl p-6 border border-[#dbdfe6] dark:border-gray-800 shadow-sm flex flex-col h-full animate-scale-in" style={{animationDelay: '0.9s'}}>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-[#111418] dark:text-white">Category Breakdown</h3>
                </div>
                <div className="flex flex-col gap-3">
                  {categoryData.length > 0 && totalExpenses > 0 ? (
                    categoryData.slice(0, 6).map((cat, idx) => (
                      <div key={cat.category_id} className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#111418] dark:text-white font-medium">{cat.category_name}</span>
                          <span className="text-[#60708a]">₹{(cat.total_amount || 0).toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div
                            className="h-2 rounded-full transition-all duration-500"
                            style={{
                              width: `${(cat.percentage || 0)}%`,
                              backgroundColor: categoryColors[idx % categoryColors.length]
                            }}
                          ></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-[#60708a] py-8">No categories to display</div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1a2636] shadow-xl animate-scale-in">
            <div className="flex items-center justify-between border-b border-[#dbdfe6] dark:border-gray-700 p-6">
              <h3 className="text-xl font-bold text-[#111418] dark:text-white">Add New Expense</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Date</label>
                  <input
                    required
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                    className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Amount (₹)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                    className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Category</label>
                <select
                  required
                  value={newExpense.category_id}
                  onChange={(e) => setNewExpense({...newExpense, category_id: e.target.value})}
                  className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">Select a category...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[#111418] dark:text-gray-300">Description</label>
                <textarea
                  rows={3}
                  placeholder="Optional details..."
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                ></textarea>
              </div>
              <div className="mt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-lg border border-[#dbdfe6] dark:border-gray-600 px-4 py-2 text-sm font-medium text-[#60708a] dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 shadow-sm"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
