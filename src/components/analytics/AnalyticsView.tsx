'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp, Award, Activity } from 'lucide-react';

export const AnalyticsView = () => {
  const { activeAstronaut, astronauts } = useTelemetry();

  // Emotion frequency statistics data
  const emotionFreqData = [
    { name: 'Neutral', value: 45, color: '#00f3ff' },
    { name: 'Happy', value: 25, color: '#10b981' },
    { name: 'Stress', value: 15, color: '#f59e0b' },
    { name: 'Fatigue', value: 10, color: '#38bdf8' },
    { name: 'Anxiety', value: 5, color: '#f43f5e' },
  ];

  // Crew health comparative bar data
  const crewHealthData = astronauts.map((a) => ({
    name: a.callsign,
    HealthScore: a.healthScore,
    Alertness: a.metrics.alertnessScore,
    Stress: a.metrics.fatigueLevel,
  }));

  return (
    <div className="space-y-6">
      <HUDFrame title="DEEP-SPACE EMOTIONAL & COGNITIVE ANALYTICS" glowColor="cyan">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Emotion Frequency Distribution */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-4 font-mono text-xs text-cyan-400 font-bold">
              <span className="flex items-center gap-1.5">
                <PieIcon className="w-4 h-4" />
                EMOTION FREQUENCY BREAKDOWN (%)
              </span>
            </div>
            <div className="h-56 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={emotionFreqData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {emotionFreqData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 font-mono text-[11px] mt-2">
              {emotionFreqData.map((e) => (
                <div key={e.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: e.color }} />
                  <span className="text-slate-300">{e.name}: {e.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Crew Health Comparative Bar Chart */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-4 font-mono text-xs text-blue-400 font-bold">
              <span className="flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4" />
                CREW READINESS COMPARATIVE METRICS
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={crewHealthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                  <Bar dataKey="HealthScore" fill="#00f3ff" radius={[4, 4, 0, 0]} name="Health Score" />
                  <Bar dataKey="Alertness" fill="#10b981" radius={[4, 4, 0, 0]} name="Alertness %" />
                  <Bar dataKey="Stress" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Stress %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </HUDFrame>
    </div>
  );
};
