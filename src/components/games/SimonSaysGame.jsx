'use client';
import { useState, useEffect } from 'react';

const SimonSaysGame = ({ onComplete, patientId }) => {
  const [sequence, setSequence] = useState([]);
  const [userSequence, setUserSequence] = useState([]);
  const [level, setLevel] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFlash, setCurrentFlash] = useState(null);
  const [gameStartTime, setGameStartTime] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [finalSequence, setFinalSequence] = useState([]);
  
  const colors = ['red', 'blue', 'green', 'yellow'];

  const startGame = () => {
    setSequence([]);
    setUserSequence([]);
    setLevel(1);
    setIsPlaying(true);
    setCurrentFlash(null);
    setGameStartTime(Date.now());
    setGameOver(false);
    setFinalSequence([]);
    generateSequence();
  };

  const generateSequence = () => {
    const newColor = colors[Math.floor(Math.random() * 4)];
    setSequence(prev => [...prev, newColor]);
  };

  const playSequence = async () => {
    setIsPlaying(false);
    for (const color of sequence) {
      setCurrentFlash(color);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setCurrentFlash(null);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    setIsPlaying(true);
  };

  const handleUserClick = (color) => {
    if (!isPlaying) return;
    
    const newUserSequence = [...userSequence, color];
    setUserSequence(newUserSequence);
    
    if (newUserSequence[newUserSequence.length - 1] !== sequence[newUserSequence.length - 1]) {
      // Game over - Calculate final score
      const levelsCompleted = level - 1;
      const baseScore = levelsCompleted * 8;
      const bonusScore = levelsCompleted >= 10 ? 4 : 0;
      const finalScore = Math.min(100, baseScore + bonusScore);
      
      setGameOver(true);
      setFinalSequence(sequence);
      setIsPlaying(false);
      onComplete({
        game: 'simon-says',
        level,
        levelsCompleted,
        score: finalScore,
        maxPossibleScore: 100,
        gameType: 'cognitive',
        time: Date.now() - gameStartTime,
        patientId: patientId
      });
    } else if (newUserSequence.length === sequence.length) {
      // Next level
      setLevel(prev => prev + 1);
      setUserSequence([]);
      generateSequence();
    }
  };

  useEffect(() => {
    if (isPlaying && sequence.length > 0 && userSequence.length === 0) {
      playSequence();
    }
  }, [sequence]);

  return { sequence, isPlaying, startGame, handleUserClick, level, currentFlash, gameOver, finalSequence };
};

export default SimonSaysGame;