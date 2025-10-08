// src/components/games/SimonSaysUI.jsx
'use client';
// src/components/games/SimonSaysUI.jsx
import { useState, useEffect } from 'react';
import SimonSaysGame from './SimonSaysGame';

const SimonSaysUI = ({ patientId, onComplete }) => {
  const [dailyAttempts, setDailyAttempts] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [todayScores, setTodayScores] = useState([]);
  
  const maxDailyAttempts = 2;
  
  // Get today's date as a key
  const getTodayKey = () => {
    return new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  };
  
  // Load daily progress from localStorage
  useEffect(() => {
    const today = getTodayKey();
    const storedData = localStorage.getItem(`simon-daily-${today}`);
    if (storedData) {
      const data = JSON.parse(storedData);
      setDailyAttempts(data.attempts || 0);
      setBestScore(data.bestScore || 0);
      setTodayScores(data.scores || []);
    }
  }, []);
  
  // Enhanced onComplete to handle daily tracking
  const handleGameComplete = (gameData) => {
    const today = getTodayKey();
    const newScore = gameData.score;
    const newAttempts = dailyAttempts + 1;
    const newScores = [...todayScores, newScore];
    const newBestScore = Math.max(bestScore, newScore);
    
    // Update state
    setDailyAttempts(newAttempts);
    setBestScore(newBestScore);
    setTodayScores(newScores);
    
    // Save to localStorage
    localStorage.setItem(`simon-daily-${today}`, JSON.stringify({
      attempts: newAttempts,
      bestScore: newBestScore,
      scores: newScores,
      lastPlayed: Date.now()
    }));
    
    // Send best score to parent component
    onComplete({
      ...gameData,
      dailyBestScore: newBestScore,
      attemptsUsed: newAttempts,
      maxAttempts: maxDailyAttempts,
      allScores: newScores
    });
  };

  const { sequence, isPlaying, startGame, handleUserClick, level, currentFlash, gameOver, finalSequence } = SimonSaysGame({ 
    onComplete: handleGameComplete 
  });
  
  const canPlay = dailyAttempts < maxDailyAttempts;
  const attemptsRemaining = maxDailyAttempts - dailyAttempts;

  // Calculate score based on levels completed (out of 100 for compliance scoring)
  const calculateScore = (currentLevel) => {
    const levelsCompleted = currentLevel - 1;
    const baseScore = levelsCompleted * 8;
    const bonusScore = levelsCompleted >= 10 ? 4 : 0;
    return Math.min(100, baseScore + bonusScore);
  };
  
  // Calculate display points (for motivation)
  const calculateDisplayPoints = (currentLevel) => {
    const levelsCompleted = currentLevel - 1;
    return levelsCompleted * 10;
  };

  // Get performance rating based on level
  const getPerformanceRating = (currentLevel) => {
    if (currentLevel >= 10) return { text: "🏆 Expert", color: "bg-yellow-500" };
    if (currentLevel >= 7) return { text: "🌟 Advanced", color: "bg-purple-500" };
    if (currentLevel >= 5) return { text: "🎯 Intermediate", color: "bg-blue-500" };
    if (currentLevel >= 3) return { text: "📈 Improving", color: "bg-green-500" };
    return { text: "🚀 Beginner", color: "bg-gray-500" };
  };

  const currentScore = calculateScore(level);
  const displayPoints = calculateDisplayPoints(level);
  const performance = getPerformanceRating(level);

  return (
    <div className="flex flex-col items-center bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-gray-600 mb-2">
        {gameOver ? "Game Over!" : `Simon Says - Level ${level}`}
      </h2>
      
      {/* Daily Progress */}
      <div className="text-center mb-3">
        <div className="text-sm text-green-600 font-semibold">Today's Best: {bestScore}/100</div>
        <div className="text-xs text-orange-600">Attempts: {dailyAttempts}/{maxDailyAttempts}</div>
      </div>
      
      {/* Score Display */}
      <div className="flex items-center gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{displayPoints}</div>
          <div className="text-xs text-gray-500">Points</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">{currentScore}/100</div>
          <div className="text-xs text-gray-500">Score</div>
        </div>
        <div className={`${performance.color} text-white px-3 py-1 rounded-full text-sm font-medium`}>
          {performance.text}
        </div>
      </div>

      {/* Game Over Message */}
      {gameOver && (
        <div className="text-center mb-4 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
          <div className="text-red-600 font-bold mb-2">❌ Wrong sequence!</div>
          <div className="text-sm text-gray-600 mb-3">
            You reached Level {level} and earned {displayPoints} points!
          </div>
          <div className="text-lg font-bold text-green-600 mb-2">
            Final Score: {currentScore}/100
          </div>
          <div className="text-xs text-gray-500">
            The correct sequence was:
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-4">
        {['red', 'blue', 'green', 'yellow'].map((color) => {
          const isInFinalSequence = gameOver && finalSequence.includes(color);
          return (
            <button
              key={color}
              className={`w-24 h-24 rounded-full transition-all duration-200 ${
                color === 'red'
                  ? 'bg-red-500'
                  : color === 'blue'
                  ? 'bg-blue-500'
                  : color === 'green'
                  ? 'bg-green-500'
                  : 'bg-yellow-500'
              } ${
                gameOver 
                  ? isInFinalSequence 
                    ? 'opacity-40 ring-4 ring-gray-300' 
                    : 'opacity-20'
                  : currentFlash === color 
                    ? 'opacity-50' 
                    : 'opacity-100'
              } ${
                isPlaying ? 'cursor-pointer' : 'cursor-not-allowed'
              } ${!gameOver && !isPlaying ? 'hover:scale-105' : ''}`}
              onClick={() => handleUserClick(color)}
              disabled={!isPlaying || gameOver}
              aria-label={`Simon Says ${color} button`}
            />
          );
        })}
      </div>

      {/* Final Sequence Display */}
      {gameOver && finalSequence.length > 0 && (
        <div className="mb-4 text-center">
          <div className="text-xs text-gray-500 mb-2">Sequence order:</div>
          <div className="flex justify-center gap-1">
            {finalSequence.map((color, index) => (
              <div
                key={index}
                className={`w-6 h-6 rounded-full ${
                  color === 'red'
                    ? 'bg-red-300'
                    : color === 'blue'
                    ? 'bg-blue-300'
                    : color === 'green'
                    ? 'bg-green-300'
                    : 'bg-yellow-300'
                } border-2 border-gray-400`}
                title={color}
              />
            ))}
          </div>
        </div>
      )}
      
      {canPlay ? (
        <button
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 mb-4"
          onClick={startGame}
          disabled={isPlaying}
        >
          {isPlaying ? 'Playing...' : gameOver ? `Start New Game (${attemptsRemaining} left)` : `Start Game (${attemptsRemaining} left)`}
        </button>
      ) : (
        <div className="text-center mb-4">
          <button className="px-4 py-2 bg-gray-400 text-white rounded-md mb-2" disabled>
            🚫 Daily Limit Reached
          </button>
          <div className="text-xs text-gray-600 mb-2">
            You've used all {maxDailyAttempts} attempts today.<br/>
            Come back tomorrow for more tries!
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="text-green-700 font-semibold text-sm">Your Best Score Today:</div>
            <div className="text-xl font-bold text-green-600">{bestScore}/100</div>
          </div>
        </div>
      )}

      {/* Progress Information */}
      {!gameOver && level > 1 && (
        <div className="text-center space-y-2">
          <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg text-sm">
            ✅ Level {level - 1} Complete! (+10 points)
          </div>
          <div className="text-xs text-gray-600">
            Levels Passed: {level - 1} | Next Level: +10 points
          </div>
        </div>
      )}
      
      {!gameOver && level === 1 && !isPlaying && (
        <div className="text-center text-sm text-gray-500">
          Complete levels to earn points!<br/>
          <span className="text-xs">Each level = 10 points</span>
        </div>
      )}
    </div>
  );
};

export default SimonSaysUI;