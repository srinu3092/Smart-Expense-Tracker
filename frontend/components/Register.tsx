import React, { useState, useEffect } from 'react';
import api from '../api';

interface RegisterProps {
  onRegister: () => void;
  onLoginClick: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegister, onLoginClick }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);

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

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setShowToast(true);
      setIsLoading(false);
      return;
    }

    try {
      await api.post('/auth/register', { email, password });

      // After successful registration, automatically log in
      const loginResponse = await api.post('/auth/login', { email, password });
      const { access_token } = loginResponse.data;

      localStorage.setItem('token', access_token);
      onRegister();
    } catch (err: any) {
      console.error("Registration failed", err);
      setError(err.response?.data?.msg || "Failed to register. Please try again.");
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
    <div className="flex min-h-screen flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Toast Notification (Error) */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 flex flex-col gap-4 pointer-events-none">
          <div className="pointer-events-auto flex items-center w-full max-w-xs p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-l-4 border-red-500 animate-slide-in-right transform transition-all duration-300 hover:scale-105 cursor-default shadow-black/5 dark:shadow-black/20">
            <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 text-red-500 bg-red-100 rounded-lg dark:bg-red-800 dark:text-red-200">
              <span className="material-symbols-outlined text-xl">error</span>
            </div>
            <div className="ml-3 text-sm font-normal text-gray-800 dark:text-gray-200">
              <span className="font-semibold block">Registration Failed</span>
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

      <div className="sm:mx-auto sm:w-full sm:max-w-md animate-fade-in-up">
        <div className="flex justify-center">
          <div className="flex items-center gap-2 text-primary transition-transform duration-300 hover:scale-105">
            <span className="material-symbols-outlined !text-4xl">account_balance_wallet</span>
            <span className="text-2xl font-black tracking-tight text-[#111418] dark:text-white">ExpenseTracker</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-black tracking-tight text-[#111418] dark:text-white">
          Create your account
        </h2>
        <p className="mt-2 text-center text-sm text-[#60708a] dark:text-gray-400">
          Track your expenses effortlessly.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-[480px] animate-fade-in-up [animation-delay:150ms] opacity-0">
        <div className="bg-white dark:bg-[#1a2636] px-4 py-8 shadow-sm sm:rounded-xl sm:px-10 border border-[#dbdfe6] dark:border-gray-700 transition-all hover:shadow-md duration-300">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="group">
              <label className="block text-sm font-medium leading-6 text-[#111418] dark:text-gray-200 transition-colors group-focus-within:text-primary" htmlFor="name">
                Full Name
              </label>
              <div className="mt-2">
                <input
                  autoComplete="name"
                  className="block w-full rounded-lg border-0 py-3 text-[#111418] shadow-sm ring-1 ring-inset ring-[#dbdfe6] placeholder:text-[#60708a] focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 dark:bg-[#1a2636] dark:text-white dark:ring-gray-600 dark:placeholder:text-gray-500 transition-all duration-200 ease-in-out hover:ring-gray-400 dark:hover:ring-gray-500 focus:scale-[1.01] focus:shadow-md"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-medium leading-6 text-[#111418] dark:text-gray-200 transition-colors group-focus-within:text-primary" htmlFor="email">
                Email Address
              </label>
              <div className="mt-2">
                <input
                  autoComplete="email"
                  className="peer block w-full rounded-lg border-0 py-3 text-[#111418] shadow-sm ring-1 ring-inset ring-[#dbdfe6] placeholder:text-[#60708a] focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 dark:bg-[#1a2636] dark:text-white dark:ring-gray-600 dark:placeholder:text-gray-500 transition-all duration-200 ease-in-out hover:ring-gray-400 dark:hover:ring-gray-500 focus:scale-[1.01] focus:shadow-md"
                  id="email"
                  name="email"
                  placeholder="name@example.com"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <p className="mt-1 hidden text-xs text-red-500 peer-invalid:block peer-focus:hidden animate-fade-in">
                  Please enter a valid email address.
                </p>
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-medium leading-6 text-[#111418] dark:text-gray-200 transition-colors group-focus-within:text-primary" htmlFor="password">
                Password
              </label>
              <div className="relative mt-2 rounded-lg shadow-sm">
                <input
                  autoComplete="new-password"
                  className="block w-full rounded-lg border-0 py-3 pr-10 text-[#111418] shadow-sm ring-1 ring-inset ring-[#dbdfe6] placeholder:text-[#60708a] focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 dark:bg-[#1a2636] dark:text-white dark:ring-gray-600 dark:placeholder:text-gray-500 transition-all duration-200 ease-in-out hover:ring-gray-400 dark:hover:ring-gray-500 focus:scale-[1.01] focus:shadow-md"
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <span 
                    className="material-symbols-outlined text-[#60708a] dark:text-gray-400 text-xl cursor-pointer hover:text-primary transition-all duration-200 hover:scale-110 active:scale-95"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <p className="text-xs font-medium text-[#111418] dark:text-gray-300 transition-colors">Password Strength</p>
                <span className="text-xs font-medium text-[#60708a] dark:text-gray-400 transition-all duration-300">Weak</span>
              </div>
              <div className="h-1.5 w-full bg-[#dbdfe6] dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 w-[20%] rounded-full transition-all duration-500 ease-out animate-width-grow shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-medium leading-6 text-[#111418] dark:text-gray-200 transition-colors group-focus-within:text-primary" htmlFor="confirm-password">
                Confirm Password
              </label>
              <div className="mt-2">
                <input
                  className="block w-full rounded-lg border-0 py-3 text-[#111418] shadow-sm ring-1 ring-inset ring-[#dbdfe6] placeholder:text-[#60708a] focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 dark:bg-[#1a2636] dark:text-white dark:ring-gray-600 dark:placeholder:text-gray-500 transition-all duration-200 ease-in-out hover:ring-gray-400 dark:hover:ring-gray-500 focus:scale-[1.01] focus:shadow-md"
                  id="confirm-password"
                  name="confirm-password"
                  placeholder="Confirm your password"
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex h-6 items-center">
                <input 
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary dark:border-gray-600 dark:bg-[#1a2636] transition-all duration-200 hover:scale-110 cursor-pointer" 
                  id="terms" 
                  name="terms" 
                  type="checkbox"
                />
              </div>
              <div className="ml-3 text-sm leading-6">
                <label className="font-medium text-[#60708a] dark:text-gray-400 cursor-pointer" htmlFor="terms">
                  I agree to the <a className="font-semibold text-primary hover:text-primary/80 transition-colors underline decoration-transparent hover:decoration-primary" href="#">Terms</a> and <a className="font-semibold text-primary hover:text-primary/80 transition-colors underline decoration-transparent hover:decoration-primary" href="#">Privacy Policy</a>
                </label>
              </div>
            </div>

            <div>
              <button
                className="flex w-full justify-center items-center rounded-lg bg-primary px-3 py-3 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-blue-600 hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-300 active:scale-[0.98] active:translate-y-0"
                type="submit"
                disabled={isLoading}
              >
                {isLoading && (
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                  </svg>
                )}
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          </form>

          <div className="relative mt-8">
            <div aria-hidden="true" className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#dbdfe6] dark:border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm font-medium leading-6">
              <span className="bg-white dark:bg-[#1a2636] px-6 text-[#60708a] dark:text-gray-400">Or continue with</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4">
            <button
              onClick={handleGoogleSignIn}
              className="group flex w-full items-center justify-center gap-3 rounded-lg bg-white dark:bg-[#253242] px-3 py-3 text-sm font-semibold text-[#111418] dark:text-white shadow-sm ring-1 ring-inset ring-[#dbdfe6] dark:ring-gray-600 hover:bg-gray-50 dark:hover:bg-[#2d3b4e] focus-visible:ring-transparent transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98]"
              type="button"
            >
              <svg aria-hidden="true" className="h-5 w-5 transition-transform group-hover:scale-110 duration-200" viewBox="0 0 24 24">
                <path d="M12.0003 20.45C16.667 20.45 20.5836 17.275 22.0086 13.075H12.0003V10.925H23.592C23.7503 11.6083 23.8336 12.3333 23.8336 13.075C23.8336 19.6083 18.5336 24.9083 12.0003 24.9083C5.46699 24.9083 0.166992 19.6083 0.166992 13.075C0.166992 6.54165 5.46699 1.24165 12.0003 1.24165C14.8836 1.24165 17.5003 2.19165 19.5586 3.77498L17.767 6.13331C16.317 5.09998 14.3336 4.34165 12.0003 4.34165C7.57533 4.34165 3.86699 7.64165 3.25033 11.9166L5.80866 13.9083C6.73366 10.7416 9.61699 8.40831 12.0003 8.40831V20.45Z" fill="#EA4335"></path>
                <path d="M3.25016 11.9167C3.07516 11.1667 2.97516 10.3834 2.97516 9.58335C2.97516 8.78335 3.07516 8.00002 3.25016 7.25002L5.80849 9.24169C5.65849 9.87502 5.56682 10.5334 5.56682 11.2084C5.56682 11.8834 5.65849 12.5417 5.80849 13.175L3.25016 15.1667V11.9167Z" fill="#FBBC05"></path>
                <path d="M12.0002 24.9083C9.61683 24.9083 7.42516 24.0833 5.70016 22.7083L8.25849 20.7166C9.28349 21.4666 10.5668 21.9083 12.0002 21.9083C15.0085 21.9083 17.6585 20.1916 18.9668 17.6083L21.5752 19.625C19.6418 22.7416 16.0835 24.9083 12.0002 24.9083Z" fill="#34A853"></path>
                <path d="M22.0085 13.075H23.8335C23.8335 12.3333 23.7502 11.6083 23.5918 10.925L21.5752 19.625L18.9668 17.6083C19.9835 15.65 21.6585 14.1166 22.0085 13.075Z" fill="#4285F4"></path>
              </svg>
              <span className="text-sm font-semibold leading-6">Google</span>
            </button>
          </div>

          <p className="mt-10 text-center text-sm text-[#60708a] dark:text-gray-400 animate-fade-in-up [animation-delay:300ms] opacity-0">
            Already have an account?
            <button 
                className="font-semibold leading-6 text-primary hover:text-blue-500 hover:underline transition-all duration-200 ml-1" 
                onClick={onLoginClick}
            >
                Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;