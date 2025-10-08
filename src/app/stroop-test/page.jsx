'use client';
import StroopTestUI from '@/components/games/StroopTestUI';

export default function StroopTestPage() {
  const handleComplete = (data) => console.log('Game Over:', data);
  return (
    <div className="min-h-screen bg-white flex justify-center items-center">
      <StroopTestUI patientId="001" onComplete={handleComplete} />
    </div>
  );
}