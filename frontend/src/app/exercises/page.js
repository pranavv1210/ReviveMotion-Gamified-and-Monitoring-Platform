'use client';
import { useEffect, useRef, useState, useMemo } from 'react';

export default function ExercisePage() {
  const REP_TARGET = 10;
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [open, setOpen] = useState(true);
  const [progress, setProgress] = useState(0);
  const [reps, setReps] = useState({ armRaise: { left: 0, right: 0 }, shoulderRotation: { left: 0, right: 0 } });
  const [currentExercise, setCurrentExercise] = useState('armRaise');
  const [currentSide, setCurrentSide] = useState('left');
  const [detector, setDetector] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [webcamError, setWebcamError] = useState('');
  const [scriptsLoaded, setScriptsLoaded] = useState(false);
  const accuracyRef = useRef({ sum: 0, count: 0 });
  const isDetecting = useRef(false);
  const exercisePhase = useRef('down');
  const repsRef = useRef(reps);
  const exerciseRef = useRef(currentExercise);
  const sideRef = useRef(currentSide);

  useEffect(() => { repsRef.current = reps; }, [reps]);
  useEffect(() => { exerciseRef.current = currentExercise; }, [currentExercise]);
  useEffect(() => { sideRef.current = currentSide; }, [currentSide]);

  useEffect(() => {
    const loadScript = (src) => new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) return resolve();
        const script = document.createElement('script');
        script.src = src; script.async = true;
        script.onload = () => resolve(script);
        script.onerror = () => reject(new Error(`Script load error for ${src}`));
        document.head.appendChild(script);
    });
    const loadAllScripts = async () => {
        try {
            await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs');
            await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection');
            setScriptsLoaded(true);
        } catch (error) { console.error("Failed to load scripts:", error); }
    };
    loadAllScripts();
  }, []);

  const startWebcamAndLoadModel = async () => {
    if (isStarting || !scriptsLoaded) return;
    setIsStarting(true);
    setWebcamError('');
    try {
      const modelPromise = window.poseDetection.createDetector(window.poseDetection.SupportedModels.MoveNet, { modelType: window.poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING });
      const streamPromise = navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' } });
      const [loadedDetector, mediaStream] = await Promise.all([modelPromise, streamPromise]);
      setDetector(loadedDetector);
      setStream(mediaStream);
      if (videoRef.current) { videoRef.current.srcObject = mediaStream; }
      setOpen(false);
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.message.includes('Permission denied')) {
        setWebcamError('Webcam permission was denied. Please allow camera access in your browser settings and try again.');
      } else {
        setWebcamError('Failed to start webcam. Please ensure it is not in use and try again.');
      }
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => { return () => { if (stream) { stream.getTracks().forEach((track) => track.stop()); } }; }, [stream]);

  useEffect(() => {
    if (!detector || !stream) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const detectAndScore = async () => {
      if (isDetecting.current) {
        animationFrameId = requestAnimationFrame(detectAndScore);
        return;
      }
      isDetecting.current = true;

      if (video.readyState >= 2) {
        if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const poses = await detector.estimatePoses(video);
        let activeScore = 0;

        if (poses.length > 0) {
          const { keypoints } = poses[0];
          const leftShoulder = keypoints.find((k) => k.name === 'left_shoulder');
          const leftElbow = keypoints.find((k) => k.name === 'left_elbow');
          const leftWrist = keypoints.find((k) => k.name === 'left_wrist');
          const rightShoulder = keypoints.find((k) => k.name === 'right_shoulder');
          const rightElbow = keypoints.find((k) => k.name === 'right_elbow');
          const rightWrist = keypoints.find((k) => k.name === 'right_wrist');
          const shoulder = sideRef.current === 'left' ? leftShoulder : rightShoulder;
          const elbow = sideRef.current === 'left' ? leftElbow : rightElbow;
          const wrist = sideRef.current === 'left' ? leftWrist : rightWrist;

          if (shoulder?.score > 0.3 && elbow?.score > 0.3 && wrist?.score > 0.3) {
            const raiseScore = Math.min(100, Math.max(0, ((shoulder.y - wrist.y) / (canvas.height * 0.4)) * 100));
            const forearmLength = Math.sqrt(Math.pow(wrist.x - elbow.x, 2) + Math.pow(wrist.y - elbow.y, 2));
            const horizontalDist = Math.abs(wrist.x - elbow.x);
            const rotationScore = Math.min(100, Math.max(0, (horizontalDist / (forearmLength * 0.95)) * 100));
            activeScore = exerciseRef.current === 'armRaise' ? raiseScore : rotationScore;
            
            const REP_THRESHOLD_HIGH = 95;
            const REP_THRESHOLD_LOW = 20;
            const currentReps = repsRef.current[exerciseRef.current][sideRef.current];

            if (currentReps < REP_TARGET && activeScore >= REP_THRESHOLD_HIGH && exercisePhase.current === 'down') {
              setReps(prev => ({ ...prev, [exerciseRef.current]: { ...prev[exerciseRef.current], [sideRef.current]: prev[exerciseRef.current][sideRef.current] + 1 } }));
              exercisePhase.current = 'up';
            } else if (activeScore < REP_THRESHOLD_LOW) {
              exercisePhase.current = 'down';
            }

            const formAccuracy = Math.round(((shoulder.score + elbow.score + wrist.score) / 3) * 100);
            if (activeScore > 90) { accuracyRef.current.sum += formAccuracy; accuracyRef.current.count += 1; }
            
            const scoreColor = activeScore > 50 ? '#22c55e' : '#ef4444';
            ctx.strokeStyle = scoreColor; ctx.fillStyle = scoreColor; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(shoulder.x, shoulder.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(wrist.x, wrist.y); ctx.stroke();
            keypoints.forEach((kp) => { if (kp.score > 0.3) { ctx.beginPath(); ctx.arc(kp.x, kp.y, 5, 0, 2 * Math.PI); ctx.fill(); }});
          }
        }
        setProgress(activeScore > 10 ? activeScore : 0);
      }
      isDetecting.current = false;
      animationFrameId = requestAnimationFrame(detectAndScore);
    };

    const startDetection = () => { video.play().catch(console.error); detectAndScore(); };
    video.addEventListener('loadeddata', startDetection);
    return () => { video.removeEventListener('loadeddata', startDetection); cancelAnimationFrame(animationFrameId); };
  }, [detector, stream]);

  const handleExerciseChange = (exercise) => { setCurrentExercise(exercise); setProgress(0); };
  const handleSideChange = (side) => { setCurrentSide(side); setProgress(0); };

  const allQuestsComplete = useMemo(() =>
    Object.values(reps).every(sides => Object.values(sides).every(count => count >= REP_TARGET)),
  [reps]);

  useEffect(() => {
      if (allQuestsComplete) {
          const exerciseData = {
              reps,
              avgAccuracy: accuracyRef.current.count > 0 ? accuracyRef.current.sum / accuracyRef.current.count : 0
          };
          localStorage.setItem('exerciseData', JSON.stringify(exerciseData));
          setTimeout(() => {
              window.location.href = '/patient-dashboard';
          }, 2000);
      }
  }, [allQuestsComplete, reps]);

  const isCurrentQuestComplete = reps[currentExercise][currentSide] >= REP_TARGET;

  const getPendingQuests = () => {
    const pending = [];
    if (reps.armRaise.left < REP_TARGET) pending.push('Arm Raise (Left)');
    if (reps.armRaise.right < REP_TARGET) pending.push('Arm Raise (Right)');
    if (reps.shoulderRotation.left < REP_TARGET) pending.push('Shoulder Rotation (Left)');
    if (reps.shoulderRotation.right < REP_TARGET) pending.push('Shoulder Rotation (Right)');
    return pending;
  };

  return (
    <>
        <style>{`
            body { font-family: 'Inter', 'Noto Sans', sans-serif; background-color: #f8fafb; margin: 0; }
            .font-bold { font-weight: 700; }
            .text-center { text-align: center; }
            .text-green { color: #22c55e; }
            .text-red { color: #ef4444; }
            .text-blue { color: #3b82f6; }
            .mt-4 { margin-top: 1rem; }
            .my-4 { margin-top: 1rem; margin-bottom: 1rem; }
            .full-width { width: 100%; }
            .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e8edf3; padding: 0.75rem 2.5rem; background-color: white; }
            .header-logo { display: flex; align-items: center; gap: 1rem; }
            .header-logo-icon { width: 2rem; height: 2rem; color: #2563eb; }
            .header-logo-text { font-size: 1.25rem; font-weight: 700; }
            .main-container { padding: 1.5rem; }
            .main-grid { display: flex; flex-direction: column; gap: 1.5rem; }
            @media (min-width: 1024px) { .main-grid { flex-direction: row; } }
            .video-main-column { flex-grow: 1; flex-basis: 66.66%; }
            .controls-side-column { flex-basis: 33.33%; display: flex; flex-direction: column; gap: 1.5rem; }
            .video-container { background-color: black; border-radius: 0.75rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); width: 100%; aspect-ratio: 4 / 3; position: relative; }
            .video-feed, .video-canvas { width: 100%; height: 100%; object-fit: contain; border-radius: 0.75rem; position: absolute; top: 0; left: 0; }
            .video-overlay { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-around; padding: 1rem; background: linear-gradient(to bottom, rgba(0,0,0,0.6), transparent); border-top-left-radius: 0.75rem; border-top-right-radius: 0.75rem; }
            .overlay-metric { display: flex; align-items: center; gap: 0.75rem; color: white; font-size: 1.25rem; text-shadow: 1px 1px 3px rgba(0,0,0,0.7); }
            .overlay-metric span:first-child { font-weight: 600; }
            .card { background-color: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1); }
            .card-title { font-size: 1.25rem; font-weight: 700; margin-bottom: 0.75rem; }
            .control-group { margin-bottom: 1rem; }
            .control-label { font-weight: 600; margin-bottom: 0.5rem; }
            .button-group { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
            .button-group button { padding: 0.5rem; border-radius: 0.5rem; font-weight: 600; border: none; cursor: pointer; background-color: #e2e8f0; }
            .button-group button.active { background-color: #2563eb; color: white; }
            .button-group button.active-side { background-color: #dbeafe; color: #1e40af; border: 2px solid #3b82f6; }
            .button { width: 100%; border: none; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; }
            .button-primary { background-color: #2563eb; color: white; }
            .button-secondary { background-color: #e5e7eb; color: #374151; }
            .modal-backdrop { position: fixed; inset: 0; background-color: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
            .modal-content { background-color: white; padding: 2rem; border-radius: 0.75rem; text-align: center; }
            .modal-title { font-size: 1.5rem; font-weight: 700; }
            .spinner { animation: spin 1s linear infinite; width: 1.25rem; height: 1.25rem; border-radius: 50%; border: 2px solid white; border-top-color: transparent; }
            @keyframes spin { to { transform: rotate(360deg); } }
            .status-list { list-style-type: none; padding: 0; margin-top: 0.5rem; }
            .status-list li { color: #4b5563; }
        `}</style>
        <header className="header">
            <div className="header-logo">
                <div className="header-logo-icon">
                    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor"></path></svg>
                </div>
                <h2 className="header-logo-text">Recovery Hub</h2>
            </div>
        </header>
        <main className="main-container">
            <div className="main-grid">
                <div className="video-main-column">
                    <div className="video-container">
                        <video ref={videoRef} autoPlay muted playsInline className="video-feed" />
                        <canvas ref={canvasRef} className="video-canvas" />
                        <div className="video-overlay">
                            <div className="overlay-metric">
                                <span>Accuracy:</span>
                                <span className={`font-bold ${progress > 50 ? 'text-green' : 'text-red'}`}>{Math.round(progress)}%</span>
                            </div>
                            <div className="overlay-metric">
                                <span>Reps:</span>
                                <span className="font-bold text-blue">{reps[currentExercise][currentSide]} / {REP_TARGET}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="controls-side-column">
                    <div className="card">
                        <h3 className="card-title">Assigned Quests</h3>
                        <div className="control-group">
                            <h4 className="control-label">Select Exercise</h4>
                            <div className="button-group">
                            <button onClick={() => handleExerciseChange('armRaise')} className={currentExercise === 'armRaise' ? 'active' : ''}>Arm Raise</button>
                            <button onClick={() => handleExerciseChange('shoulderRotation')} className={currentExercise === 'shoulderRotation' ? 'active' : ''}>Shoulder Rotation</button>
                            </div>
                        </div>
                        <div className="control-group">
                            <h4 className="control-label">Select Side</h4>
                            <div className="button-group">
                            <button onClick={() => handleSideChange('left')} className={currentSide === 'left' ? 'active-side' : ''}>Left</button>
                            <button onClick={() => handleSideChange('right')} className={currentSide === 'right' ? 'active-side' : ''}>Right</button>
                            </div>
                        </div>
                         {isCurrentQuestComplete && (
                             <div className="text-center">
                                <p className="text-green font-bold">Task Complete! Select another quest.</p>
                            </div>
                        )}
                    </div>

                    {!allQuestsComplete && getPendingQuests().length > 0 && (
                        <div className="card">
                            <h3 className="card-title">Pending Quests</h3>
                            <ul className="status-list">
                                {getPendingQuests().map(quest => <li key={quest}>- {quest}</li>)}
                            </ul>
                        </div>
                    )}
                    
                    {allQuestsComplete && (
                        <div className="card text-center">
                            <p className="text-green font-bold">All exercises complete! Redirecting...</p>
                        </div>
                    )}
                     <a href="/patient-dashboard" className="button button-secondary full-width" style={{textDecoration: 'none', textAlign: 'center'}}>Back to Main Menu</a>
                </div>

                {open && (
                    <div className="modal-backdrop">
                    <div className="modal-content">
                        <h2 className="modal-title">Welcome!</h2>
                        {webcamError ? <p className="text-red my-4">{webcamError}</p> : <p>Allow webcam access to start your quest.</p>}
                        <button onClick={startWebcamAndLoadModel} disabled={isStarting || !scriptsLoaded} className="button button-primary full-width mt-4">
                            {isStarting ? <div className="spinner"></div> : !scriptsLoaded ? 'Loading Models...' : 'Allow Webcam'}
                        </button>
                    </div>
                    </div>
                )}
            </div>
        </main>
    </>
  );
};

