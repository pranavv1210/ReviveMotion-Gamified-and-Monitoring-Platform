"use client";

import { useState, useEffect } from 'react';

const StroopTestGame = ({ onComplete }) => {
  const [currentWord, setCurrentWord] = useState('');
  const [currentColor, setCurrentColor] = useState('');
  const [trial, setTrial] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [responseTimes, setResponseTimes] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const colors = ['red', 'blue', 'green', 'yellow'];
  const maxTrials = 10;

  const startGame = () => {
    setCurrentWord('');
    setCurrentColor('');
    setTrial(0);
    setCorrectAnswers(0);
    setResponseTimes([]);
    setIsPlaying(true);
    generateTrial();
  };

  const generateTrial = () => {
    const word = colors[Math.floor(Math.random() * 4)];
    const color = colors[Math.floor(Math.random() * 4)];
    setCurrentWord(word);
    setCurrentColor(color);
    setStartTime(Date.now());
  };

  const handleUserClick = (color) => {
    if (!isPlaying) return;
    const responseTime = Date.now() - startTime;
    const isCorrect = color === currentColor;
    setResponseTimes([...responseTimes, responseTime]);
    if (isCorrect) setCorrectAnswers(correctAnswers + 1);
    
    if (trial + 1 >= maxTrials) {
      // Game over - Calculate comprehensive score
      const finalCorrect = correctAnswers + (isCorrect ? 1 : 0);
      const accuracy = (finalCorrect / maxTrials) * 100;
      const allResponseTimes = [...responseTimes, responseTime];
      const avgResponseTime = allResponseTimes.reduce((a, b) => a + b, 0) / allResponseTimes.length || 0;
      
      // Accuracy Score (70% of total)
      const accuracyScore = (finalCorrect / maxTrials) * 70;
      
      // Speed Score (30% of total) - based on average response time
      let speedScore = 30;
      if (avgResponseTime > 3000) speedScore = 10;
      else if (avgResponseTime > 2000) speedScore = 15;
      else if (avgResponseTime > 1500) speedScore = 20;
      else if (avgResponseTime > 1000) speedScore = 25;
      else speedScore = 30;
      
      const finalScore = Math.round(accuracyScore + speedScore);
      
      onComplete({
        game: 'stroop-test',
        accuracy: accuracy.toFixed(2),
        avgResponseTime: avgResponseTime.toFixed(2),
        score: finalScore,
        maxPossibleScore: 100,
        accuracyScore: Math.round(accuracyScore),
        speedScore,
        gameType: 'cognitive',
        correctAnswers: finalCorrect,
        totalTrials: maxTrials,
        time: Date.now(),
      });
      setIsPlaying(false);
    } else {
      // Next trial
      setTrial(trial + 1);
      generateTrial();
    }
  };

  useEffect(() => {
    if (isPlaying && trial === 0) generateTrial();
  }, [isPlaying]);

  return { currentWord, currentColor, isPlaying, startGame, handleUserClick, trial, correctAnswers };
};

export default StroopTestGame;
