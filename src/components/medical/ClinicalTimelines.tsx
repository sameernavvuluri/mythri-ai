'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Eye, Moon, Brain, Stethoscope } from 'lucide-react';

export const ClinicalTimelines = () => {
  const { activeAstronaut } = useTelemetry();
  const data = activeAstronaut.telemetryHistory;

  return (
    <HUDFrame title={`CLINICAL HEALTH TIMELINES • PATIENT: ${activeAstronaut.name.toUpperCase()}`} glowColor="emerald">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eye Movement & Blink Frequency Chart */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-4 font-mono text-xs">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              OCULAR BLINK FREQUENCY & EYE STRAIN INDEX
            </span>
            <span className="text-slate-500">OPHTHALMIC FEED</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 80]} stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                <Line type="monotone" dataKey="fatigue" stroke="#10b981" strokeWidth={2} name="Eye Strain Score" dot={false} />
                <Line type="monotone" dataKey="alertness" stroke="#38bdf8" strokeWidth={1.5} name="Alertness %" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fatigue & Recovery Curve Chart */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-4 font-mono text-xs">
            <span className="text-amber-400 font-bold flex items-center gap-1.5">
              <Moon className="w-4 h-4" />
              SLEEP DEPRIVATION & FATIGUE PROGRESSION
            </span>
            <span className="text-slate-500">24-HOUR TREND</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                <Line type="monotone" dataKey="stress" stroke="#f59e0b" strokeWidth={2} name="Stress Level %" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </HUDFrame>
  );
};
