'use client';
import { useEffect, useState } from 'react';

export default function SignupPage() {
    const [stylesLoaded, setStylesLoaded] = useState(false);

    useEffect(() => {
        // Dynamically load Tailwind CSS if not already present
        if (!document.querySelector('script[src*="tailwindcss.com"]')) {
            const tailwindScript = document.createElement('script');
            tailwindScript.src = 'https://cdn.tailwindcss.com?plugins=forms,container-queries';
            tailwindScript.onload = () => setStylesLoaded(true);
            document.head.appendChild(tailwindScript);
        } else {
             setStylesLoaded(true);
        }
        
        // Load Google Fonts
        if (!document.querySelector('link[href*="fonts.googleapis.com"]')) {
            const fontLink = document.createElement('link');
            fontLink.rel = 'stylesheet';
            fontLink.href = 'https://fonts.googleapis.com/css2?display=swap&family=Inter%3Awght%40400%3B500%3B700%3B900&family=Noto+Sans%3Awght%40400%3B500%3B700%3B900';
            document.head.appendChild(fontLink);
        }
    }, []);

    if (!stylesLoaded) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#f8fafb]">
                <div style={{ borderTopColor: 'transparent' }} className="w-16 h-16 border-4 border-blue-600 border-solid rounded-full animate-spin"></div>
            </div>
        );
    }

  return (
    <>
      <style>{`
        body {
          font-family: 'Inter', 'Noto Sans', sans-serif;
          background-color: #f8fafb;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        .form-input {
            transition: ring 0.2s ease-in-out;
        }
        .btn-primary {
            transition: background-color 0.2s ease-in-out;
        }
        /* Added margin bottom for spacing between fields */
        .input-spacing > div {
            margin-bottom: 0.75rem; 
        }
        .input-spacing > div:last-child {
            margin-bottom: 0; 
        }
      `}</style>
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#f8fafb]">
          <header className="absolute top-0 left-0 flex w-full items-center justify-between whitespace-nowrap border-b border-solid border-b-[#e8edf3] px-10 py-3">
              <a href="/" className="flex items-center gap-4 text-[#0e141b]">
                <div className="w-6 h-6 text-blue-600">
                  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor"></path>
                  </svg>
                </div>
                <h2 className="text-[#0e141b] text-lg font-bold leading-tight tracking-[-0.015em]">ReviveMotion</h2>
              </a>
          </header>

        <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Create an account
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Or{' '}
              <a href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                sign in to your existing account
              </a>
            </p>
          </div>
          <form className="mt-8 space-y-6" action="#" method="POST">
            <div className="rounded-md input-spacing">
              <div>
                <label htmlFor="full-name" className="sr-only">Full Name</label>
                <input
                  id="full-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className="form-input appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Full Name"
                />
              </div>
              <div>
                <label htmlFor="email-address" className="sr-only">Email address</label>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="form-input appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Email address"
                />
              </div>
              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="form-input appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Password"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="btn-primary group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Create Account
              </button>
            </div>
          </form>
           <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink mx-4 text-gray-500">Or continue with</span>
              <div className="flex-grow border-t border-gray-300"></div>
          </div>
          <div className="space-y-3 pt-2">
              <a href="/patient-dashboard">
                <button
                  type="button"
                  className="btn-secondary group relative w-full flex justify-center py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Demo Patient Login
                </button>
              </a>
              <a href="/clinician-dashboard">
                <button
                  type="button"
                  className="btn-secondary group relative w-full flex justify-center py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Demo Clinician Login
                </button>
              </a>
            </div>
        </div>
      </div>
    </>
  );
}
