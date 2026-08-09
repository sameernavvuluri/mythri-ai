'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { EmotionType } from '../../types';
import { Camera, Video, AlertCircle, Brain } from 'lucide-react';
import { soundFx } from '../../utils/audio';

/**
 * Real-time Ocular & Facial Landmarker Engine using MediaPipe Face Landmarker.
 * - Suppresses TFLite console.error logs to prevent Next.js dev overlay popups.
 * - Throttles React state updates so 60fps canvas loop never triggers "Maximum update depth exceeded".
 * - Computes EAR (Eye Aspect Ratio), blink rates, head pose (pitch/yaw/roll), and facial emotion classification.
 */

// Eye landmark indices for EAR (Eye Aspect Ratio) blink detection
const LEFT_EYE_TOP = 159;
const LEFT_EYE_BOTTOM = 145;
const LEFT_EYE_OUTER = 33;
const LEFT_EYE_INNER = 133;
const RIGHT_EYE_TOP = 386;
const RIGHT_EYE_BOTTOM = 374;
const RIGHT_EYE_OUTER = 263;
const RIGHT_EYE_INNER = 362;

// Mouth landmarks for expression analysis
const UPPER_LIP = 13;
const LOWER_LIP = 14;
const LEFT_MOUTH = 61;
const RIGHT_MOUTH = 291;

// Eyebrow landmarks
const LEFT_BROW_INNER = 107;
const RIGHT_BROW_INNER = 336;

// Pose landmarks
const NOSE_TIP = 1;
const CHIN = 152;
const FOREHEAD = 10;

