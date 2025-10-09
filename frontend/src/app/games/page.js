'use client';
// --- INSTRUCTIONS ---
const GameInstructions = () => (
  <div style={{marginBottom:'2rem',background:'#eef4ff',borderRadius:'0.75rem',padding:'1.5rem',boxShadow:'0 1px 3px 0 rgb(0 0 0 / 0.07)'}}>
    <h2 style={{fontWeight:700,fontSize:'1.5rem',color:'#2563eb',marginBottom:'0.75rem'}}>Game Instructions</h2>
    <ul style={{fontSize:'1.1rem',color:'#374151',paddingLeft:'1.5rem'}}>
      <li><strong>Simon Says:</strong> Watch the color sequence and repeat it by clicking the colored buttons in the same order. Each round adds a new color. Try to reach the highest level you can!</li>
      <li style={{marginTop:'0.75rem'}}><strong>Stroop Test:</strong> You will see color words displayed in different colors. Select the button that matches the color of the text, not the word itself. This tests your focus and mental flexibility.</li>
    </ul>
  </div>
);
import { useState, useEffect } from 'react';

// --- GAME LOGIC & UI COMPONENTS ---

const SimonSaysGame = ({ onComplete }) => {
  const [sequence, setSequence] = useState([]);
  const [userSequence, setUserSequence] = useState([]);
  const [level, setLevel] = useState(0);
  const [gameStatus, setGameStatus] = useState('idle'); // idle, playingSequence, waitingForUser, gameOver
  const [currentFlash, setCurrentFlash] = useState(null);

  const colors = ['red', 'blue', 'green', 'yellow'];

  const startGame = () => {
    setSequence([]);
    setUserSequence([]);
    setLevel(1);
    setGameStatus('playingSequence');
  };
  
  useEffect(() => {
    if (gameStatus === 'playingSequence' && level > 0) {
      const newColor = colors[Math.floor(Math.random() * 4)];
      setSequence(prev => [...prev, newColor]);
    }
  }, [level, gameStatus]);
  
  useEffect(() => {
    if (gameStatus === 'playingSequence' && sequence.length > 0) {
      let isCancelled = false;
      const play = async () => {
          await new Promise(resolve => setTimeout(resolve, 500));
          for (let i = 0; i < sequence.length; i++) {
              if (isCancelled) return;
              setCurrentFlash(sequence[i]);
              await new Promise((resolve) => setTimeout(resolve, 500));
              setCurrentFlash(null);
              await new Promise((resolve) => setTimeout(resolve, 200));
          }
          if (!isCancelled) setGameStatus('waitingForUser');
      };
      play();
      return () => { isCancelled = true; };
    }
  }, [sequence, gameStatus]);

  const handleUserClick = (color) => {
    if (gameStatus !== 'waitingForUser') return;
    const newUserSequence = [...userSequence, color];
    setUserSequence(newUserSequence);

    const calculateSimonScore = (levelsCompleted) => {
        if (levelsCompleted >= 10) return 100;
        if (levelsCompleted >= 7) return 85;
        if (levelsCompleted >= 5) return 70;
        if (levelsCompleted >= 3) return 50;
        if (levelsCompleted > 0) return 25;
        return 0;
    };

    if (newUserSequence[newUserSequence.length - 1] !== sequence[newUserSequence.length - 1]) {
      const finalScore = calculateSimonScore(level - 1);
      onComplete({ game: 'simon-says', score: finalScore });
      setGameStatus('gameOver');
    } else if (newUserSequence.length === sequence.length) {
      setUserSequence([]);
      setLevel(prev => prev + 1);
      setGameStatus('playingSequence');
    }
  };
  
  return (
    <div className="game-container simon-bg">
      <h2 className="view-subtitle" style={{marginBottom:'0.5rem'}}>
        {gameStatus === 'gameOver' ? 'Game Over!' : `Simon Says - Level ${level || 1}`}
      </h2>
      <div style={{marginBottom:'1rem',color:'#64748b',fontSize:'1.05rem',textAlign:'center'}}>
        {gameStatus === 'idle' ? 'Repeat the color sequence. Each level adds a new color!' : gameStatus === 'waitingForUser' ? 'Your turn! Tap the colors in order.' : ''}
      </div>
      <div className="simon-grid">
        {colors.map((color) => (
          <button
            key={color}
            className={`simon-button simon-${color} ${currentFlash === color ? 'flashing-animate' : ''}`}
            onClick={() => handleUserClick(color)}
            disabled={gameStatus !== 'waitingForUser'}
            aria-label={`Simon Says ${color} button`}
            style={{boxShadow: currentFlash === color ? '0 0 24px 8px #fff' : '0 2px 8px #0001'}}
          />
        ))}
      </div>
      {gameStatus === 'idle' && (<button className="button button-primary" style={{fontSize:'1.2rem',padding:'1rem 2rem',marginTop:'1rem',boxShadow:'0 2px 8px #2563eb22'}} onClick={startGame}>Start Game</button>)}
      {gameStatus === 'gameOver' && (<button className="button button-secondary" style={{fontSize:'1.1rem',padding:'0.85rem 0',marginTop:'1rem'}} onClick={() => onComplete(null)}>Back to Menu</button>)}
    </div>
  );
};

