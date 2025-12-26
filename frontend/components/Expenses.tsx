import React, { useState, useMemo, useRef, useEffect } from 'react';
import api from '../api';

interface ExpensesProps {
  onNavigate: (screen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings') => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

interface Category {
  id: number;
  name: string;
  icon?: string;
  color?: string;
}

interface Expense {
  id: number;
  date: string;
  description: string;
  amount: number;
  category_id: number;
  category?: Category;
}

const Expenses: React.FC<ExpensesProps> = ({ onNavigate, onLogout, onToggleSidebar }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // New Expense Form State
  const [newExpense, setNewExpense] = useState({
    category_id: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  // Fetch expenses and categories on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [expensesRes, categoriesRes] = await Promise.all([
          api.get('/expenses/'),
          api.get('/categories/')
        ]);
        setExpenses(expensesRes.data);
        setCategories(categoriesRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, startDate, endDate, minAmount, maxAmount]);

  // Filter Logic
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const matchesSearch = (expense.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (expense.category?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter ? String(expense.category_id) === categoryFilter : true;
      const matchesStartDate = startDate ? expense.date >= startDate : true;
      const matchesEndDate = endDate ? expense.date <= endDate : true;

      const expenseAmount = expense.amount;
      const minVal = parseFloat(minAmount);
      const maxVal = parseFloat(maxAmount);

      const matchesMinAmount = !isNaN(minVal) ? expenseAmount >= minVal : true;
      const matchesMaxAmount = !isNaN(maxVal) ? expenseAmount <= maxVal : true;

      return matchesSearch && matchesCategory && matchesStartDate && matchesEndDate && matchesMinAmount && matchesMaxAmount;
    });
  }, [expenses, searchQuery, categoryFilter, startDate, endDate, minAmount, maxAmount]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await api.delete(`/expenses/${id}`);
        setExpenses(expenses.filter(e => e.id !== id));
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense');
      }
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/expenses/', {
        amount: parseFloat(newExpense.amount),
        category_id: parseInt(newExpense.category_id),
        date: newExpense.date,
        description: newExpense.description
      });
      setExpenses([response.data, ...expenses]);
      setIsAddModalOpen(false);
      setNewExpense({
        category_id: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
      });
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense');
    }
  };

  const handleApplyFilters = () => {
    if (detailsRef.current) {
        detailsRef.current.open = false;
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
    // Current page is reset by useEffect
  };

  const handleExport = () => {
    const headers = ["ID", "Date", "Category", "Description", "Amount"];
    const csvContent = [
      headers.join(","),
      ...filteredExpenses.map(e => `${e.id},${e.date},"${e.category?.name || 'Uncategorized'}","${e.description || ''}",${e.amount}`)
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "expenses.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderPageNumbers = () => {
      const pages = [];
      const maxVisibleButtons = 3;
      
      // Calculate range centered on current page, but bounded by totalPages
      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages, startPage + maxVisibleButtons - 1);
      
      // Adjust start if we're near the end
      if (endPage - startPage + 1 < maxVisibleButtons) {
          startPage = Math.max(1, endPage - maxVisibleButtons + 1);
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(
            <button 
                key={i}
                onClick={() => handlePageChange(i)}
                className={`inline-flex items-center justify-center rounded-md px-3 py-1 text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95 ${currentPage === i ? 'bg-primary text-white shadow-sm font-bold' : 'text-[#60708a] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            >
                {i}
            </button>
        );
      }
      return pages;
  };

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
          <h2 className="hidden lg:block text-[#111418] dark:text-white text-xl font-bold leading-tight tracking-[-0.015em]">Expenses</h2>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center justify-center rounded-full size-10 text-[#60708a] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 active:scale-95">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <div 
            className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-9 border border-gray-200 dark:border-gray-700 hover:ring-2 hover:ring-primary/20 transition-all duration-200 cursor-pointer relative group" 
            style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuA6EobDeiWxMeTCA7W0W1vEf9CODxMaHe5KFum261XJMpIeICBKPUmQicfQjB50eCzOjP4Mrb46VIvvzokUy3ps6ZgKkxHTnkshHMaSp3fl4PdiiGy_hyYeWWbOik1-t8pu-z5ugxT7fPvqiC1xNu79WI3faBdDnZXALfgKskbhH7tf0PUn9ZFQJKKpLvfbnzynVdOR1ATFBFyJZQA9ysbvMI8c781X1Xs-3VjDaul4Bkqyfiu-RcA2RWRqeQ1qri59OK0Y-HaOsjA")'}}
            onClick={onLogout}
            title="Sign Out"
          >
              <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/10 transition-colors"></div>
          </div>
        </div>
      </header>

      <div className="p-4 md:p-8 max-w-7xl mx-auto animate-slide-down">
        <div className="flex flex-col sm:flex-row flex-wrap justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black leading-tight tracking-tight text-[#111418] dark:text-white">Transaction History</h1>
            <p className="text-[#60708a] dark:text-gray-400 text-sm mt-1">Manage and track your financial records</p>
          </div>
          <div className="flex gap-3">
            <button 
                onClick={handleExport}
                className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white dark:bg-[#18212f] border border-[#dbdfe6] dark:border-[#3e4a5b] px-4 text-sm font-bold text-[#111418] dark:text-white hover:bg-gray-50 dark:hover:bg-[#253041] hover:border-gray-300 transition-all duration-200 active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]">download</span>
              <span>Export</span>
            </button>
            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white hover:bg-primary/90 hover:shadow-md transition-all duration-200 active:scale-95 shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>Add Expense</span>
            </button>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-[#dbdfe6] dark:border-[#2b3545] bg-white dark:bg-[#18212f] shadow-sm overflow-hidden transition-all duration-300 ease-in-out">
          <details ref={detailsRef} className="group transition-all duration-300" open>
            <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4 bg-gray-50 dark:bg-[#1f2937]/50 select-none hover:bg-gray-100 dark:hover:bg-[#1f2937]/80 transition-colors duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">filter_list</span>
                <p className="text-[#111418] dark:text-white text-sm font-semibold">Filters & Search</p>
              </div>
              <span className="material-symbols-outlined text-[#60708a] transition-transform duration-300 ease-in-out group-open:rotate-180">expand_more</span>
            </summary>
            <div className="p-6 border-t border-[#dbdfe6] dark:border-[#2b3545]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="col-span-1 md:col-span-2 lg:col-span-1">
                  <label className="block text-xs font-medium text-[#60708a] dark:text-gray-400 mb-1.5">Search</label>
                  <div className="relative flex w-full items-center rounded-lg bg-[#f0f2f5] dark:bg-[#253041] h-10 focus-within:ring-2 focus-within:ring-primary/20 focus-within:bg-white dark:focus-within:bg-[#2b3545] transition-all duration-200">
                    <span className="material-symbols-outlined absolute left-3 text-[#60708a] text-[20px]">search</span>
                    <input 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-full w-full bg-transparent border-none pl-10 pr-3 text-sm text-[#111418] dark:text-white placeholder:text-[#60708a] focus:ring-0 transition-colors" 
                        placeholder="Merchant or description..." 
                        type="text"
                    />
                  </div>
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-medium text-[#60708a] dark:text-gray-400 mb-1.5">Category</label>
                  <div className="relative group/select">
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="h-10 w-full appearance-none rounded-lg bg-[#f0f2f5] dark:bg-[#253041] border-none px-3 pr-8 text-sm text-[#111418] dark:text-white focus:ring-2 focus:ring-primary/20 cursor-pointer hover:bg-[#e5e7eb] dark:hover:bg-[#323d4d] transition-colors duration-200"
                    >
                      <option value="">All Categories</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-2.5 top-2.5 pointer-events-none text-[#60708a] text-[20px] transition-transform duration-200 group-focus-within/select:rotate-180">expand_more</span>
                  </div>
                </div>
                <div className="col-span-1 md:col-span-2 lg:col-span-2 flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-[#60708a] dark:text-gray-400 mb-1.5">Start Date</label>
                    <input 
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="h-10 w-full rounded-lg bg-[#f0f2f5] dark:bg-[#253041] border-none px-3 text-sm text-[#111418] dark:text-white focus:ring-2 focus:ring-primary/20 hover:bg-[#e5e7eb] dark:hover:bg-[#323d4d] transition-colors duration-200" 
                        type="date"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-[#60708a] dark:text-gray-400 mb-1.5">End Date</label>
                    <input 
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="h-10 w-full rounded-lg bg-[#f0f2f5] dark:bg-[#253041] border-none px-3 text-sm text-[#111418] dark:text-white focus:ring-2 focus:ring-primary/20 hover:bg-[#e5e7eb] dark:hover:bg-[#323d4d] transition-colors duration-200" 
                        type="date"
                    />
                  </div>
                </div>
                <div className="col-span-1 md:col-span-2 flex gap-2 items-end">
                  <div className="w-full">
                    <label className="block text-xs font-medium text-[#60708a] dark:text-gray-400 mb-1.5">Min Amount</label>
                    <div className="relative flex w-full items-center rounded-lg bg-[#f0f2f5] dark:bg-[#253041] h-10 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-200">
                      <span className="pl-3 text-[#60708a] text-sm">₹</span>
                      <input
                        value={minAmount}
                        onChange={(e) => setMinAmount(e.target.value)}
                        className="h-full w-full bg-transparent border-none pl-1 pr-3 text-sm text-[#111418] dark:text-white placeholder:text-[#60708a] focus:ring-0"
                        placeholder="0.00"
                        type="number"
                      />
                    </div>
                  </div>
                  <div className="w-full">
                    <label className="block text-xs font-medium text-[#60708a] dark:text-gray-400 mb-1.5">Max Amount</label>
                    <div className="relative flex w-full items-center rounded-lg bg-[#f0f2f5] dark:bg-[#253041] h-10 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-200">
                      <span className="pl-3 text-[#60708a] text-sm">₹</span>
                      <input 
                        value={maxAmount}
                        onChange={(e) => setMaxAmount(e.target.value)}
                        className="h-full w-full bg-transparent border-none pl-1 pr-3 text-sm text-[#111418] dark:text-white placeholder:text-[#60708a] focus:ring-0" 
                        placeholder="10000+" 
                        type="number"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-span-1 md:col-span-2 lg:col-span-2 flex items-end justify-end gap-3 mt-2 lg:mt-0">
                  <button 
                    onClick={handleClearFilters}
                    className="h-10 px-4 rounded-lg text-sm font-medium text-[#60708a] hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 active:scale-95"
                  >
                    Clear All
                  </button>
                  <button 
                    onClick={handleApplyFilters}
                    className="h-10 px-6 rounded-lg bg-primary text-sm font-bold text-white hover:bg-primary/90 hover:shadow-md transition-all duration-200 active:scale-95 shadow-sm"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </details>
        </div>

        <div className="flex flex-col rounded-xl border border-[#dbdfe6] dark:border-[#2b3545] bg-white dark:bg-[#18212f] shadow-sm overflow-hidden animate-modal-enter" style={{animationDelay: '0.1s', opacity: 0, animationFillMode: 'forwards'}}>
          <div className="flex flex-wrap items-center justify-between p-4 border-b border-[#dbdfe6] dark:border-[#2b3545]">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#111418] dark:text-white">All Expenses</span>
              <span className="rounded-full bg-[#f0f2f5] dark:bg-[#253041] px-2 py-0.5 text-xs font-medium text-[#60708a]">{filteredExpenses.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#60708a]">Sort by:</span>
              <button className="flex items-center gap-1 text-xs font-medium text-[#111418] dark:text-white hover:text-primary transition-colors group">
                Date <span className="material-symbols-outlined text-[16px] transition-transform duration-200 group-hover:rotate-180">arrow_downward</span>
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#f9fafb] dark:bg-[#1f2937]/50 text-[#60708a] dark:text-gray-400">
                <tr>
                  <th className="px-6 py-3 font-medium w-12">
                    <input className="rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-[#253041] text-primary focus:ring-primary h-4 w-4 transition-all duration-200 cursor-pointer hover:border-primary" type="checkbox"/>
                  </th>
                  <th className="px-6 py-3 font-medium cursor-pointer group hover:text-primary transition-colors duration-200">Date</th>
                  <th className="px-6 py-3 font-medium cursor-pointer group hover:text-primary transition-colors duration-200">Category</th>
                  <th className="px-6 py-3 font-medium w-1/3 cursor-pointer group hover:text-primary transition-colors duration-200">Description</th>
                  <th className="px-6 py-3 font-medium text-right cursor-pointer group hover:text-primary transition-colors duration-200">Amount</th>
                  <th className="px-6 py-3 font-medium text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dbdfe6] dark:divide-[#2b3545]">
                {paginatedExpenses.length > 0 ? (
                    paginatedExpenses.map((expense) => (
                        <tr key={expense.id} className="group hover:bg-[#f0f2f5] dark:hover:bg-[#253041]/50 transition-colors duration-300 ease-in-out cursor-default">
                        <td className="px-6 py-4">
                            <input className="rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-[#253041] text-primary focus:ring-primary h-4 w-4 cursor-pointer hover:border-primary transition-all duration-200" type="checkbox"/>
                        </td>
                        <td className="px-6 py-4 text-[#111418] dark:text-white">{expense.date}</td>
                        <td className="px-6 py-4">
                            <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-900/30 px-2 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 ring-1 ring-inset ring-blue-700/10 transition-transform duration-200 group-hover:scale-105 capitalize">
                                {expense.category?.name || 'Uncategorized'}
                            </span>
                        </td>
                        <td className="px-6 py-4 text-[#111418] dark:text-white">
                            <div className="flex flex-col">
                                <span className="font-medium">{expense.description || 'No description'}</span>
                                <span className="text-xs text-[#60708a] dark:text-gray-400">{expense.date}</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-[#111418] dark:text-white tabular-nums">₹{(expense.amount || 0).toFixed(2)}</td>
                        <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                            <button className="text-[#60708a] hover:text-primary p-1 rounded-md hover:bg-primary/10 transition-colors duration-200" title="Edit">
                                <span className="material-symbols-outlined text-[20px]">edit</span>
                            </button>
                            <button 
                                onClick={() => handleDelete(expense.id)}
                                className="text-[#60708a] hover:text-red-600 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200" 
                                title="Delete"
                            >
                                <span className="material-symbols-outlined text-[20px]">delete</span>
                            </button>
                            </div>
                        </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-[#60708a] dark:text-gray-400">
                            No expenses found matching your filters.
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-[#dbdfe6] dark:border-[#2b3545] px-6 py-4 bg-gray-50 dark:bg-[#1f2937]/30">
            <div className="flex items-center gap-2 text-sm text-[#60708a] dark:text-gray-400">
              <span>Rows per page:</span>
              <select 
                value={itemsPerPage}
                onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                }}
                className="h-8 rounded bg-white dark:bg-[#253041] border border-[#dbdfe6] dark:border-gray-600 text-sm focus:ring-primary focus:border-primary px-2 py-0 cursor-pointer hover:border-primary transition-colors duration-200"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="inline-flex items-center rounded-md px-2 py-1 text-sm font-medium text-[#60708a] hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:hover:bg-transparent transition-colors duration-200 active:scale-95 group"
              >
                <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:-translate-x-1">chevron_left</span>
                Prev
              </button>
              
              {renderPageNumbers()}

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="inline-flex items-center rounded-md px-2 py-1 text-sm font-medium text-[#60708a] hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:hover:bg-transparent transition-colors duration-200 active:scale-95 group"
              >
                Next
                <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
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
            <form onSubmit={handleAddSubmit} className="p-6 flex flex-col gap-4">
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

export default Expenses;