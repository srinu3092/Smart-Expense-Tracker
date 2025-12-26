import React, { useState, useRef } from 'react';

interface SettingsProps {
  onNavigate: (screen: 'dashboard' | 'expenses' | 'budgets' | 'analytics' | 'settings') => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

type Tab = 'personal' | 'security' | 'preferences' | 'notifications';

const Settings: React.FC<SettingsProps> = ({ onNavigate, onLogout, onToggleSidebar }) => {
  const [activeTab, setActiveTab] = useState<Tab>('personal');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Personal Info State
  const [profileImage, setProfileImage] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuABBRrJk6yhWd1K-INEXiJzCPdM8Xg4eZ28Q-hSUEKdnT0Mfw3POl_jImaC0CYHhwfVsclV3Iv81aBBP7N-RqygmBOCTttY-3kEsqI6Zh9WhACvoRm8q9duXIipBX-CvbT3iVmUabmBlYBooAdeUAk048S_C2CJPC35cq9iE8_LHptEJGznNTHD034_IqqFQitYItiC1TQmJsHrpqICoLNVz-e5dnKcIZeyJYHRJ3FpnRDVkfswvvKFaZV5EaVXCrKEnZzIlHCEkGE');
  const [personalInfo, setPersonalInfo] = useState({
    firstName: 'Alex',
    lastName: 'Doe',
    email: 'alex.doe@example.com',
    bio: 'Freelance graphic designer and avid traveler.'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Security State
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactor: false
  });

  // Preferences State
  const [preferences, setPreferences] = useState({
    language: 'English (US)',
    currency: 'INR (₹)',
    timezone: '(GMT+05:30) India Standard Time',
    darkMode: false
  });

  // Notifications State
  const [emailNotifs, setEmailNotifs] = useState({ summary: true, alerts: true, promo: false });
  const [pushNotifs, setPushNotifs] = useState({ transactions: true, security: true });

  const handleSave = () => {
    // In a real app, this would validate and send data to an API
    if (activeTab === 'security' && security.newPassword && security.newPassword !== security.confirmPassword) {
        setToastMessage('New passwords do not match.');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        return;
    }

    setToastMessage('Your changes have been saved successfully.');
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
        setToastMessage('Profile photo updated.');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoRemove = () => {
    if (window.confirm("Are you sure you want to remove your profile photo?")) {
        setProfileImage(''); // Empty string implies default placeholder
        setToastMessage('Profile photo removed.');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    }
  };

  const renderPersonal = () => (
    <div className="flex flex-col gap-6 animate-fade-in-up">
      {/* Public Profile Card */}
      <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
        <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
          <h3 className="text-lg font-bold text-[#111418] dark:text-white">Public Profile</h3>
          <p className="text-sm text-[#60708a] dark:text-gray-400 mt-1">This will be displayed on your profile.</p>
        </div>
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center mb-8">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div 
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-24 ring-4 ring-gray-50 dark:ring-gray-700 transition-all duration-300 group-hover:ring-primary/50 bg-gray-200 dark:bg-gray-800" 
                style={{backgroundImage: profileImage ? `url("${profileImage}")` : 'none'}}
              >
                  {!profileImage && (
                      <div className="flex items-center justify-center w-full h-full text-gray-400">
                          <span className="material-symbols-outlined text-4xl">person</span>
                      </div>
                  )}
              </div>
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105">
                <span className="material-symbols-outlined text-white">edit</span>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handlePhotoChange}
              />
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <h4 className="text-[#111418] dark:text-white font-bold text-lg">{personalInfo.firstName} {personalInfo.lastName}</h4>
                <p className="text-[#60708a] dark:text-gray-400 text-sm">{personalInfo.email}</p>
              </div>
              <div className="flex gap-3">
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 transform"
                >
                    Change Photo
                </button>
                <button 
                    onClick={handlePhotoRemove}
                    className="px-4 py-2 bg-white dark:bg-gray-700 border border-[#dbdfe6] dark:border-gray-600 text-[#111418] dark:text-gray-200 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200 hover:border-gray-400 active:scale-95 transform"
                >
                    Remove
                </button>
              </div>
            </div>
          </div>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[#111418] dark:text-gray-200">First Name</label>
              <input 
                className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white placeholder-[#9ca3af] hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out" 
                type="text" 
                value={personalInfo.firstName}
                onChange={(e) => setPersonalInfo({...personalInfo, firstName: e.target.value})}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Last Name</label>
              <input 
                className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white placeholder-[#9ca3af] hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out" 
                type="text" 
                value={personalInfo.lastName}
                onChange={(e) => setPersonalInfo({...personalInfo, lastName: e.target.value})}
              />
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Email Address</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 group-focus-within:text-primary transition-colors text-[20px]">mail</span>
                <input 
                    className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] pl-10 pr-3 py-2 text-sm text-[#111418] dark:text-white placeholder-[#9ca3af] hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out" 
                    type="email" 
                    value={personalInfo.email}
                    onChange={(e) => setPersonalInfo({...personalInfo, email: e.target.value})}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Bio</label>
              <textarea 
                className="w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white placeholder-[#9ca3af] hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out resize-none" 
                rows={3} 
                value={personalInfo.bio}
                onChange={(e) => setPersonalInfo({...personalInfo, bio: e.target.value})}
              ></textarea>
              <p className="text-xs text-[#60708a] dark:text-gray-500 text-right">{personalInfo.bio.length} / 200</p>
            </div>
          </form>
        </div>
      </div>
       {/* Delete Account */}
       <div className="border border-red-200 dark:border-red-900/50 rounded-xl overflow-hidden bg-red-50 dark:bg-red-900/10 transition-all duration-300 hover:border-red-300">
          <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-bold text-red-700 dark:text-red-400">Delete Account</h3>
              <p className="text-sm text-red-600/80 dark:text-red-300/70">Permanently remove your account and all of its data from our servers.</p>
            </div>
            <button 
                onClick={() => {
                    if(window.confirm("Are you sure? This action cannot be undone.")) {
                        setToastMessage("Account deletion scheduled.");
                        setShowToast(true);
                    }
                }}
                className="px-4 py-2 bg-white dark:bg-red-950 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg hover:bg-red-50 dark:hover:bg-red-900/50 transition-all duration-200 whitespace-nowrap active:scale-95 transform hover:shadow-sm"
            >
                Delete Account
            </button>
          </div>
        </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="flex flex-col gap-6 animate-fade-in-up">
        {/* Change Password */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
                <h3 className="text-lg font-bold text-[#111418] dark:text-white">Password & Security</h3>
                <p className="text-sm text-[#60708a] dark:text-gray-400 mt-1">Manage your password and security preferences.</p>
            </div>
            <div className="p-6">
                <form className="grid grid-cols-1 gap-4 max-w-2xl" onSubmit={(e) => e.preventDefault()}>
                     <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Current Password</label>
                        <input 
                            className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary" 
                            type="password" 
                            value={security.currentPassword}
                            onChange={(e) => setSecurity({...security, currentPassword: e.target.value})}
                        />
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#111418] dark:text-gray-200">New Password</label>
                        <input 
                            className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary" 
                            type="password"
                            value={security.newPassword}
                            onChange={(e) => setSecurity({...security, newPassword: e.target.value})}
                        />
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Confirm New Password</label>
                        <input 
                            className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white focus:border-primary focus:ring-1 focus:ring-primary" 
                            type="password"
                            value={security.confirmPassword}
                            onChange={(e) => setSecurity({...security, confirmPassword: e.target.value})}
                        />
                     </div>
                     <div className="mt-2">
                         <button type="button" onClick={handleSave} className="px-4 py-2 bg-white dark:bg-gray-700 border border-[#dbdfe6] dark:border-gray-600 text-[#111418] dark:text-white text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 active:scale-95 transition-all">Update Password</button>
                     </div>
                </form>
            </div>
        </div>

        {/* 2FA */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="p-6 flex items-center justify-between">
                <div>
                    <h4 className="text-[#111418] dark:text-white font-bold mb-1">Two-Factor Authentication</h4>
                    <p className="text-sm text-[#60708a] dark:text-gray-400">Add an extra layer of security to your account.</p>
                </div>
                 <label className="inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={security.twoFactor}
                        onChange={() => setSecurity({...security, twoFactor: !security.twoFactor})}
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                </label>
            </div>
        </div>

        {/* Login History */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
                <h3 className="text-lg font-bold text-[#111418] dark:text-white">Login History</h3>
            </div>
            <div className="p-0">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800/50">
                        <tr>
                            <th className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Device</th>
                            <th className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Location</th>
                            <th className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        <tr>
                            <td className="px-6 py-3 text-[#111418] dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-gray-400">laptop_mac</span> Mac OS - Chrome
                            </td>
                            <td className="px-6 py-3 text-[#60708a] dark:text-gray-400">New York, USA</td>
                            <td className="px-6 py-3 text-[#60708a] dark:text-gray-400">Oct 24, 2023 at 10:30 AM</td>
                        </tr>
                        <tr>
                            <td className="px-6 py-3 text-[#111418] dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-gray-400">smartphone</span> iPhone 13 - App
                            </td>
                            <td className="px-6 py-3 text-[#60708a] dark:text-gray-400">New York, USA</td>
                            <td className="px-6 py-3 text-[#60708a] dark:text-gray-400">Oct 23, 2023 at 4:15 PM</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );

  const renderPreferences = () => (
    <div className="flex flex-col gap-6 animate-fade-in-up">
        {/* Regional Settings */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm transition-all duration-300 hover:shadow-md">
            <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
            <h3 className="text-lg font-bold text-[#111418] dark:text-white">Regional Settings</h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Language</label>
                <div className="relative group">
                <select 
                    className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out appearance-none cursor-pointer"
                    value={preferences.language}
                    onChange={(e) => setPreferences({...preferences, language: e.target.value})}
                >
                    <option>English (US)</option>
                    <option>French (FR)</option>
                    <option>Spanish (ES)</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-3 text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300 pointer-events-none text-[20px] transition-colors">expand_more</span>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Currency</label>
                <div className="relative group">
                <select
                    className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out appearance-none cursor-pointer"
                    value={preferences.currency}
                    onChange={(e) => setPreferences({...preferences, currency: e.target.value})}
                >
                    <option>INR (₹)</option>
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-3 text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300 pointer-events-none text-[20px] transition-colors">expand_more</span>
                </div>
            </div>
             <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-medium text-[#111418] dark:text-gray-200">Timezone</label>
                <div className="relative group">
                <select
                    className="w-full h-11 rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-[#111722] px-3 py-2 text-sm text-[#111418] dark:text-white hover:border-gray-400 dark:hover:border-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all duration-200 ease-in-out appearance-none cursor-pointer"
                    value={preferences.timezone}
                    onChange={(e) => setPreferences({...preferences, timezone: e.target.value})}
                >
                    <option>(GMT+05:30) India Standard Time</option>
                    <option>(GMT-05:00) Eastern Time (US & Canada)</option>
                    <option>(GMT-08:00) Pacific Time (US & Canada)</option>
                    <option>(GMT+00:00) London</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-3 text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300 pointer-events-none text-[20px] transition-colors">expand_more</span>
                </div>
            </div>
            <div className="flex items-center justify-between md:col-span-2 py-2">
                <div className="flex flex-col">
                <span className="text-sm font-medium text-[#111418] dark:text-white">Dark Mode</span>
                <span className="text-sm text-[#60708a] dark:text-gray-400">Reduce eye strain at night</span>
                </div>
                <label className="inline-flex items-center cursor-pointer group">
                <input className="sr-only peer" type="checkbox" checked={preferences.darkMode} onChange={() => setPreferences({...preferences, darkMode: !preferences.darkMode})}/>
                <div className="relative w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary transition-colors duration-200"></div>
                </label>
            </div>
            </div>
        </div>
        
        {/* Data Management */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm transition-all duration-300 hover:shadow-md">
             <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
                <h3 className="text-lg font-bold text-[#111418] dark:text-white">Data Management</h3>
            </div>
            <div className="p-6">
                <p className="text-sm text-[#60708a] dark:text-gray-400 mb-4">Download a copy of your data including all transaction history and budget settings.</p>
                <button className="flex items-center gap-2 px-4 py-2 border border-[#dbdfe6] dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-[#111418] dark:text-white text-sm font-medium transition-colors active:scale-95">
                    <span className="material-symbols-outlined text-lg">download</span>
                    Export Data (CSV)
                </button>
            </div>
        </div>
    </div>
  );

  const renderNotifications = () => (
      <div className="flex flex-col gap-6 animate-fade-in-up">
        {/* Email Notifications */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
                <h3 className="text-lg font-bold text-[#111418] dark:text-white">Email Notifications</h3>
                <p className="text-sm text-[#60708a] dark:text-gray-400 mt-1">Choose what you want to receive via email.</p>
            </div>
            <div className="p-6 flex flex-col gap-4">
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[#111418] dark:text-white font-medium">Weekly Summary</p>
                        <p className="text-xs text-[#60708a] dark:text-gray-400">Get a summary of your spending every Monday.</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={emailNotifs.summary} onChange={() => setEmailNotifs({...emailNotifs, summary: !emailNotifs.summary})} />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                 </div>
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[#111418] dark:text-white font-medium">Budget Alerts</p>
                        <p className="text-xs text-[#60708a] dark:text-gray-400">Receive an email when you exceed a budget category.</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={emailNotifs.alerts} onChange={() => setEmailNotifs({...emailNotifs, alerts: !emailNotifs.alerts})} />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                 </div>
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[#111418] dark:text-white font-medium">Promotional Emails</p>
                        <p className="text-xs text-[#60708a] dark:text-gray-400">Updates about new features and offers.</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={emailNotifs.promo} onChange={() => setEmailNotifs({...emailNotifs, promo: !emailNotifs.promo})} />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                 </div>
            </div>
        </div>

        {/* Push Notifications */}
        <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e5e7eb] dark:border-gray-700 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-[#f0f2f5] dark:border-gray-700">
                <h3 className="text-lg font-bold text-[#111418] dark:text-white">Push Notifications</h3>
                <p className="text-sm text-[#60708a] dark:text-gray-400 mt-1">Manage mobile app notifications.</p>
            </div>
            <div className="p-6 flex flex-col gap-4">
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[#111418] dark:text-white font-medium">Transaction Updates</p>
                        <p className="text-xs text-[#60708a] dark:text-gray-400">Notify when a new transaction is recorded.</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={pushNotifs.transactions} onChange={() => setPushNotifs({...pushNotifs, transactions: !pushNotifs.transactions})} />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                 </div>
                  <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[#111418] dark:text-white font-medium">Security Alerts</p>
                        <p className="text-xs text-[#60708a] dark:text-gray-400">Get notified about new logins and security changes.</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={pushNotifs.security} onChange={() => setPushNotifs({...pushNotifs, security: !pushNotifs.security})} />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                 </div>
            </div>
        </div>
      </div>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark relative">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-[#1a2230] border-b border-[#f0f2f5] dark:border-gray-700 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#111418] dark:text-white cursor-pointer active:scale-95 transition-transform" onClick={onToggleSidebar}>menu</span>
            <span className="font-bold text-lg dark:text-white">ExpenseTracker</span>
          </div>
          <div 
            className="size-8 bg-center bg-cover rounded-full" 
            style={{backgroundImage: profileImage ? `url("${profileImage}")` : 'none'}}
          >
              {!profileImage && (
                  <div className="flex items-center justify-center w-full h-full bg-gray-200 rounded-full dark:bg-gray-800">
                     <span className="material-symbols-outlined text-gray-400 text-sm">person</span>
                  </div>
              )}
          </div>
        </header>

          <div className="max-w-[1200px] mx-auto p-4 md:p-8 lg:p-12 pb-24">
            <div className="flex justify-between items-center mb-6">
              <nav aria-label="Breadcrumb" className="flex">
                <ol className="inline-flex items-center space-x-1 md:space-x-3">
                  <li className="inline-flex items-center">
                    <button className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary dark:text-gray-400 transition-colors">
                        Settings
                    </button>
                  </li>
                  <li>
                    <div className="flex items-center">
                      <span className="material-symbols-outlined text-gray-400 text-sm mx-1">chevron_right</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">{activeTab}</span>
                    </div>
                  </li>
                </ol>
              </nav>
              <button 
                onClick={handleSave}
                className="md:hidden text-primary font-medium text-sm active:scale-95 transition-transform"
              >
                Save
              </button>
            </div>
            <div className="mb-8">
              <h1 className="text-[#111418] dark:text-white tracking-tight text-[32px] font-bold leading-tight">Account Settings</h1>
              <p className="text-[#60708a] dark:text-gray-400 text-base font-normal leading-normal mt-2">Manage your profile details and application preferences.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-3 lg:col-span-3">
                <nav className="flex flex-col gap-1 sticky top-24">
                  <button 
                    onClick={() => setActiveTab('personal')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'personal' ? 'bg-white dark:bg-[#1a2230] shadow-sm border border-[#e5e7eb] dark:border-gray-700 border-l-4 border-l-primary text-[#111418] dark:text-white font-medium' : 'text-[#60708a] dark:text-gray-400 hover:bg-white/50 dark:hover:bg-[#1a2230]/50 hover:translate-x-1'}`}
                  >
                    <span className="material-symbols-outlined">person</span>
                    <span className="text-sm">Personal Info</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('security')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'security' ? 'bg-white dark:bg-[#1a2230] shadow-sm border border-[#e5e7eb] dark:border-gray-700 border-l-4 border-l-primary text-[#111418] dark:text-white font-medium' : 'text-[#60708a] dark:text-gray-400 hover:bg-white/50 dark:hover:bg-[#1a2230]/50 hover:translate-x-1'}`}
                  >
                    <span className="material-symbols-outlined">lock</span>
                    <span className="text-sm">Security</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('preferences')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'preferences' ? 'bg-white dark:bg-[#1a2230] shadow-sm border border-[#e5e7eb] dark:border-gray-700 border-l-4 border-l-primary text-[#111418] dark:text-white font-medium' : 'text-[#60708a] dark:text-gray-400 hover:bg-white/50 dark:hover:bg-[#1a2230]/50 hover:translate-x-1'}`}
                  >
                    <span className="material-symbols-outlined">tune</span>
                    <span className="text-sm">Preferences</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('notifications')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'notifications' ? 'bg-white dark:bg-[#1a2230] shadow-sm border border-[#e5e7eb] dark:border-gray-700 border-l-4 border-l-primary text-[#111418] dark:text-white font-medium' : 'text-[#60708a] dark:text-gray-400 hover:bg-white/50 dark:hover:bg-[#1a2230]/50 hover:translate-x-1'}`}
                  >
                    <span className="material-symbols-outlined">notifications</span>
                    <span className="text-sm">Notifications</span>
                  </button>
                </nav>
              </div>
              <div className="md:col-span-9 lg:col-span-9">
                {activeTab === 'personal' && renderPersonal()}
                {activeTab === 'security' && renderSecurity()}
                {activeTab === 'preferences' && renderPreferences()}
                {activeTab === 'notifications' && renderNotifications()}

                {/* Save Button for desktop - visible on all tabs */}
                <div className="hidden md:flex justify-end gap-3 mt-6">
                    <button className="px-6 py-2.5 rounded-lg border border-transparent text-sm font-medium text-[#60708a] dark:text-gray-300 hover:bg-[#f0f2f5] dark:hover:bg-gray-700 transition-all duration-200 active:scale-95 transform">Cancel</button>
                    <button 
                        onClick={handleSave}
                        className="px-6 py-2.5 rounded-lg bg-primary hover:bg-blue-600 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 transform active:scale-95 hover:-translate-y-0.5"
                    >
                        Save Changes
                    </button>
                </div>
              </div>
            </div>
          </div>
          {showToast && (
            <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-white dark:bg-[#1a2230] border border-green-200 dark:border-green-900 rounded-lg shadow-lg shadow-green-900/5 animate-toast">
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

export default Settings;