// Face contours
const FACE_OVAL = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109,10];
const LEFT_EYE_CONTOUR = [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,33];
const RIGHT_EYE_CONTOUR = [263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466,263];
const LIPS_CONTOUR = [61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185,61];

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export const CameraFeed = () => {
  const { activeAstronaut, updateAstronautEmotion, updateAstronautMetrics } = useTelemetry();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [feedSource, setFeedSource] = useState<'webcam' | 'sample'>('webcam');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [detectedEmotion, setDetectedEmotion] = useState<EmotionType>('Neutral');
  const [confidence, setConfidence] = useState<number>(88);
  const [blinkCount, setBlinkCount] = useState<number>(14);
  const [faceDetected, setFaceDetected] = useState<boolean>(false);
  const [landmarkerReady, setLandmarkerReady] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(0);

  // Use Refs for state tracking in 60fps render loop to prevent re-render cascades
  const faceDetectedRef = useRef<boolean>(false);
  const landmarkerRef = useRef<any>(null);
  const blinkCounterRef = useRef<number>(0);
  const eyeClosedRef = useRef<boolean>(false);
  const frameCountRef = useRef<number>(0);
  const fpsTimerRef = useRef<number>(typeof Date !== 'undefined' ? Date.now() : 0);

  // Keep telemetry functions in ref to avoid re-triggering renderLoop effect
  const telemetryRef = useRef({ activeAstronaut, updateAstronautEmotion, updateAstronautMetrics });
  useEffect(() => {
    telemetryRef.current = { activeAstronaut, updateAstronautEmotion, updateAstronautMetrics };
  }, [activeAstronaut, updateAstronautEmotion, updateAstronautMetrics]);

  const emotionList: EmotionType[] = [
    'Happy', 'Neutral', 'Stress', 'Anxiety', 'Fear',
    'Fatigue', 'Confusion', 'Loneliness', 'Anger', 'Sadness',
  ];

  // ─── Filter TFLite console.error log spam from MediaPipe ───
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const originalConsoleError = console.error;

    console.error = (...args: any[]) => {
      const msg = args[0] ? String(args[0]) : '';
      if (
        msg.includes('INFO: Created TensorFlow Lite') ||
        msg.includes('XNNPACK delegate') ||
        msg.includes('created tflite')
      ) {
        // Log as debug info instead of error to prevent Next.js dev overlay trigger
        console.debug('[MediaPipe TFLite Delegate]', ...args);
        return;
      }
      originalConsoleError.apply(console, args);
    };

    return () => {
      console.error = originalConsoleError;
    };
  }, []);

  // Initialize MediaPipe Face Landmarker
  useEffect(() => {
    let cancelled = false;

    async function initLandmarker() {
      try {
        const vision = await import('@mediapipe/tasks-vision');
        const { FaceLandmarker, FilesetResolver } = vision;

        const filesetResolver = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        const faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        });

        if (!cancelled) {
          landmarkerRef.current = faceLandmarker;
          setLandmarkerReady(true);
        }
      } catch (err) {
        console.warn('[Mythri Vision] MediaPipe init warning (using simulation mode):', err);
        if (!cancelled) {
          setLandmarkerReady(false);
        }
      }
    }

    initLandmarker();

    return () => {
      cancelled = true;
      if (landmarkerRef.current) {
        try { landmarkerRef.current.close(); } catch { /* ignore */ }
        landmarkerRef.current = null;
      }
    };
  }, []);

  // Initialize webcam or sample video stream
  useEffect(() => {
    let stream: MediaStream | null = null;

    if (feedSource === 'webcam') {
      setCameraError(null);
      navigator.mediaDevices
        ?.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play().catch(() => {});
          }
        })
        .catch((err) => {
          console.warn('Webcam access error:', err);
          setCameraError('Camera access denied or unavailable. Switching to demo feed.');
          setFeedSource('sample');
        });
    } else {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        if (activeAstronaut.sampleVideoUrl) {
          videoRef.current.src = activeAstronaut.sampleVideoUrl;
          videoRef.current.crossOrigin = 'anonymous';
          videoRef.current.loop = true;
          videoRef.current.muted = true;
          videoRef.current.play().catch(() => {});
        }
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [feedSource, activeAstronaut.sampleVideoUrl]);

  // Emotion classifier based on facial blendshapes & landmarks
  const analyzeEmotion = useCallback((landmarks: any[], blendshapes?: any[]): { emotion: EmotionType; conf: number } => {
    if (!landmarks || landmarks.length < 468) {
      return { emotion: 'Neutral', conf: 75 };
    }

    if (blendshapes && blendshapes.length > 0) {
      const bs = blendshapes[0]?.categories || [];
      const getBS = (name: string) => bs.find((b: any) => b.categoryName === name)?.score || 0;

      const jawOpen = getBS('jawOpen');
      const mouthSmileL = getBS('mouthSmileLeft');
      const mouthSmileR = getBS('mouthSmileRight');
      const mouthFrownL = getBS('mouthFrownLeft');
      const mouthFrownR = getBS('mouthFrownRight');
      const browDownL = getBS('browDownLeft');
      const browDownR = getBS('browDownRight');
      const browInnerUp = getBS('browInnerUp');
      const eyeSquintL = getBS('eyeSquintLeft');
      const eyeSquintR = getBS('eyeSquintRight');
      const eyeWideL = getBS('eyeWideLeft');
      const eyeWideR = getBS('eyeWideRight');

      const smileScore = (mouthSmileL + mouthSmileR) / 2;
      const frownScore = (mouthFrownL + mouthFrownR) / 2;
      const browDown = (browDownL + browDownR) / 2;
      const eyeWide = (eyeWideL + eyeWideR) / 2;
      const eyeSquint = (eyeSquintL + eyeSquintR) / 2;

      if (smileScore > 0.35 && frownScore < 0.15) {
        return { emotion: 'Happy', conf: Math.min(98, Math.round(65 + smileScore * 35)) };
      }
      if (eyeWide > 0.35 && browInnerUp > 0.25) {
        return { emotion: 'Fear', conf: Math.min(95, Math.round(55 + eyeWide * 40)) };
      }
      if (browDown > 0.3 && frownScore > 0.2) {
        return { emotion: 'Anger', conf: Math.min(92, Math.round(55 + browDown * 35)) };
      }
      if (frownScore > 0.25 && smileScore < 0.1) {
        return { emotion: 'Sadness', conf: Math.min(90, Math.round(50 + frownScore * 40)) };
      }
      if (browDown > 0.2 && eyeSquint > 0.3) {
        return { emotion: 'Stress', conf: Math.min(90, Math.round(50 + browDown * 35)) };
      }
      if (browInnerUp > 0.35 && jawOpen > 0.15) {
        return { emotion: 'Anxiety', conf: Math.min(88, Math.round(50 + browInnerUp * 30)) };
      }
      if (eyeSquint > 0.35 && smileScore < 0.1) {
        return { emotion: 'Fatigue', conf: Math.min(88, Math.round(55 + eyeSquint * 30)) };
      }
      if (browInnerUp > 0.2 && browDown < 0.1 && jawOpen > 0.1) {
        return { emotion: 'Confusion', conf: Math.min(85, Math.round(45 + browInnerUp * 30)) };
      }

      return { emotion: 'Neutral', conf: Math.round(72 + (1 - smileScore - frownScore) * 20) };
    }

    const mouthOpen = dist(landmarks[UPPER_LIP], landmarks[LOWER_LIP]);
    const mouthWidth = dist(landmarks[LEFT_MOUTH], landmarks[RIGHT_MOUTH]);
    const mouthRatio = mouthOpen / (mouthWidth + 0.001);

    if (mouthRatio > 0.35) {
      return { emotion: 'Happy', conf: 82 };
    }
    return { emotion: 'Neutral', conf: 80 };
  }, []);

  // Main rendering loop (Runs on requestAnimationFrame - Zero React state setters per frame)
  useEffect(() => {
    if (!landmarkerReady) return;

    let animId: number;
    let lastAnalysisTime = Date.now();
    const ANALYSIS_INTERVAL_MS = 600; // Update React state & telemetry every 600ms

    const renderLoop = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!canvas || !video || video.readyState < 2) {
        animId = requestAnimationFrame(renderLoop);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animId = requestAnimationFrame(renderLoop);
        return;
      }

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const now = Date.now();

      // FPS tracking (updates state only once per sec)
      frameCountRef.current++;
      if (now - fpsTimerRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        fpsTimerRef.current = now;
      }

      // ─── MEDIAPIPE FACE DETECTION & MESH DRAWING ───
      if (landmarkerRef.current && video.videoWidth > 0) {
        try {
          const results = landmarkerRef.current.detectForVideo(video, now);

          if (results && results.faceLandmarks && results.faceLandmarks.length > 0) {
            const landmarks = results.faceLandmarks[0];

            // Only update boolean state if it actually changed to prevent render loops
            if (!faceDetectedRef.current) {
              faceDetectedRef.current = true;
              setFaceDetected(true);
            }

            const w = canvas.width;
            const h = canvas.height;

            // Draw Face Mesh Lines
            ctx.strokeStyle = 'rgba(0, 243, 255, 0.25)';
            ctx.lineWidth = 0.5;

            // Draw Face Oval
            ctx.beginPath();
            FACE_OVAL.forEach((idx, i) => {
              const pt = landmarks[idx];
              if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
              else ctx.lineTo(pt.x * w, pt.y * h);
            });
            ctx.strokeStyle = 'rgba(0, 243, 255, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Draw Left Eye
            ctx.beginPath();
            LEFT_EYE_CONTOUR.forEach((idx, i) => {
              const pt = landmarks[idx];
              if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
              else ctx.lineTo(pt.x * w, pt.y * h);
            });
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Draw Right Eye
            ctx.beginPath();
            RIGHT_EYE_CONTOUR.forEach((idx, i) => {
              const pt = landmarks[idx];
              if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
              else ctx.lineTo(pt.x * w, pt.y * h);
            });
            ctx.stroke();

            // Draw Lips
            ctx.beginPath();
            LIPS_CONTOUR.forEach((idx, i) => {
              const pt = landmarks[idx];
              if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
              else ctx.lineTo(pt.x * w, pt.y * h);
            });
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Draw Landmark Points
            ctx.fillStyle = 'rgba(0, 243, 255, 0.4)';
            for (let i = 0; i < landmarks.length; i += 2) {
              const pt = landmarks[i];
              ctx.fillRect(pt.x * w - 0.5, pt.y * h - 0.5, 1.5, 1.5);
            }

            // Key Landmark Dots
            ctx.fillStyle = '#00f3ff';
            [NOSE_TIP, CHIN, FOREHEAD, LEFT_EYE_OUTER, RIGHT_EYE_OUTER, LEFT_MOUTH, RIGHT_MOUTH].forEach((idx) => {
              const pt = landmarks[idx];
              ctx.beginPath();
              ctx.arc(pt.x * w, pt.y * h, 2.5, 0, 2 * Math.PI);
              ctx.fill();
            });

            // ── Blink Detection via EAR ──
            const leftEAR = dist(landmarks[LEFT_EYE_TOP], landmarks[LEFT_EYE_BOTTOM]) /
              (dist(landmarks[LEFT_EYE_OUTER], landmarks[LEFT_EYE_INNER]) + 0.001);
            const rightEAR = dist(landmarks[RIGHT_EYE_TOP], landmarks[RIGHT_EYE_BOTTOM]) /
              (dist(landmarks[RIGHT_EYE_OUTER], landmarks[RIGHT_EYE_INNER]) + 0.001);
            const avgEAR = (leftEAR + rightEAR) / 2;

            if (avgEAR < 0.21) {
              if (!eyeClosedRef.current) {
                eyeClosedRef.current = true;
                blinkCounterRef.current++;
              }
            } else {
              eyeClosedRef.current = false;
            }

            // ── Head Pose ──
            const noseTip = landmarks[NOSE_TIP];
            const yaw = Math.round((noseTip.x - 0.5) * 60);
            const pitch = Math.round((noseTip.y - 0.45) * 60);
            const roll = Math.round(Math.atan2(
              landmarks[RIGHT_EYE_OUTER].y - landmarks[LEFT_EYE_OUTER].y,
              landmarks[RIGHT_EYE_OUTER].x - landmarks[LEFT_EYE_OUTER].x
            ) * (180 / Math.PI));

            // Bounding Box Overlay
            const bboxMinX = Math.min(...landmarks.map((l: any) => l.x)) * w;
            const bboxMinY = Math.min(...landmarks.map((l: any) => l.y)) * h;
            const bboxMaxX = Math.max(...landmarks.map((l: any) => l.x)) * w;
            const bboxMaxY = Math.max(...landmarks.map((l: any) => l.y)) * h;

            const x1 = bboxMinX - 10, y1 = bboxMinY - 15;
            const x2 = bboxMaxX + 10, y2 = bboxMaxY + 10;
            const bl = 14;

            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x1, y1 + bl); ctx.lineTo(x1, y1); ctx.lineTo(x1 + bl, y1); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x2 - bl, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + bl); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x1, y2 - bl); ctx.lineTo(x1, y2); ctx.lineTo(x1 + bl, y2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x2 - bl, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - bl); ctx.stroke();

            ctx.fillStyle = '#00f3ff';
            ctx.font = '10px monospace';
            ctx.fillText(`EAR: ${avgEAR.toFixed(3)} | BLINKS: ${blinkCounterRef.current} | POSE: P${pitch}° Y${yaw}°`, x1, y2 + 18);

            // ── THROTTLED REACT STATE UPDATES (Runs only once per 600ms) ──
            if (now - lastAnalysisTime > ANALYSIS_INTERVAL_MS) {
              lastAnalysisTime = now;

              const { emotion, conf } = analyzeEmotion(landmarks, results.faceBlendshapes);

              setDetectedEmotion(emotion);
              setConfidence(conf);
              setBlinkCount(blinkCounterRef.current);

              const currentBlinks = blinkCounterRef.current;
              const eyeStrain = Math.min(100, Math.round((avgEAR < 0.25 ? 40 : 10) + (currentBlinks > 25 ? 30 : 0)));
              const isCorrectPose = Math.abs(pitch) < 15 && Math.abs(yaw) < 15 && Math.abs(roll) < 10;
              const fatigueLevel = Math.min(100, Math.round((emotion === 'Fatigue' ? 50 : 10) + (eyeStrain > 40 ? 20 : 0)));
              const alertnessScore = Math.max(0, 100 - fatigueLevel);

              const { activeAstronaut: currentAst, updateAstronautEmotion: upEmo, updateAstronautMetrics: upMet } = telemetryRef.current;
              upEmo(currentAst.id, emotion, conf);
              upMet(currentAst.id, {
                blinkRate: currentBlinks,
                eyeStrainScore: eyeStrain,
                fatigueLevel,
                alertnessScore,
                headPose: { pitch, yaw, roll, isCorrect: isCorrectPose },
              });
            }

          } else {
            if (faceDetectedRef.current) {
              faceDetectedRef.current = false;
              setFaceDetected(false);
            }

            ctx.fillStyle = 'rgba(5, 8, 20, 0.7)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#f59e0b';
            ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('⚠ AWAITING FACE LOCK IN OPTICAL FEED', canvas.width / 2, canvas.height / 2);
            ctx.textAlign = 'start';
          }
        } catch {
          // Silently handle transient detection frame glitches
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    renderLoop();
    return () => cancelAnimationFrame(animId);
  }, [landmarkerReady, analyzeEmotion]);

  return (
    <div className="space-y-4">
      {/* Video Stream Container */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-cyan-500/40 shadow-[0_0_30px_rgba(0,243,255,0.15)] aspect-video flex items-center justify-center">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Top Video HUD Info */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-cyan-500/30">
            <span className={`w-2.5 h-2.5 rounded-full ${faceDetected ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
            <span className="text-xs font-mono text-cyan-300 font-bold uppercase">
              {faceDetected ? 'FACE MESH LOCKED' : 'SCANNING'} • {activeAstronaut.callsign} • {fps} FPS
            </span>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            {landmarkerReady && (
              <span className="px-2 py-1 rounded-md bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono font-bold">
                MEDIAPIPE ACTIVE
              </span>
            )}
            <button
              onClick={() => {
                soundFx.playClick();
                setFeedSource(feedSource === 'webcam' ? 'sample' : 'webcam');
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900/90 text-cyan-400 hover:text-cyan-200 border border-cyan-500/40 text-xs font-mono font-bold transition-all shadow-md"
            >
              {feedSource === 'webcam' ? <Video className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
              {feedSource === 'webcam' ? 'Demo Feed' : 'Live Camera'}
            </button>
          </div>
        </div>

        {/* Bottom Video HUD Overlay - Emotion & Confidence */}
        <div className="absolute bottom-3 left-3 right-3 bg-slate-950/85 backdrop-blur-md p-3 rounded-xl border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg border ${faceDetected ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-400' : 'bg-amber-950/80 border-amber-500/50 text-amber-400'}`}>
              <Brain className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-mono uppercase">
                {faceDetected ? 'REAL-TIME FACIAL EMOTION CLASSIFICATION' : 'POSITION FACE IN OPTICAL FEED'}
              </div>
              <div className="text-base font-extrabold text-cyan-200 font-mono flex items-center gap-2">
                {detectedEmotion}
                <span className="text-xs text-cyan-400 font-normal">({confidence}% conf)</span>
                <span className="text-xs text-slate-500 font-normal">| Blinks: {blinkCount}</span>
              </div>
            </div>
          </div>

          {/* Emotion Badges */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
            {emotionList.slice(0, 6).map((e) => (
              <span
                key={e}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition-all ${
                  detectedEmotion === e
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(0,243,255,0.6)]'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-800'
                }`}
              >
                {e}
              </span>
            ))}
          </div>
        </div>
      </div>

      {cameraError && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-mono">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}
    </div>
  );
};