const StroopTestGame = ({ onComplete }) => {
    const [trial, setTrial] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [correctAnswers, setCorrectAnswers] = useState(0);
    const [responseTimes, setResponseTimes] = useState([]);
    const [startTime, setStartTime] = useState(null);
    const [currentWord, setCurrentWord] = useState('');
    const [currentColor, setCurrentColor] = useState('');
    const colors = ['red', 'blue', 'green', 'yellow'];
    const maxTrials = 10;

    const startGame = () => {
        setTrial(0);
        setCorrectAnswers(0);
        setResponseTimes([]);
        setIsPlaying(true);
    };

    const generateTrial = () => {
        const word = colors[Math.floor(Math.random() * 4)];
        let color = colors[Math.floor(Math.random() * 4)];
        while (color === word) { color = colors[Math.floor(Math.random() * 4)]; }
        setCurrentWord(word);
        setCurrentColor(color);
        setStartTime(Date.now());
    };

    const handleUserClick = (color) => {
        if (!isPlaying) return;
        const responseTime = Date.now() - startTime;
        const isCorrect = color === currentColor;
        setResponseTimes(prev => [...prev, responseTime]);
        if (isCorrect) setCorrectAnswers(prev => prev + 1);

        if (trial + 1 >= maxTrials) {
            const finalCorrect = correctAnswers + (isCorrect ? 1 : 0);
            const accuracyScore = (finalCorrect / maxTrials) * 70;
            const allResponseTimes = [...responseTimes, responseTime];
            const avgResponseTime = allResponseTimes.reduce((a, b) => a + b, 0) / allResponseTimes.length || 0;
            
            let speedScore = 30;
            if (avgResponseTime > 3000) speedScore = 10;
            else if (avgResponseTime > 2000) speedScore = 15;
            else if (avgResponseTime > 1500) speedScore = 20;
            else if (avgResponseTime > 1000) speedScore = 25;
            
            const finalScore = Math.round(accuracyScore + speedScore);
            onComplete({ game: 'stroop-test', score: finalScore });
            setIsPlaying(false);
        } else {
            setTrial(prev => prev + 1);
        }
    };

    useEffect(() => { if (isPlaying) generateTrial(); }, [isPlaying, trial]);

    return (
        <div className="game-container stroop-bg">
            <h2 className="view-subtitle" style={{marginBottom:'0.5rem'}}>Stroop Test</h2>
            <div className="stroop-display" style={{background:'#eef2ff',borderRadius:'1rem',boxShadow:'0 2px 16px #3b82f622',marginBottom:'1.5rem'}}>
                {isPlaying && currentWord ? (
                  <div className={`stroop-word stroop-color-${currentColor}`} style={{fontSize:'5rem',fontWeight:900,letterSpacing:'0.05em',textShadow:'0 2px 8px #0001'}}>{currentWord.toUpperCase()}</div>
                ) : (
                  <p style={{fontSize:'1.2rem',color:'#64748b'}}>Click <b>Start Test</b> to begin.</p>
                )}
            </div>
            <div className="stroop-controls" style={{gap:'1rem',marginBottom:'1.5rem'}}>
                {colors.map(color => (
                  <button key={color} onClick={() => handleUserClick(color)} className={`button stroop-button stroop-bg-${color}`} disabled={!isPlaying} style={{fontSize:'1.3rem',fontWeight:700,borderRadius:'0.75rem',height:'3.5rem',boxShadow:'0 2px 8px #0001'}}>{color.toUpperCase()}</button>
                ))}
            </div>
            {!isPlaying ? (
              <button className="button button-primary" style={{fontSize:'1.2rem',padding:'1rem 2rem',marginBottom:'1rem',boxShadow:'0 2px 8px #2563eb22'}} onClick={startGame}>Start Test</button>
            ) : (
              <p className="stroop-progress" style={{fontSize:'1.1rem',color:'#2563eb',marginBottom:'1rem'}}>Trial: {trial + 1} / {maxTrials} | Correct: {correctAnswers}</p>
            )}
            <button className="button button-secondary" style={{fontSize:'1.1rem',padding:'0.85rem 0',borderRadius:'0.75rem',background:'#e5e7eb',color:'#374151',marginTop:'0.5rem'}} onClick={() => onComplete(null)}>Back to Menu</button>
        </div>
    );
};


