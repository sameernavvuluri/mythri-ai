'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { Activity, Heart, Eye, Moon, AlertTriangle, Compass, ShieldCheck, Zap, Droplet } from 'lucide-react';

export const HealthIndicators = () => {
  const { activeAstronaut } = useTelemetry();
  const { metrics, healthScore } = activeAstronaut;

  const getStatusColor = (value: number, thresholdYellow = 40, thresholdRed = 70) => {
    if (value >= thresholdRed) return { bg: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/50', label: 'RED' };
    if (value >= thresholdYellow) return { bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/50', label: 'YELLOW' };
    return { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/50', label: 'GREEN' };
  };

  const getHealthScoreColor = (score: number) => {
    if (score < 70) return 'from-red-500 to-rose-600 text-red-300';
    if (score < 85) return 'from-amber-500 to-yellow-600 text-amber-300';
    return 'from-cyan-400 to-emerald-400 text-cyan-300';
  };

  const eyeStrainStatus = getStatusColor(metrics.eyeStrainScore);
  const fatigueStatus = getStatusColor(metrics.fatigueLevel);
  const sleepStatus = getStatusColor(metrics.sleepDeprivationScore);
  const pallorStatus = getStatusColor(metrics.pallorScore);

  return (
    <HUDFrame title="PHYSICAL HEALTH & VITAL TELEMETRY" glowColor="cyan">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Health Index Overall Card */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-cyan-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Overall Readiness</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="my-2">
            <div className={`text-3xl font-extrabold font-mono bg-clip-text text-transparent bg-gradient-to-r ${getHealthScoreColor(healthScore)}`}>
              {healthScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${healthScore}%` }}
              />
            </div>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Vitals Nominal
          </span>
        </div>

        {/* Heart Rate & SpO2 */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Cardiovascular</span>
            <Heart className="w-4 h-4 text-rose-400 animate-pulse" />
          </div>
          <div className="my-2 flex items-baseline justify-between">
            <div>
              <div className="text-2xl font-bold font-mono text-rose-300">
                {metrics.heartRate} <span className="text-xs text-slate-400">BPM</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">BP: {metrics.bloodPressure}</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold font-mono text-cyan-300">{metrics.oxygenSaturation}%</div>
              <div className="text-[10px] font-mono text-slate-400">SpO2 Oxygen</div>
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Simulated ECG Stream OK</span>
        </div>

        {/* Eye Strain & Blink Rate */}
        <div className={`bg-slate-950/70 p-4 rounded-xl border ${eyeStrainStatus.border} flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Eye Strain & Blinks</span>
            <Eye className={`w-4 h-4 ${eyeStrainStatus.text}`} />
          </div>
          <div className="my-2">
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold font-mono text-slate-200">{metrics.eyeStrainScore}%</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${eyeStrainStatus.bg} text-slate-950`}>
                {eyeStrainStatus.label}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1">
              Blink Rate: <span className="text-cyan-300 font-bold">{metrics.blinkRate}</span> blinks/min
            </div>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div className={`h-full ${eyeStrainStatus.bg}`} style={{ width: `${metrics.eyeStrainScore}%` }} />
          </div>
        </div>

        {/* Sleep Deprivation & Fatigue */}
        <div className={`bg-slate-950/70 p-4 rounded-xl border ${fatigueStatus.border} flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Fatigue & Sleep</span>
            <Moon className={`w-4 h-4 ${fatigueStatus.text}`} />
          </div>
          <div className="my-2">
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold font-mono text-slate-200">{metrics.fatigueLevel}%</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${fatigueStatus.bg} text-slate-950`}>
                {fatigueStatus.label}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1">
              Sleep Deficit: <span className="text-amber-300 font-bold">{metrics.sleepDeprivationScore}%</span>
            </div>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div className={`h-full ${fatigueStatus.bg}`} style={{ width: `${metrics.fatigueLevel}%` }} />
          </div>
        </div>
      </div>

      {/* Secondary Metrics Bar: Head Pose, Alertness, Pallor, BP/Oxygen Risk */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80">
        <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>HEAD POSE ALIGNMENT</span>
            <Compass className="w-3 h-3 text-cyan-400" />
          </div>
          <div className="text-xs font-bold font-mono text-cyan-300 mt-1">
            Pitch: {metrics.headPose.pitch}° | Yaw: {metrics.headPose.yaw}°
          </div>
        </div>

        <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>ALERTNESS SCORE</span>
            <Zap className="w-3 h-3 text-emerald-400" />
          </div>
          <div className="text-xs font-bold font-mono text-emerald-300 mt-1">
            {metrics.alertnessScore}% (Nominal)
          </div>
        </div>

        <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>PALLOR DETECTION</span>
            <Droplet className="w-3 h-3 text-rose-400" />
          </div>
          <div className="text-xs font-bold font-mono text-slate-200 mt-1">
            Score: {metrics.pallorScore}% (Normal Skin Tone)
          </div>
        </div>

        <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>SIMULATED RISK INDICATION</span>
            <AlertTriangle className="w-3 h-3 text-amber-400" />
          </div>
          <div className="text-xs font-bold font-mono text-amber-300 mt-1">
            O2 Risk: Low | BP Risk: Nominal
          </div>
        </div>
      </div>
    </HUDFrame>
  );
};
