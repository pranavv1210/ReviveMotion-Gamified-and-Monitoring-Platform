// // src/app/simon-test/page.jsx
// 'use client';
// import SimonSaysUI from '@/components/games/SimonSaysUI';
// import { use } from 'react';

// export default function SimonTestPage() {
//   const handleComplete = (data) => console.log('Game Over:', data);
//   return (
//     <div className="min-h-screen bg-white flex justify-center items-center">
//       <SimonSaysUI patientId="001" onComplete={handleComplete} />
//     </div>
//   );
// }
// src/app/simon-test/page.jsx
'use client';
import SimonSaysUI from '@/components/games/SimonSaysUI';

export default function SimonTestPage() {
  const handleComplete = (data) => console.log('Game Over:', data);
  return (
    <div className="min-h-screen bg-white flex justify-center items-center">
      <SimonSaysUI patientId="001" onComplete={handleComplete} />
    </div>
  );
}