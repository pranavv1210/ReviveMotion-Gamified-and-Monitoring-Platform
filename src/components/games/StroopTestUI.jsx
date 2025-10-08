"use client";

import { useState, useEffect } from 'react';
import StroopTestGame from './StroopTestGame';

const StroopTestUI = ({ patientId, onComplete }) => {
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
    const storedData = localStorage.getItem(`stroop-daily-${today}`);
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
    localStorage.setItem(`stroop-daily-${today}`, JSON.stringify({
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

  const { currentWord, currentColor, isPlaying, startGame, handleUserClick, trial, correctAnswers } = StroopTestGame({ 
    onComplete: handleGameComplete 
  });
  
  const canPlay = dailyAttempts < maxDailyAttempts;
  const attemptsRemaining = maxDailyAttempts - dailyAttempts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 mb-2">🧠 Stroop Color Test</h1>
              <p className="text-slate-600">Click the button matching the text COLOR, not the word itself</p>
            </div>
            <div className="text-right space-y-1">
              <div className="text-2xl font-bold text-blue-600">Trial {trial + 1}/10</div>
              {trial > 0 && (
                <div className="text-slate-500">Accuracy: {Math.round((correctAnswers/(trial+1))*100)}%</div>
              )}
              <div className="text-sm">
                <div className="text-green-600 font-semibold">Today's Best: {bestScore}/100</div>
                <div className="text-orange-600">
                  Attempts: {dailyAttempts}/{maxDailyAttempts}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Word Display Card */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-12 text-center min-h-[300px] flex flex-col justify-center">
              {isPlaying && currentWord ? (
                <div>
                  <div className="text-sm text-slate-500 mb-4">What COLOR is this text?</div>
                  <div
                    className={`text-8xl font-black tracking-wider ${
                      currentColor === 'red'
                        ? 'text-red-500'
                        : currentColor === 'blue'
                        ? 'text-blue-500'
                        : currentColor === 'green'
                        ? 'text-green-500'
                        : 'text-yellow-500'
                    }`}
                  >
                    {currentWord.toUpperCase()}
                  </div>
                  <div className="text-sm text-slate-400 mt-4">Ignore the word - focus on the color!</div>
                </div>
              ) : (
                <div className="text-slate-400">
                  <div className="text-6xl mb-4">🎯</div>
                  <div className="text-xl">Ready to test your attention?</div>
                </div>
              )}
            </div>
            
            {/* Progress Score Card - Below Text Box */}
            {trial > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-700 mb-3">Progress:</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Correct:</span>
                    <span className="font-bold text-green-600">{correctAnswers}/{trial + 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Accuracy:</span>
                    <span className="font-bold text-blue-600">{Math.round((correctAnswers/(trial + 1))*100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Current Score:</span>
                    <span className="font-bold text-purple-600">
                      {Math.round((correctAnswers/(trial + 1))*70 + 25)}/100
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3">
                    <div 
                      className="bg-green-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${((trial + 1)/10)*100}%` }}
                    ></div>
                  </div>
                  <div className="text-center text-sm text-slate-500">
                    Trial {trial + 1} of 10 completed
                  </div>
                  <div className="text-xs text-slate-400 text-center mt-2">
                    Score = Accuracy (70%) + Speed Bonus (30%)
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls Card */}
          <div className="space-y-4">
            {/* Color Buttons */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-slate-700 mb-4">Select Color:</h3>
              <div className="space-y-3">
                {['red', 'blue', 'green', 'yellow'].map((color) => (
                  <button
                    key={color}
                    className={`w-full h-16 rounded-lg font-bold text-white text-lg transition-all duration-200 ${
                      color === 'red'
                        ? 'bg-red-500 hover:bg-red-600'
                        : color === 'blue'
                        ? 'bg-blue-500 hover:bg-blue-600'
                        : color === 'green'
                        ? 'bg-green-500 hover:bg-green-600'
                        : 'bg-yellow-500 hover:bg-yellow-600'
                    } ${isPlaying ? 'cursor-pointer hover:scale-102 shadow-md' : 'cursor-not-allowed opacity-50'}`}
                    onClick={() => handleUserClick(color)}
                    disabled={!isPlaying}
                  >
                    {color.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              {canPlay ? (
                <button
                  className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-bold text-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 transition-all duration-200"
                  onClick={startGame}
                  disabled={isPlaying}
                >
                  {isPlaying ? '⏱️ Playing...' : `🚀 Start Test (${attemptsRemaining} left)`}
                </button>
              ) : (
                <div className="text-center">
                  <div className="w-full py-4 px-6 bg-gray-400 text-white rounded-lg font-bold text-lg mb-3">
                    🚫 Daily Limit Reached
                  </div>
                  <div className="text-sm text-gray-600">
                    You've used all {maxDailyAttempts} attempts today.<br/>
                    Come back tomorrow for more tries!
                  </div>
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="text-green-700 font-semibold">Your Best Score Today:</div>
                    <div className="text-2xl font-bold text-green-600">{bestScore}/100</div>
                  </div>
                </div>
              )}
            </div>


          </div>
        </div>

        {/* Completion Badge */}
        {trial >= 10 && (
          <div className="mt-8 text-center">
            <div className="inline-flex flex-col items-center px-8 py-4 bg-gradient-to-r from-green-400 to-blue-500 text-white rounded-xl text-xl font-bold shadow-lg">
              <div>🎉 Test Complete!</div>
              <div className="text-sm mt-2">
                Attempt {dailyAttempts}/{maxDailyAttempts} | Best Today: {bestScore}/100
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StroopTestUI;
