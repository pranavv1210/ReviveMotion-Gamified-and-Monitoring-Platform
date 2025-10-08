'use client';
import { useEffect, useState } from 'react';

export default function PatientDashboard() {
    const [stylesLoaded, setStylesLoaded] = useState(false);
    const [simonSaysScore, setSimonSaysScore] = useState(null);
    const [stroopTestScore, setStroopTestScore] = useState(null);
    const [exerciseData, setExerciseData] = useState(null);
    const [scoreModalOpen, setScoreModalOpen] = useState(false);
    const [finalComplianceScore, setFinalComplianceScore] = useState(0);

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
        
        const REP_TARGET = 3;

        // --- Aggregated Data for Backend ---
        
        // 1. Exercise (Form) Accuracy: Average form accuracy across all movements
        const form_accuracy = exerciseData.avgAccuracy;

        // 2. Reps Score: Percentage of total possible reps completed (12 total possible reps: 3 * 4)
        const totalReps = Object.values(exerciseData.reps).reduce((acc, side) => acc + side.left + side.right, 0);
        const reps_score = (totalReps / (REP_TARGET * 4)) * 100;

        // 3. Game Accuracy: Average score of the two cognitive games
        const game_accuracy = (simonSaysScore + stroopTestScore) / 2;
        
        // 4. Login Bonus: Sent as a raw score (100) to match backend formula input
        const login_bonus = 100;

        const backendPayload = {
            patientId: 'Patient_001',
            form_accuracy: parseFloat(form_accuracy.toFixed(2)),
            reps_score: parseFloat(reps_score.toFixed(2)),
            game_accuracy: parseFloat(game_accuracy.toFixed(2)),
            login_bonus: login_bonus
        };

        // --- Simulate sending data to backend (and receiving score) ---
        console.log("Data prepared for backend compliance calculation:");
        console.log(backendPayload);

        // --- Simulate FINAL score calculation (using the logic your backend would use) ---
        const calculatedScore = 
            (0.5 * form_accuracy) +
            (0.3 * reps_score) +
            (0.1 * game_accuracy) +
            (0.1 * login_bonus);

        setFinalComplianceScore(calculatedScore.toFixed(2));
        setScoreModalOpen(true);
    };

    const resetSession = () => {
        localStorage.removeItem('exerciseData');
        localStorage.removeItem('simonSaysScore');
        localStorage.removeItem('stroopTestScore');
        setExerciseData(null);
        setSimonSaysScore(null);
        setStroopTestScore(null);
    };
    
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
                .button { width: 100%; border: none; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; text-decoration: none; display: inline-block; }
                .button-primary { background-color: #2563eb; color: white; }
                .button-purple { background-color: #7c3aed; color: white; }
                .button-green { background-color: #16a34a; color: white; }
                .button:disabled { background-color: #d1d5db; cursor: not-allowed; }
                .selection-buttons { display: flex; flex-direction: column; gap: 1rem; }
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
                     <div className="header-logo">
                        <div className="header-logo-icon">
                            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor"></path></svg>
                        </div>
                        <h2 className="header-logo-text">Recovery Hub</h2>
                    </div>
                </header>
                <main className="main-container">
                    <div className="welcome-header">
                        <h1 className="view-title">Welcome, Patient_001</h1>
                    </div>
                    <div className="card text-center max-w-2xl mx-auto">
                        <h2 className="view-title">Choose Your Activity</h2>
                        <p className="view-description">Select an activity to begin. Complete all exercises and at least one game to view your final compliance score.</p>
                        <div className="selection-buttons">
                            <a href="/exercises" className="button button-primary">Start Exercises</a>
                            <a href="/games" className="button button-purple">Play Games</a>
                        </div>
                        <div className="mt-6">
                            <h3 className="card-title">Session Status</h3>
                            <ul className="status-list">
                                <li>Exercises: {exerciseData ? <span className="text-green">Complete</span> : <span className="text-red">Pending</span>}</li>
                                <li>Simon Says: {isSimonComplete ? <span className="text-green">Complete ({simonSaysScore}%)</span> : <span className="text-red">Pending</span>}</li>
                                <li>Stroop Test: {isStroopComplete ? <span className="text-green">Complete ({stroopTestScore}%)</span> : <span className="text-red">Pending</span>}</li>
                            </ul>
                            <button onClick={handleViewScore} disabled={!canViewScore} className="button button-green full-width mt-4">View My Final Score</button>
                            <button onClick={resetSession} className="button button-secondary full-width mt-4" style={{backgroundColor: '#fca5a5', color: '#991b1b'}}>Reset Session</button>
                        </div>
                    </div>
                </main>

                 {scoreModalOpen && (
                    <div className="modal-backdrop">
                        <div className="modal-content">
                            <h2 className="modal-title">Data Sent!</h2>
                            <p style={{fontSize: '1.2rem', fontWeight: '500', color: '#4b5563', margin: '1rem 0'}}>Data is ready for backend compliance calculation.</p>
                            <h2 className="modal-title">Simulated Score</h2>
                            <p style={{fontSize: '4.5rem', fontWeight: '700', color: '#2563eb', margin: '1rem 0'}}>{finalComplianceScore}%</p>
                            <p>Final score calculated locally for demo.</p>
                            <button onClick={() => setScoreModalOpen(false)} className="button button-primary full-width mt-6">Close</button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
