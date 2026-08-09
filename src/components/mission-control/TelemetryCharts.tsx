'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Activity, Heart, Brain, Zap } from 'lucide-react';

export const TelemetryCharts = () => {
  const { activeAstronaut } = useTelemetry();
  const data = activeAstronaut.telemetryHistory;

  return (
    <HUDFrame title={`LIVE TELEMETRY STREAMS • ${activeAstronaut.name.toUpperCase()}`} glowColor="blue">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Heart Rate & SpO2 Chart */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-4 font-mono text-xs">
            <span className="text-rose-400 font-bold flex items-center gap-1.5">
              <Heart className="w-4 h-4 animate-pulse" />
              HEART RATE (BPM) & SpO2 (%)
            </span>
            <span className="text-slate-500">REAL-TIME FEED</span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis domain={[50, 140]} stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="heartRate" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#hrGrad)" name="Heart Rate (bpm)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cognitive Stress & Fatigue Index Chart */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-4 font-mono text-xs">
            <span className="text-cyan-400 font-bold flex items-center gap-1.5">
              <Brain className="w-4 h-4" />
              COGNITIVE STRESS & EYE FATIGUE (%)
            </span>
            <span className="text-slate-500">60-MIN WINDOW</span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="stressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00f3ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fatigueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="stress" stroke="#00f3ff" strokeWidth={2} fillOpacity={1} fill="url(#stressGrad)" name="Stress %" />
                <Area type="monotone" dataKey="fatigue" stroke="#f59e0b" strokeWidth={1.5} fillOpacity={1} fill="url(#fatigueGrad)" name="Fatigue %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </HUDFrame>
  );
};
