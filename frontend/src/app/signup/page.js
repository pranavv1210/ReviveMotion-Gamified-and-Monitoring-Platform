'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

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
              <img src="/logo.png" alt="ReviveMotion Logo" width={40} height={40} style={{borderRadius:'8px'}} />
              <h2 className="text-[#2563eb] text-lg font-bold leading-tight tracking-[-0.015em]">ReviveMotion</h2>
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
          <form className="mt-8 space-y-6" onSubmit={async e => {
            e.preventDefault();
            const form = e.target;
            const name = form.name.value;
            const email = form.email.value;
            const password = form.password.value;
            const role = form.role.value;
            try {
              const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role })
              });
              const data = await res.json();
              if (res.ok && data.success) {
                if (role === 'patient') window.location.href = '/patient-dashboard';
                else window.location.href = '/clinician-dashboard';
              } else {
                alert(data.error || 'Signup failed');
              }
            } catch (err) {
              alert('Signup failed');
            }
          }}>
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
              <div>
                <label htmlFor="role" className="sr-only">Role</label>
                <select
                  id="role"
                  name="role"
                  required
                  className="form-input appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  defaultValue="patient"
                >
                  <option value="patient">Patient</option>
                  <option value="therapist">Therapist</option>
                </select>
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
            {/* Divider and demo buttons removed */}
        </div>
      </div>
    </>
  );
}
