import React, { useState, useEffect } from 'react';
import api from '../api'; // Import the API helper

interface LoginProps {
  onLogin: () => void;
  onRegisterClick: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegisterClick }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false); // Default off

  // Auto-hide toast after 5 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;

      localStorage.setItem('token', access_token);

      // Fetch user profile to ensure everything is set
      try {
        await api.get('/auth/me');
        onLogin();
      } catch (err) {
        console.error("Failed to fetch profile", err);
        // Still proceed if we have token? Or fail? Let's proceed.
        onLogin();
      }

    } catch (err: any) {
      console.error("Login failed", err);
      setError(err.response?.data?.msg || "Failed to login. Please check your credentials.");
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    // Redirect to Google OAuth endpoint
    // In a real implementation, this would redirect to your backend's Google OAuth URL
    // Example: window.location.href = 'http://localhost:5000/auth/google';
    // For now, we'll show a message that this feature is coming soon
    setError("Google Sign-In is coming soon! Please use email/password for now.");
    setShowToast(true);
  };

  return (
    <div className="flex-grow flex flex-col justify-center relative">
      {/* Toast Notification (Error) */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 flex flex-col gap-4 pointer-events-none">
          <div className="pointer-events-auto flex items-center w-full max-w-xs p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-l-4 border-red-500 animate-slide-in-right transform transition-all duration-300 hover:scale-105 cursor-default shadow-black/5 dark:shadow-black/20">
            <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 text-red-500 bg-red-100 rounded-lg dark:bg-red-800 dark:text-red-200">
              <span className="material-symbols-outlined text-xl">error</span>
            </div>
            <div className="ml-3 text-sm font-normal text-gray-800 dark:text-gray-200">
              <span className="font-semibold block">Login Failed</span>
              {error}
            </div>
            <button
              onClick={() => setShowToast(false)}
              className="ml-auto -mx-1.5 -my-1.5 bg-white text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-100 inline-flex items-center justify-center h-8 w-8 dark:text-gray-500 dark:hover:text-white dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
              type="button"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}

      <div className="relative flex w-full flex-col overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="bg-white dark:bg-[#1a222d] shadow-xl rounded-xl border border-[#dbdfe6] dark:border-gray-700 overflow-hidden">
            <div className="p-8 sm:p-10">
              <div className="flex flex-col items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                  <div className="size-8 text-primary">
                    <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                      <path clipRule="evenodd" d="M39.475 21.6262C40.358 21.4363 40.6863 21.5589 40.7581 21.5934C40.7876 21.655 40.8547 21.857 40.8082 22.3336C40.7408 23.0255 40.4502 24.0046 39.8572 25.2301C38.6799 27.6631 36.5085 30.6631 33.5858 33.5858C30.6631 36.5085 27.6632 38.6799 25.2301 39.8572C24.0046 40.4502 23.0255 40.7407 22.3336 40.8082C21.8571 40.8547 21.6551 40.7875 21.5934 40.7581C21.5589 40.6863 21.4363 40.358 21.6262 39.475C21.8562 38.4054 22.4689 36.9657 23.5038 35.2817C24.7575 33.2417 26.5497 30.9744 28.7621 28.762C30.9744 26.5497 33.2417 24.7574 35.2817 23.5037C36.9657 22.4689 38.4054 21.8562 39.475 21.6262ZM4.41189 29.2403L18.7597 43.5881C19.8813 44.7097 21.4027 44.9179 22.7217 44.7893C24.0585 44.659 25.5148 44.1631 26.9723 43.4579C29.9052 42.0387 33.2618 39.5667 36.4142 36.4142C39.5667 33.2618 42.0387 29.9052 43.4579 26.9723C44.1631 25.5148 44.659 24.0585 44.7893 22.7217C44.9179 21.4027 44.7097 19.8813 43.5881 18.7597L29.2403 4.41187C27.8527 3.02428 25.8765 3.02573 24.2861 3.36776C22.6081 3.72863 20.7334 4.58419 18.8396 5.74801C16.4978 7.18716 13.9881 9.18353 11.5858 11.5858C9.18354 13.988 7.18717 16.4978 5.74802 18.8396C4.58421 20.7334 3.72865 22.6081 3.36778 24.2861C3.02574 25.8765 3.02429 27.8527 4.41189 29.2403Z" fill="currentColor" fillRule="evenodd"></path>
                    </svg>
                  </div>
                  <h2 className="text-[#111418] dark:text-white text-xl font-bold leading-tight tracking-[-0.015em]">ExpenseTracker</h2>
                </div>
                <div className="text-center">
                  <h1 className="text-2xl font-bold tracking-tight text-[#111418] dark:text-white">Welcome back</h1>
                  <p className="mt-2 text-sm text-[#60708a] dark:text-gray-400">Please enter your details to sign in.</p>
                </div>
              </div>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-sm font-medium leading-6 text-[#111418] dark:text-gray-200" htmlFor="email">Email address</label>
                  <div className="mt-2">
                    <input
                      autoComplete="email"
                      className="block w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-gray-800 py-3 px-4 text-[#111418] dark:text-white placeholder:text-[#60708a] focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm sm:leading-6 transition-all duration-300 ease-in-out focus:-translate-y-1 focus:shadow-lg focus:shadow-primary/20"
                      id="email"
                      name="email"
                      placeholder="name@company.com"
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium leading-6 text-[#111418] dark:text-gray-200" htmlFor="password">Password</label>
                  </div>
                  <div className="relative mt-2 rounded-lg shadow-sm">
                    <input
                      autoComplete="current-password"
                      className="block w-full rounded-lg border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-gray-800 py-3 px-4 pr-10 text-[#111418] dark:text-white placeholder:text-[#60708a] focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm sm:leading-6 transition-all duration-300 ease-in-out focus:-translate-y-1 focus:shadow-lg focus:shadow-primary/20"
                      id="password"
                      name="password"
                      placeholder="Enter your password"
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <div
                      className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer text-[#60708a] hover:text-[#111418] dark:hover:text-white transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <button
                    className="group relative flex w-full justify-center items-center rounded-lg bg-primary px-3 py-3 text-sm font-bold leading-6 text-white shadow-sm hover:bg-blue-600 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                    type="submit"
                    disabled={isLoading}
                  >
                    {isLoading && (
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                      </svg>
                    )}
                    {isLoading ? 'Signing In...' : 'Sign In'}
                  </button>
                </div>
              </form>
              <div className="relative mt-8">
                <div aria-hidden="true" className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#dbdfe6] dark:border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm font-medium leading-6">
                  <span className="bg-white dark:bg-[#1a222d] px-6 text-[#60708a] dark:text-gray-400">Or continue with</span>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4">
                <button
                  onClick={handleGoogleSignIn}
                  className="flex w-full items-center justify-center gap-3 rounded-lg bg-white dark:bg-gray-800 px-3 py-3 text-sm font-semibold text-[#111418] dark:text-white shadow-sm ring-1 ring-inset ring-[#dbdfe6] dark:ring-gray-600 hover:bg-[#f5f7f8] dark:hover:bg-gray-700 focus-visible:ring-transparent transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] hover:shadow-md"
                  type="button"
                >
                  <svg aria-hidden="true" className="h-5 w-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                    <path className="dark:fill-white fill-current" d="M12.0003 20.45c4.648 0 8.548-3.194 9.966-7.548H12.0003v-4.36h12.564c.15.753.238 1.543.238 2.36 0 7.373-5.074 12.548-12.802 12.548-7.18 0-13-5.82-13-13s5.82-13 13-13c3.51 0 6.678 1.288 9.155 3.605l-3.328 3.328c-1.428-1.37-3.415-2.21-5.827-2.21-4.787 0-8.813 3.425-10.264 7.97h.003L4.72 12.003h-.003c1.45 4.545 5.476 7.97 10.264 7.97l3.016-2.523z" fill="#111418"></path>
                  </svg>
                  <span className="text-sm font-semibold leading-6">Google</span>
                </button>
              </div>
              <p className="mt-8 text-center text-sm text-[#60708a] dark:text-gray-400">
                Don't have an account?
                <button className="font-bold leading-6 text-primary hover:text-blue-600 dark:hover:text-blue-400 ml-1 transition-colors hover:underline" onClick={onRegisterClick}>Register</button>
              </p>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-[#60708a] dark:text-gray-500">
            © 2024 ExpenseTracker Inc. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;