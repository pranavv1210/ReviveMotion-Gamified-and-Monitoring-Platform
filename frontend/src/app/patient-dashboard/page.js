'use client';
import { useEffect, useState, useRef } from 'react';
import NotificationsIcon from '@mui/icons-material/Notifications';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import { createClient } from '@supabase/supabase-js';

export default function PatientDashboard() {
    // Patient info state
    const [patientName, setPatientName] = useState('');
    const [patientId, setPatientId] = useState('');
    const [stylesLoaded, setStylesLoaded] = useState(false);
    const [simonSaysScore, setSimonSaysScore] = useState(null);
    const [stroopTestScore, setStroopTestScore] = useState(null);
    const [exerciseData, setExerciseData] = useState(null);
    const [scoreModalOpen, setScoreModalOpen] = useState(false);
    const [finalComplianceScore, setFinalComplianceScore] = useState(null);
    const [scoreLoading, setScoreLoading] = useState(false);
    const [scoreError, setScoreError] = useState("");
    // Notification state
    const [notifications, setNotifications] = useState([]);
    const [notifAnchorEl, setNotifAnchorEl] = useState(null);
    // Profile menu state
    const [profileAnchorEl, setProfileAnchorEl] = useState(null);
    // Add state for streak and badges
    const [loginStreak, setLoginStreak] = useState(0);
    const [badges, setBadges] = useState([]);
    const [lastLogin, setLastLogin] = useState(null);
    const [streakLoading, setStreakLoading] = useState(true);
    // Settings modal state
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [settingsName, setSettingsName] = useState('');
    const [settingsPassword, setSettingsPassword] = useState('');
    // Supabase client
    const supabaseRef = useRef(null);
    // Setup Supabase realtime for notifications
    useEffect(() => {
    // On mount, get patient id from localStorage and fetch name from backend
    if (typeof window !== 'undefined') {
        const storedId = localStorage.getItem('user_id');
        if (storedId) {
            setPatientId(storedId);
            fetch(`/api/user/${storedId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.user) {
                        setLoginStreak(data.user.login_streak || 0);
                        setBadges(data.user.badges || []);
                        setLastLogin(data.user.last_login || null);
                        if (data.user.name) {
                            setPatientName(data.user.name);
                            setSettingsName(data.user.name);
                        } else if (data.user.email) {
                            setPatientName(data.user.email.split('@')[0]);
                            setSettingsName(data.user.email.split('@')[0]);
                        } else {
                            setPatientName('Patient');
                            setSettingsName('Patient');
                        }
                    } else {
                        setPatientName('Patient');
                        setSettingsName('Patient');
                    }
                })
                .catch(() => setPatientName('Patient'))
                .finally(() => setStreakLoading(false));
        }
    }
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
        if (supabaseRef.current) return;
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        );
        supabaseRef.current = supabase;
        // Subscribe to alerts for this patient
        const channel = supabase
            .channel('sessions-channel')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'sessions', filter: 'alert=eq.true' },
                payload => {
                    if (payload.new.patient_id === patientId) {
                        setNotifications(prev => [
                            { score: payload.new.compliance_score, ts: new Date().toLocaleString() },
                            ...prev
                        ]);
                    }
                }
            )
            .subscribe();
        return () => { channel.unsubscribe(); };
    }, []);

    // 1. Load Styles/Assets and Set Loading State
    useEffect(() => {
        // Load Google Fonts
        if (!document.querySelector('link[href*="fonts.googleapis.com"]')) {
            const fontLink = document.createElement('link');
            fontLink.rel = 'stylesheet';
            fontLink.href = 'https://fonts.googleapis.com/css2?display=swap&family=Inter%3Awght%40400%3B500%3B700%3B900&family=Noto+Sans%3Awght%40400%3B500%3B700%3B900';
            document.head.appendChild(fontLink);
        }

        // We assume styles are ready quickly since they are in the component, but we keep this to signal readiness
        const timer = setTimeout(() => {
            setStylesLoaded(true);
        }, 100); 

        return () => clearTimeout(timer);
    }, []);

    // 2. Load LocalStorage Data
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedExerciseData = localStorage.getItem('exerciseData');
            if (storedExerciseData) setExerciseData(JSON.parse(storedExerciseData));

            // Use parseFloat to ensure stored scores (which are strings) are treated as numbers
            const storedSimonScore = localStorage.getItem('simonSaysScore');
            if (storedSimonScore !== null) setSimonSaysScore(parseFloat(JSON.parse(storedSimonScore)));

            const storedStroopScore = localStorage.getItem('stroopTestScore');
            if (storedStroopScore !== null) setStroopTestScore(parseFloat(JSON.parse(storedStroopScore)));
        }
    }, []);
    
    // Check if the score is a valid number (0 or greater)
    const isSimonComplete = simonSaysScore !== null && simonSaysScore >= 0;
    const isStroopComplete = stroopTestScore !== null && stroopTestScore >= 0;

    const allGamesComplete = isSimonComplete && isStroopComplete;
    const canViewScore = exerciseData !== null && allGamesComplete;

    const handleViewScore = () => {
        if (!canViewScore) return;
        if (!patientId) {
            setScoreError("User not logged in. Please log in again.");
            setScoreModalOpen(true);
            return;
        }
        setScoreLoading(true);
        setScoreError("");
        const REP_TARGET = 3;
        // Prepare backend payload
        const totalReps = Object.values(exerciseData.reps).reduce((acc, side) => acc + side.left + side.right, 0);
        const form_accuracy = exerciseData.avgAccuracy;
        const game_accuracy = (simonSaysScore + stroopTestScore) / 2;
        const login_bonus = 100;
        // Backend expects: patient_id, reps, form_accuracy, game_accuracy, login_bonus
        const payload = {
            patient_id: patientId,
            reps: totalReps,
            form_accuracy: parseFloat(form_accuracy.toFixed(2)),
            game_accuracy: parseFloat(game_accuracy.toFixed(2)),
            login_bonus: login_bonus
        };
        fetch('/api/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(async (res) => {
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to fetch score');
            }
            return res.json();
        })
        .then((data) => {
            setFinalComplianceScore(data.compliance_score);
            setScoreModalOpen(true);
        })
        .catch((err) => {
            setScoreError(err.message);
            setScoreModalOpen(true);
        })
        .finally(() => {
            setScoreLoading(false);
        });
    };

    const resetSession = () => {
        localStorage.removeItem('exerciseData');
        localStorage.removeItem('simonSaysScore');
        localStorage.removeItem('stroopTestScore');
        setExerciseData(null);
        setSimonSaysScore(null);
        setStroopTestScore(null);
    };
    
    // Calculate quick compliance summary
    const complianceSummary = finalComplianceScore !== null
  ? `Your last compliance score: ${Number(finalComplianceScore).toFixed(2)}%`
  : 'Complete a session to see your compliance score!';

    // Helper to calculate streak timer
    function getStreakTimer() {
      if (!lastLogin) return null;
      const last = new Date(lastLogin);
      const now = new Date();
      const diff = 24 * 60 * 60 * 1000 - (now - last);
      if (diff <= 0) return 'Ready for next streak!';
      const hours = Math.floor(diff / (60 * 60 * 1000));
      const mins = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
      return `${hours}h ${mins}m until next streak`;
    }

    // Show spinner if styles haven't fully loaded (to prevent FOUC)
    if (!stylesLoaded) {
      return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f8fafb' }}>
              <div style={{ borderTopColor: 'transparent' }} className="w-16 h-16 border-4 border-blue-600 border-solid rounded-full animate-spin"></div>
          </div>
      );
    }

    return (
        <>
            <style>{`
                body { font-family: 'Inter', 'Noto Sans', sans-serif; background-color: #f8fafb; margin: 0; }
                .font-bold { font-weight: 700; }
                .text-center { text-align: center; }
                .text-green { color: #22c55e; }
                .text-red { color: #ef4444; }
                .mt-4 { margin-top: 1rem; }
                .mt-6 { margin-top: 1.5rem; }
                .mx-auto { margin-left: auto; margin-right: auto; }
                .max-w-2xl { max-width: 42rem; }
                .full-width { width: 100%; }
                .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e8edf3; padding: 0.75rem 2.5rem; background-color: white; }
                .header-logo { display: flex; align-items: center; gap: 1rem; }
                .header-logo-icon { width: 2rem; height: 2rem; color: #2563eb; }
                .header-logo-text { font-size: 1.25rem; font-weight: 700; }
                .main-container { flex-grow: 1; padding: 1.5rem; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 80vh; }
                .welcome-header { text-align: center; margin-bottom: 1.25rem; }
                .card { background-color: white; padding: 2rem; border-radius: 0.75rem; box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1); }
                .card-title { font-size: 1.25rem; font-weight: 700; margin-bottom: 0.75rem; }
                .view-title { font-size: 1.875rem; font-weight: 700; margin-bottom: 1rem; }
                .view-description { color: #4b5563; margin-bottom: 1.5rem; }
                .button { width: 100%; border: none; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; text-decoration: none; display: inline-block; transition: box-shadow 0.2s; }
                .button-primary { background-color: #2563eb; color: white; box-shadow: 0 2px 8px #2563eb22; }
                .button-primary:hover { background-color: #174ea6; }
                .button-purple { background-color: #7c3aed; color: white; box-shadow: 0 2px 8px #7c3aed22; }
                .button-purple:hover { background-color: #5b21b6; }
                .button-green { background-color: #16a34a; color: white; }
                .button:disabled { background-color: #d1d5db; cursor: not-allowed; }
                .selection-buttons { display: flex; flex-direction: column; gap: 1rem; margin-top: 1.5rem; }
                @media (min-width: 768px) { .selection-buttons { flex-direction: row; } }
                .status-list { list-style-type: none; padding: 0; text-align: left; color: #4b5563; }
                .status-list li { margin-bottom: 0.25rem; }
                .modal-backdrop { position: fixed; inset: 0; background-color: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
                .modal-content { background-color: white; padding: 2rem; border-radius: 0.75rem; text-align: center; }
                .modal-title { font-size: 1.5rem; font-weight: 700; }
                .animate-spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
            
            <div className="dashboard-root">
                <header className="header">
                    <img src="/logo.png" alt="ReviveMotion Logo" width={40} height={40} style={{borderRadius:'8px',marginRight:'1rem'}} />
                    <span className="header-logo-text" style={{color:'#2563eb'}}>ReviveMotion</span>
                    <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:'1rem'}}>
                      {/* Profile avatar and menu */}
                      <IconButton onClick={e => setProfileAnchorEl(e.currentTarget)} aria-label="profile">
                          <Avatar alt={patientName || 'Patient'} src="" />
                      </IconButton>
                      <Menu anchorEl={profileAnchorEl} open={Boolean(profileAnchorEl)} onClose={()=>setProfileAnchorEl(null)}>
                          <MenuItem disabled>{patientName || 'Patient'}</MenuItem>
                          <MenuItem onClick={()=>{
                              localStorage.clear();
                              window.location.href = '/login';
                          }}>Logout</MenuItem>
                      </Menu>
                      {/* Settings button and modal */}
                      <button onClick={()=>setSettingsOpen(true)} style={{background:'none',border:'none',cursor:'pointer'}} title="Settings">
                        <svg width="28" height="28" fill="#4f7396" viewBox="0 0 24 24"><path d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7zm7.43-2.27l-1.34-.52a6.97 6.97 0 0 0 0-2.42l1.34-.52a.5.5 0 0 0 .28-.65l-1.26-2.18a.5.5 0 0 0-.61-.22l-1.34.52a7.03 7.03 0 0 0-1.67-1.67l.52-1.34a.5.5 0 0 0-.22-.61l-2.18-1.26a.5.5 0 0 0-.65.28l-.52 1.34a6.97 6.97 0 0 0-2.42 0l-.52-1.34a.5.5 0 0 0-.65-.28l-2.18 1.26a.5.5 0 0 0-.22.61l.52 1.34a7.03 7.03 0 0 0-1.67 1.67l-1.34-.52a.5.5 0 0 0-.61.22l-1.26 2.18a.5.5 0 0 0 .28.65l1.34.52a6.97 6.97 0 0 0 0 2.42l-1.34.52a.5.5 0 0 0-.28.65l1.26 2.18a.5.5 0 0 0 .61.22l1.34-.52a7.03 7.03 0 0 0 1.67 1.67l-.52 1.34a.5.5 0 0 0 .22.61l2.18 1.26a.5.5 0 0 0 .65-.28l.52-1.34a6.97 6.97 0 0 0 2.42 0l.52 1.34a.5.5 0 0 0 .65.28l2.18-1.26a.5.5 0 0 0 .22-.61l-.52-1.34a7.03 7.03 0 0 0 1.67-1.67l1.34.52a.5.5 0 0 0 .61-.22l1.26-2.18a.5.5 0 0 0-.28-.65zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/></svg>
                      </button>
                    </div>
                </header>
                <main className="main-container" style={{display:'flex',flexDirection:'column',alignItems:'flex-start',justifyContent:'center',width:'100%'}}>
                  {/* Welcome Header - Large, Left */}
                  <div style={{width:'100%',marginBottom:'2rem',textAlign:'left'}}>
                    <h1 className="view-title" style={{fontWeight:900,fontSize:'2.5rem',color:'#2563eb',marginBottom:'0.5rem'}}>Welcome, {patientName || 'Patient'} <span role="img" aria-label="wave">👋</span></h1>
                    <div style={{fontSize:'1.15rem',color:'#2563eb',fontWeight:500}}>{complianceSummary}</div>
                  </div>
                  {/* 2 Columns Below Welcome */}
                  <div style={{display:'flex',flexDirection:'row',gap:'2rem',alignItems:'flex-start',justifyContent:'flex-start',width:'100%'}}>
                    {/* Left: Activities - Larger Card/Table */}
                    <div style={{flex:'5 1 0',minWidth:'500px',maxWidth:'900px',background:'#fff',borderRadius:'0.75rem',boxShadow:'0 1px 3px 0 rgb(0 0 0 / 0.07)',padding:'3rem 2.5rem'}}>
                      <h2 className="view-title" style={{fontWeight:800,fontSize:'2.5rem'}}>Your Activities</h2>
                      <p className="view-description" style={{marginBottom:'2rem',fontSize:'1.15rem'}}>Select an activity to begin. Complete all exercises and all games to view your final compliance score.</p>
                      <div className="selection-buttons" style={{marginBottom:'2rem'}}>
                        <a href="/exercises" className="button button-primary" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'0.5rem',fontWeight:700,fontSize:'1.2rem',padding:'1rem 2rem'}}>
                          <svg width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 17v-6a3 3 0 0 1 6 0v6"/><rect x="5" y="17" width="14" height="2" rx="1"/><rect x="7" y="7" width="10" height="2" rx="1"/></svg>
                          Start Exercises
                        </a>
                        <a href="/games" className="button button-purple" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'0.5rem',fontWeight:700,fontSize:'1.2rem',padding:'1rem 2rem'}}>
                          <svg width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 15l4-4 4 4"/></svg>
                          Play Games
                        </a>
                      </div>
                      <div className="mt-6">
                        <h3 className="card-title" style={{fontWeight:700,fontSize:'1.35rem'}}>Session Status</h3>
                        <table style={{width:'100%',marginTop:'1rem',borderCollapse:'collapse',fontSize:'1.1rem'}}>
                          <thead>
                            <tr style={{background:'#f3f4f6'}}>
                              <th style={{textAlign:'left',padding:'0.75rem 1.25rem',fontWeight:700}}>Activity</th>
                              <th style={{textAlign:'left',padding:'0.75rem 1.25rem',fontWeight:700}}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td style={{padding:'0.75rem 1.25rem'}}>Exercises</td>
                              <td style={{padding:'0.75rem 1.25rem'}}>{exerciseData ? <span className="text-green">Complete</span> : <span className="text-red">Pending</span>}</td>
                            </tr>
                            <tr>
                              <td style={{padding:'0.75rem 1.25rem'}}>Simon Says</td>
                              <td style={{padding:'0.75rem 1.25rem'}}>{isSimonComplete ? <span className="text-green">Complete ({simonSaysScore}%)</span> : <span className="text-red">Pending</span>}</td>
                            </tr>
                            <tr>
                              <td style={{padding:'0.75rem 1.25rem'}}>Stroop Test</td>
                              <td style={{padding:'0.75rem 1.25rem'}}>{isStroopComplete ? <span className="text-green">Complete ({stroopTestScore}%)</span> : <span className="text-red">Pending</span>}</td>
                            </tr>
                          </tbody>
                        </table>
                        <button onClick={handleViewScore} disabled={!canViewScore} className="button button-green full-width mt-4" style={{fontWeight:700,fontSize:'1.1rem',padding:'0.85rem 0'}}>View My Final Score</button>
                        <button onClick={resetSession} className="button button-secondary full-width mt-4" style={{backgroundColor: '#fca5a5', color: '#991b1b',fontWeight:700,fontSize:'1.1rem',padding:'0.85rem 0'}}>Reset Session</button>
                      </div>
                    </div>
                    {/* Right: Streak & Badges - Smaller Card/Table */}
                    <div style={{flex:'1 1 0',minWidth:'220px',maxWidth:'320px',background:'#f6f8fc',borderRadius:'0.75rem',boxShadow:'0 1px 3px 0 rgb(0 0 0 / 0.07)',padding:'1.25rem 1rem'}}>
                      {/* Streak Bonus Section */}
                      <div className="card mt-4" style={{maxWidth:'100%',margin:'0 auto',background:'#eef4ff',boxShadow:'none',borderRadius:'0.5rem',padding:'1rem 0.75rem',marginBottom:'1rem'}}>
                        <h3 className="card-title" style={{color:'#2563eb',fontWeight:700,fontSize:'1.1rem'}}>Streak Bonus</h3>
                        {streakLoading ? (
                          <div>Loading streak...</div>
                        ) : (
                          <>
                            <div style={{fontSize:'1.3rem',fontWeight:700,color:'#16a34a'}}>{loginStreak} 🔥</div>
                            <div style={{fontSize:'0.95rem',color:'#2563eb'}}>{getStreakTimer()}</div>
                          </>
                        )}
                      </div>
                      {/* Badges Section */}
                      <div className="card mt-4" style={{maxWidth:'100%',margin:'0 auto',background:'#f3e8ff',boxShadow:'none',borderRadius:'0.5rem',padding:'1rem 0.75rem'}}>
                        <h3 className="card-title" style={{color:'#7c3aed',fontWeight:700,fontSize:'1.1rem'}}>Badges Earned</h3>
                        {badges.length === 0 ? (
                          <div style={{color:'#64748b',fontSize:'0.95rem'}}>No badges yet. Complete tasks to earn badges!</div>
                        ) : (
                          <div style={{display:'flex',flexWrap:'wrap',gap:'0.5rem',justifyContent:'center'}}>
                            {badges.map((badge, idx) => (
                              <div key={idx} style={{background:'#fff',borderRadius:'0.5rem',padding:'0.5rem 0.75rem',boxShadow:'0 1px 4px #7c3aed22',color:'#7c3aed',fontWeight:600,fontSize:'0.95rem'}}>
                                🏅 {badge}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </main>

                 {scoreModalOpen && (
                    <div className="modal-backdrop">
                        <div className="modal-content">
                            <h2 className="modal-title">Compliance Score</h2>
                            {scoreLoading ? (
                                <p style={{fontSize: '1.2rem', fontWeight: '500', color: '#2563eb', margin: '1rem 0'}}>Calculating...</p>
                            ) : scoreError ? (
                                <>
                                    <p style={{fontSize: '1.2rem', fontWeight: '500', color: '#ef4444', margin: '1rem 0'}}>Error: {scoreError}</p>
                                    <button onClick={() => setScoreModalOpen(false)} className="button button-primary full-width mt-6">Close</button>
                                </>
                            ) : (
                <>
                  <p style={{fontSize: '4.5rem', fontWeight: '700', color: '#2563eb', margin: '1rem 0'}}>{Number(finalComplianceScore).toFixed(2)}%</p>
                  <button onClick={() => setScoreModalOpen(false)} className="button button-primary full-width mt-6">Close</button>
                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Settings Modal */}
                {settingsOpen && (
                  <div className="modal-backdrop" style={{zIndex:100}}>
                    <div className="modal-content" style={{maxWidth:'400px', padding:'2.5rem 2rem'}}>
                      <h2 className="font-bold text-xl mb-4">Account Settings</h2>
                      <form onSubmit={async (e) => {
                          e.preventDefault();
                          // Update name
                          if (settingsName && settingsName !== patientName) {
                            await fetch(`/api/user/${patientId}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ name: settingsName })
                            });
                            setPatientName(settingsName);
                          }
                          // Update password
                          if (settingsPassword) {
                            await fetch('/api/change-password', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ user_id: patientId, password: settingsPassword })
                            });
                            setSettingsPassword("");
                          }
                          setSettingsOpen(false);
                        }}>
                        <div style={{display:'flex',flexDirection:'column',gap:'1.25rem',marginBottom:'1.5rem'}}>
                          <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
                            <label className="text-left font-medium" style={{marginBottom:'0.25rem'}}>Change Name</label>
                            <input type="text" value={settingsName} onChange={e=>setSettingsName(e.target.value)} className="form-input w-full" style={{padding:'0.75rem',borderRadius:'0.5rem',border:'1px solid #e5e7eb'}} placeholder="Enter new name" />
                          </div>
                          <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
                            <label className="text-left font-medium" style={{marginBottom:'0.25rem'}}>Change Password</label>
                            <input type="password" value={settingsPassword} onChange={e=>setSettingsPassword(e.target.value)} className="form-input w-full" style={{padding:'0.75rem',borderRadius:'0.5rem',border:'1px solid #e5e7eb'}} placeholder="Enter new password" />
                          </div>
                        </div>
                        <div style={{display:'flex',gap:'1rem',marginTop:'1.5rem'}}>
                          <button type="submit" className="button button-primary" style={{flex:1,padding:'0.75rem 0'}}>Save</button>
                          <button type="button" className="button button-secondary" style={{flex:1,padding:'0.75rem 0'}} onClick={()=>setSettingsOpen(false)}>Cancel</button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
            </div>
        </>
    );
}
