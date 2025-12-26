import React, { useState, useEffect } from 'react';
import api from '../api';

interface AnalyticsProps {
  onNavigate: (screen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings') => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

interface AnalyticsSummary {
  total_expenses: number;
  expense_count: number;
  average_expense: number;
}

interface CategoryData {
  category_id: number;
  category_name: string;
  total_amount: number;
  percentage: number;
}

const Analytics: React.FC<AnalyticsProps> = ({ onNavigate, onLogout, onToggleSidebar }) => {
  const [timeRange, setTimeRange] = useState<'7days' | '30days' | '90days'>('7days');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const days = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 90;

      const [summaryRes, categoryRes] = await Promise.all([
        api.get(`/analytics/summary?days=${days}`),
        api.get(`/analytics/by-category?days=${days}`)
      ]);

      setSummary(summaryRes.data);
      setCategoryData(categoryRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const topCategory = categoryData.length > 0 ? categoryData[0] : null;
  const totalSpend = summary?.total_expenses || 0;
  const dailyAvg = summary?.average_expense || 0;

  const handleViewReport = () => {
    setIsReportModalOpen(true);
    setIsGenerating(true);
    setTimeout(() => {
        setIsGenerating(false);
    }, 1500);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#1e2732]/90 backdrop-blur-md border-b border-[#f0f2f5] dark:border-slate-800 px-4 md:px-6 py-3 shadow-sm transition-all duration-300 mb-8 flex items-center justify-between">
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
            <h2 className="hidden lg:block text-[#111418] dark:text-white text-lg font-bold">Analytics</h2>
        </div>
          
          <div className="flex items-center gap-4">
            <button className="flex items-center justify-center size-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-95 text-[#60708a] dark:text-slate-300">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <div 
                className="bg-center bg-no-repeat bg-cover rounded-full size-10 border border-slate-200 dark:border-slate-700 hover:ring-2 hover:ring-primary/20 transition-all cursor-pointer" 
                style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDpvZ3YTmoo2YSv7hioDKqcXAHXcXsnAjn-sHJxcnz5EzHs2uo5zBLY0sZjua1zTEQDulAnnwWAzlvjqnKa2VqcWOPEv_Opmk4uqV4yGgGg92c51PCn2yo7r2W8XHT5estATcSLxNOmkosBa0M6fyXHaRRhCLWk10-BjlJIBAEjEFl-CApALknbaGRu_SFdB1kja0AHdTN7LlaB5SClLnWga480QvqHbQv_qN_uF4LnKk8_xEnl2UMSVLOYNcYZGbnHrheqnC6Y08U")'}}
                onClick={onLogout}
            ></div>
          </div>
      </header>

      <div className="flex flex-col gap-6 animate-fade-in-up max-w-[1400px] mx-auto px-4 md:px-6 pb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em] text-[#111418] dark:text-white">Analytics</h1>
          <p className="text-[#60708a] dark:text-slate-400 text-base font-normal">Track your spending patterns and financial health</p>
        </div>

        <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between bg-white dark:bg-[#1e2732] p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 transition-shadow hover:shadow-md">
          <div className="flex gap-2 overflow-x-auto pb-2 xl:pb-0 w-full xl:w-auto no-scrollbar">
            <button 
                onClick={() => setTimeRange('7days')}
                className={`relative overflow-hidden group flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg px-4 transition-all hover:shadow-lg active:scale-95 ${timeRange === '7days' ? 'bg-primary text-white shadow-primary/30' : 'bg-[#f0f2f5] dark:bg-slate-700 text-[#111418] dark:text-slate-200 hover:bg-slate-200'}`}
            >
              <span className="relative text-sm font-medium leading-normal">Last 7 days</span>
            </button>
            <button 
                onClick={() => setTimeRange('30days')}
                className={`flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg px-4 transition-all active:scale-95 ${timeRange === '30days' ? 'bg-primary text-white shadow-primary/30' : 'bg-[#f0f2f5] dark:bg-slate-700 text-[#111418] dark:text-slate-200 hover:bg-slate-200'}`}
            >
              <span className="text-sm font-medium leading-normal">Last 30 days</span>
            </button>
            <button 
                onClick={() => setTimeRange('90days')}
                className={`flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg px-4 transition-all active:scale-95 ${timeRange === '90days' ? 'bg-primary text-white shadow-primary/30' : 'bg-[#f0f2f5] dark:bg-slate-700 text-[#111418] dark:text-slate-200 hover:bg-slate-200'}`}
            >
              <span className="text-sm font-medium leading-normal">Last 90 days</span>
            </button>
          </div>
          
          <div className="flex items-center gap-2">
             <span className="text-sm text-gray-500">Comparing to previous period</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="size-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
          </div>
        ) : (
          <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2 animate-fade-in-up">
            <div className="bg-white dark:bg-[#1e2732] p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-2 group hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-in-up" style={{animationDelay: '100ms'}}>
            <div className="flex justify-between items-start">
                <p className="text-[#60708a] dark:text-slate-400 text-sm font-medium">Total Spend</p>
                <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-lg">payments</span>
                </div>
            </div>
            <div className="flex items-end gap-3">
                <p className="text-3xl font-bold text-[#111418] dark:text-white transition-all duration-500">{formatCurrency(totalSpend)}</p>
            </div>
            <p className="text-xs text-[#60708a] dark:text-slate-500 mt-1">for {timeRange === '7days' ? 'last 7 days' : timeRange === '30days' ? 'last 30 days' : 'last 90 days'}</p>
            </div>

            <div className="bg-white dark:bg-[#1e2732] p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-2 group hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-in-up" style={{animationDelay: '200ms'}}>
            <div className="flex justify-between items-start">
                <p className="text-[#60708a] dark:text-slate-400 text-sm font-medium">Daily Average</p>
                <div className="size-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-lg">functions</span>
                </div>
            </div>
            <div className="flex items-end gap-3">
                <p className="text-3xl font-bold text-[#111418] dark:text-white transition-all duration-500">{formatCurrency(dailyAvg)}</p>
            </div>
             <p className="text-xs text-[#60708a] dark:text-slate-500 mt-1">Consistency score: <span className="text-emerald-500 font-bold">Good</span></p>
            </div>

            <div className="bg-white dark:bg-[#1e2732] p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-2 group hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-in-up" style={{animationDelay: '300ms'}}>
            <div className="flex justify-between items-start">
                <p className="text-[#60708a] dark:text-slate-400 text-sm font-medium">Top Category</p>
                <div className="size-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-lg">pie_chart</span>
                </div>
            </div>
            <div className="flex items-end gap-3">
                <p className="text-xl font-bold text-[#111418] dark:text-white">{topCategory?.category_name || 'N/A'}</p>
                <span className="text-sm text-gray-500 mb-1">{topCategory ? `${(topCategory.percentage || 0).toFixed(0)}%` : '0%'}</span>
            </div>
             <div className="w-full bg-gray-100 dark:bg-gray-700 h-1.5 rounded-full mt-2">
                <div className="bg-orange-500 h-1.5 rounded-full" style={{width: `${topCategory?.percentage || 0}%`}}></div>
             </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
            <div className="lg:col-span-2 bg-white dark:bg-[#1e2732] p-6 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col animate-fade-in-up" style={{animationDelay: '400ms'}}>
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-[#111418] dark:text-white">Spending Trends</h3>
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-xs text-gray-500"><div className="w-2 h-2 rounded-full bg-primary"></div> This Period</span>
                        <span className="flex items-center gap-1 text-xs text-gray-500"><div className="w-2 h-2 rounded-full bg-gray-300"></div> Last Period</span>
                    </div>
                </div>
                <div className="relative h-[300px] w-full mt-auto group flex items-end justify-between gap-1 px-4">
                     {/* CSS-only Bar Chart Mockup */}
                    {[40, 65, 30, 80, 55, 90, 45, 60, 75, 50, 85, 60].map((h, i) => (
                        <div key={i} className="flex flex-col items-center gap-2 flex-1 group/bar h-full justify-end">
                            <div className="w-full max-w-[30px] bg-gray-100 dark:bg-gray-800 rounded-t-sm relative h-full flex items-end">
                                <div 
                                    className="w-full bg-primary opacity-80 group-hover/bar:opacity-100 transition-all duration-500 rounded-t-sm relative" 
                                    style={{height: `${h}%`}}
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                                        ₹{h * 10}
                                    </div>
                                </div>
                            </div>
                            <span className="text-[10px] text-gray-400">{i + 1}</span>
                        </div>
                    ))}
                </div>
            </div>
            
             <div className="bg-primary/5 dark:bg-[#17202b] p-6 rounded-xl border border-primary/10 dark:border-slate-800 flex flex-col h-full animate-slide-in-right" style={{animationDelay: '600ms'}}>
                <div className="flex items-center gap-2 mb-6">
                    <span className="material-symbols-outlined text-primary animate-pulse">auto_awesome</span>
                    <h3 className="text-lg font-bold text-[#111418] dark:text-white">Smart Insights</h3>
                </div>
                <div className="flex flex-col gap-4">
                    <div className="p-3 bg-white dark:bg-[#1e2732] rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
                        <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">Spending Spike detected</p>
                        <p className="text-xs text-gray-500 mt-1">Your 'Food' spending is 15% higher than usual this week.</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-[#1e2732] rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
                        <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">Subscription Review</p>
                        <p className="text-xs text-gray-500 mt-1">You have 3 recurring payments coming up in the next 3 days.</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-[#1e2732] rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
                        <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">Budget Goal</p>
                        <p className="text-xs text-gray-500 mt-1">You are on track to save ₹400 this month!</p>
                    </div>
                </div>
                <button
                    onClick={handleViewReport}
                    className="mt-auto w-full py-2.5 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-sm active:scale-95"
                >
                    View Full Report
                </button>
            </div>
        </div>
          </>
        )}
      </div>

      {/* Report Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1e2732] shadow-xl animate-scale-in">
             <div className="flex items-center justify-between border-b border-[#f0f2f5] dark:border-gray-700 p-6">
               <h3 className="text-xl font-bold text-[#111418] dark:text-white">
                  {isGenerating ? 'Generating Report...' : 'Financial Report'}
               </h3>
               <button onClick={() => setIsReportModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                 <span className="material-symbols-outlined">close</span>
               </button>
             </div>
             
             <div className="p-6">
                {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-8 gap-4">
                        <div className="size-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                        <p className="text-sm text-gray-500">Analyzing your spending data...</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg flex gap-3 items-start">
                            <span className="material-symbols-outlined text-green-600 mt-0.5">check_circle</span>
                            <div>
                                <h4 className="font-bold text-green-800 dark:text-green-300">Analysis Complete</h4>
                                <p className="text-sm text-green-700 dark:text-green-400 mt-1">Your report for October 2023 is ready to download. It contains detailed breakdowns of your top categories and spending trends.</p>
                            </div>
                        </div>
                        
                        <div className="space-y-3">
                            <h4 className="font-medium text-[#111418] dark:text-white">Report Highlights</h4>
                            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span>Total spending: {formatCurrency(totalSpend)}</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span>Top category: {topCategory?.category_name || 'N/A'} ({topCategory ? `${(topCategory.percentage || 0).toFixed(0)}%` : '0%'})</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span>Daily average: {formatCurrency(dailyAvg)}</li>
                            </ul>
                        </div>

                        <div className="flex gap-3 mt-2">
                            <button 
                                onClick={() => setIsReportModalOpen(false)}
                                className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                            >
                                Close
                            </button>
                            <button className="flex-1 py-2.5 bg-primary text-white rounded-lg text-sm font-bold shadow-md hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
                                <span className="material-symbols-outlined text-lg">download</span>
                                Download PDF
                            </button>
                        </div>
                    </div>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;