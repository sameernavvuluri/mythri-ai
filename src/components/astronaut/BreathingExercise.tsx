'use client';

import React, { useState, useEffect } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { Wind, X, CheckCircle2 } from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const BreathingExercise = () => {
  const { isBreathingActive, setBreathingActive } = useTelemetry();

  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cycleCount, setCycleCount] = useState(0);

  useEffect(() => {
    if (!isBreathingActive) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Phase transitions: Inhale (4s) -> Hold (7s) -> Exhale (8s)
        if (phase === 'Inhale') {
          setPhase('Hold');
          return 7;
        } else if (phase === 'Hold') {
          setPhase('Exhale');
          return 8;
        } else {
          setPhase('Inhale');
          setCycleCount((c) => c + 1);
          return 4;
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBreathingActive, phase]);

  if (!isBreathingActive) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-2xl flex items-center justify-center p-4">
      <div className="relative max-w-md w-full bg-slate-900 border border-cyan-500/50 rounded-3xl p-8 text-center shadow-[0_0_50px_rgba(0,243,255,0.2)]">
        <button
          onClick={() => {
            soundFx.playClick();
            setBreathingActive(false);
          }}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center justify-center gap-2 text-cyan-400 font-mono font-bold text-sm mb-2">
          <Wind className="w-5 h-5 animate-pulse" />
          <span>MYTHRI GUIDED RESPIRATORY CALIBRATION</span>
        </div>

        <p className="text-xs text-slate-400 font-mono mb-8">
          Follow the expanding visual sphere to lower heart rate and reduce cognitive stress.
        </p>

        {/* Animated Expanding Breathing Circle */}
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center my-6">
          <div
            className={`absolute inset-0 rounded-full border-2 border-cyan-400/80 transition-all duration-1000 flex items-center justify-center ${
              phase === 'Inhale'
                ? 'scale-125 bg-cyan-500/20 shadow-[0_0_40px_rgba(0,243,255,0.4)]'
                : phase === 'Hold'
                ? 'scale-125 bg-blue-500/20 shadow-[0_0_40px_rgba(59,130,246,0.4)]'
                : 'scale-75 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
            }`}
          />
          <div className="relative z-10 text-center">
            <div className="text-3xl font-extrabold font-mono text-cyan-300 uppercase tracking-widest">
              {phase}
            </div>
            <div className="text-5xl font-extrabold font-mono text-white mt-1">{secondsLeft}s</div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Completed Cycles: {cycleCount} / 3</span>
          <button
            onClick={() => {
              soundFx.playClick();
              setBreathingActive(false);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            Finish Session
          </button>
        </div>
      </div>
    </div>
  );
};