// --- MAIN GAMES PAGE COMPONENT ---
export default function GamesPage() {
    const [activeGame, setActiveGame] = useState(null);
    const [completedGames, setCompletedGames] = useState({});

     useEffect(() => {
        const simonScore = localStorage.getItem('simonSaysScore');
        const stroopScore = localStorage.getItem('stroopTestScore');
        const completed = {};
        if (simonScore) completed['simon-says'] = true;
        if (stroopScore) completed['stroop-test'] = true;
        setCompletedGames(completed);
    }, []);

    const handleGameCompletion = (data) => {
        if (data) {
           if (data.game === 'simon-says') {
               localStorage.setItem('simonSaysScore', JSON.stringify(data.score));
               setCompletedGames(prev => ({...prev, 'simon-says': true}));
           } else if (data.game === 'stroop-test') {
               localStorage.setItem('stroopTestScore', JSON.stringify(data.score));
               setCompletedGames(prev => ({...prev, 'stroop-test': true}));
           }
        }
        setActiveGame(null); // Return to game menu
    };
    
    const renderContent = () => {
        if (activeGame === 'simon-says') {
            return <SimonSaysGame onComplete={handleGameCompletion} />;
        }
        
        if (activeGame === 'stroop-test') {
             return (
               <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',width:'100%'}}>
                 <div style={{marginBottom:'1.5rem',background:'#f3e8ff',borderRadius:'0.75rem',padding:'1.25rem',boxShadow:'0 1px 3px 0 rgb(0 0 0 / 0.07)',maxWidth:'480px',width:'100%'}}>
                   <h3 style={{fontWeight:700,fontSize:'1.25rem',color:'#7c3aed',marginBottom:'0.5rem',textAlign:'center'}}>Stroop Test Instructions</h3>
                   <ul style={{fontSize:'1.05rem',color:'#4b5563',paddingLeft:'1.25rem',textAlign:'left'}}>
                     <li>You will see color words (e.g., &quot;Red&quot;, &quot;Blue&quot;) displayed in different colors.</li>
                     <li>Your task: Click the button that matches the <strong>color of the text</strong>, not the word itself.</li>
                     <li>This tests your attention and mental flexibility. Try to answer as quickly and accurately as possible!</li>
                   </ul>
                 </div>
                 <div style={{display:'flex',justifyContent:'center',width:'100%'}}>
                   <div style={{maxWidth:'480px',width:'100%'}}>
                     <StroopTestGame onComplete={handleGameCompletion} />
                   </div>
                 </div>
               </div>
             );
        }

        return (
             <div className="card">
                <h2 className="view-title">Cognitive Games</h2>
                <div className="game-selection-grid">
                    <div onClick={() => setActiveGame('simon-says')} className="game-card">
                        <div className="game-card-header">
                            <h3 className="game-card-title">Simon Says</h3>
                            {completedGames['simon-says'] && <span className="completed-badge">✓</span>}
                        </div>
                        <p className="game-card-desc">Test your memory by repeating the sequence of colors.</p>
                    </div>
                    <div onClick={() => setActiveGame('stroop-test')} className="game-card">
                         <div className="game-card-header">
                            <h3 className="game-card-title">Stroop Test</h3>
                            {completedGames['stroop-test'] && <span className="completed-badge">✓</span>}
                        </div>
                        <p className="game-card-desc">Test your attention by matching the color of the text.</p>
                    </div>
                </div>
                <a href="/patient-dashboard" className="button button-secondary" style={{display: 'block', textAlign:'center', textDecoration: 'none'}}>Back to Main Menu</a>
            </div>
        );
    };
    
    return (
        <>
            <style>{`
                body { font-family: 'Inter', 'Noto Sans', sans-serif; background-color: #f8fafb; margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
                .card { background-color: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1); width: 100%; max-width: 42rem; }
                .view-title { color: #0e141b; font-size: 1.875rem; font-weight: 700; margin-bottom: 1rem; text-align: center; }
                .view-subtitle { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; }
                .game-selection-grid { display: grid; grid-template-columns: 1fr; gap: 1rem; }
                @media (min-width: 768px) { .game-selection-grid { grid-template-columns: repeat(2, 1fr); } }
                .game-card { padding: 1.5rem; border-radius: 0.5rem; background-color: #f3f4f6; transition: background-color 0.2s; cursor: pointer; }
                .game-card:hover { background-color: #dbeafe; }
                .game-card-header { display: flex; justify-content: space-between; align-items: center; }
                .game-card-title { font-weight: 700; font-size: 1.25rem; color: #1d4ed8; }
                .game-card-desc { color: #4b5563; margin-top: 0.5rem; }
                .completed-badge { color: #22c55e; font-weight: bold; font-size: 1.5rem; }
                .button { width: 100%; border: none; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; }
                .button-primary { background-color: #2563eb; color: white; }
                .button-secondary { background-color: #e5e7eb; color: #374151; margin-top: 1.5rem; }

                /* Game Styles */
                .game-container { display: flex; flex-direction: column; align-items: center; background-color: white; padding: 1.5rem; border-radius: 0.5rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); width: 100%; max-width: 28rem; }
                .simon-bg { background: linear-gradient(135deg, #e0e7ff 0%, #f8fafb 100%); box-shadow: 0 8px 32px -4px #2563eb22; }
                .simon-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1rem; }
                .simon-button { width: 6rem; height: 6rem; border-radius: 9999px; transition: all 0.2s; border: none; cursor: pointer; }
                .simon-button:hover:not(:disabled) { transform: scale(1.05); }
                .simon-button:disabled { cursor: not-allowed; }
                .simon-button.flashing-animate { animation: simonFlash 0.5s; opacity: 0.7; transform: scale(1.08); }
                @keyframes simonFlash { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.7; transform: scale(1.08); } 100% { opacity: 1; transform: scale(1); } }
                .simon-red { background-color: #ef4444; } .simon-blue { background-color: #3b82f6; }
                .simon-green { background-color: #22c55e; } .simon-yellow { background-color: #f59e0b; }
                
                .stroop-container { max-width: 32rem; }
                .stroop-bg { background: linear-gradient(135deg, #e0e7ff 0%, #f8fafb 100%); box-shadow: 0 8px 32px -4px #3b82f622; }
                .stroop-display { width: 100%; height: 12rem; display: flex; align-items: center; justify-content: center; border-radius: 0.5rem; background-color: #f3f4f6; margin-bottom: 1rem; }
                .stroop-word { font-size: 4.5rem; font-weight: 900; }
                .stroop-color-red { color: #ef4444; } .stroop-color-blue { color: #3b82f6; }
                .stroop-color-green { color: #22c55e; } .stroop-color-yellow { color: #f59e0b; }
                .stroop-controls { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; width: 100%; margin-bottom: 1rem; }
                .stroop-button { padding: 1rem; font-size: 1.125rem; color: white; }
                .stroop-bg-red { background-color: #ef4444; } .stroop-bg-blue { background-color: #3b82f6; }
                .stroop-bg-green { background-color: #22c55e; } .stroop-bg-yellow { background-color: #f59e0b; }
                .stroop-button:disabled { opacity: 0.5; cursor: not-allowed; }
                .stroop-progress { margin-top: 1rem; font-size: 1rem; color: #4b5563; }
            `}</style>
            {renderContent()}
        </>
    );
};

