'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [stylesLoaded, setStylesLoaded] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [streakInfo, setStreakInfo] = useState({ streak: 0, lastLogin: null });
  const [modalLoading, setModalLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Dynamically load Tailwind CSS if not already present
    if (document.querySelector('script[src*="tailwindcss.com"]')) {
      setStylesLoaded(true);
    } else {
      const tailwindScript = document.createElement('script');
      tailwindScript.src = 'https://cdn.tailwindcss.com?plugins=forms,container-queries';
      tailwindScript.onload = () => setStylesLoaded(true);
      document.head.appendChild(tailwindScript);
    }
  }, []);

  // Helper to check if streak modal should show
  function checkStreakModal(userId) {
    if (!userId) return;
    const lastShown = localStorage.getItem('lastStreakModal');
    fetch(`/api/user/${userId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) {
          setStreakInfo({ streak: data.user.login_streak || 0, lastLogin: data.user.last_login || null });
          if (data.user.last_login) {
            const lastLogin = new Date(data.user.last_login);
            const now = new Date();
            const diff = now - lastLogin;
            if (diff >= 24 * 60 * 60 * 1000) {
              // Only show if not shown in last 24h
              if (!lastShown || now - new Date(lastShown) >= 24 * 60 * 60 * 1000) {
                setShowStreakModal(true);
                localStorage.setItem('lastStreakModal', now.toISOString());
              }
            }
          }
        }
      });
  }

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
        .form-input { transition: ring 0.2s ease-in-out; }
        .btn-primary, .btn-secondary { transition: background-color 0.2s ease-in-out; }
        /* Custom spacing class */
        .input-spacing > div:not(:last-child) {
            margin-bottom: 0.5rem; /* Space between Email and Password fields */
        }
      `}</style>
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#f8fafb]">
          <header className="absolute top-0 left-0 flex w-full items-center justify-between whitespace-nowrap border-b border-solid border-b-[#e8edf3] px-6 py-3">
            <a href="/" className="flex items-center gap-4 text-[#0e141b]">
              <img src="/logo.png" alt="ReviveMotion Logo" width={40} height={40} style={{borderRadius:'8px'}} />
              <h2 className="text-[#2563eb] text-lg font-bold leading-tight tracking-[-0.015em]">ReviveMotion</h2>
            </a>
          </header>

        <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg">
            <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Or{' '}
              <a href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
                create a new account
              </a>
            </p>
          </div>
        <form className="mt-8 space-y-6" onSubmit={async e => {
  e.preventDefault();
  setLoginError("");
  const form = e.target;
  const email = form.email.value;
  const password = form.password.value;
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      localStorage.setItem('user_id', data.user_id);
      if (data.role === 'patient') {
        router.push('/patient-dashboard');
      } else if (data.role === 'therapist') {
        router.push('/clinician-dashboard');
      } else {
        router.push('/');
      }
    } else {
      setLoginError(data.error || 'Login failed');
    }
  } catch (err) {
    setLoginError('Login failed. Please try again.');
  }
}}>
        
            <div className="rounded-md shadow-sm input-spacing">
              <div className="mb-2">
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
                  autoComplete="current-password"
                  required
                  className="form-input appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Password"
                />
              </div>
            </div>
            {loginError && (
              <div className="text-red-600 text-center font-semibold mb-2">{loginError}</div>
            )}
            <div className="pt-2">
              <button
                type="submit"
                className="btn-primary group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Sign in
              </button>
            </div>
          </form>
          {/* Divider and demo buttons removed */}
        </div>
      </div>

      {/* Streak Modal */}
      {showStreakModal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{background:'#fff',borderRadius:'1rem',padding:'2.5rem 2rem',boxShadow:'0 2px 16px #2563eb22',textAlign:'center',maxWidth:'350px'}}>
            <h2 style={{fontWeight:900,fontSize:'2rem',color:'#2563eb',marginBottom:'1rem'}}>Streak Bonus</h2>
            {modalLoading ? (
              <div>Loading...</div>
            ) : (
              <>
                <div style={{fontSize:'2.2rem',fontWeight:700,color:'#16a34a',marginBottom:'0.5rem'}}>{streakInfo.streak} days 🔥</div>
                <div style={{fontSize:'1rem',color:'#2563eb',marginBottom:'1.5rem'}}>Keep logging in daily to maintain your streak!</div>
                <button onClick={()=>{setShowStreakModal(false);router.push('/patient-dashboard');}} style={{background:'#2563eb',color:'#fff',fontWeight:700,fontSize:'1.1rem',padding:'0.85rem 0',border:'none',borderRadius:'0.5rem',width:'100%',cursor:'pointer'}}>Proceed to Dashboard</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
