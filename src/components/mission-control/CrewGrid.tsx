'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { UserCheck, Heart, Brain, Activity, Clock, ShieldAlert } from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const CrewGrid = () => {
  const { astronauts, activeAstronautId, setActiveAstronautId, setCurrentRole } = useTelemetry();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Nominal':
        return 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
      case 'Warning':
        return 'bg-amber-950 text-amber-300 border-amber-500/40';
      case 'Critical':
        return 'bg-red-950 text-red-300 border-red-500/40 animate-pulse';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <HUDFrame title="ACTIVE SPACECRAFT CREW MATRIX" glowColor="blue">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {astronauts.map((ast) => {
          const isSelected = ast.id === activeAstronautId;
          return (
            <div
              key={ast.id}
              onClick={() => {
                soundFx.playClick();
                setActiveAstronautId(ast.id);
              }}
              className={`relative bg-slate-950/80 p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] ${
                isSelected
                  ? 'border-cyan-400 shadow-[0_0_20px_rgba(0,243,255,0.2)] bg-slate-900/90'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Top Row: Avatar & Status */}
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-cyan-500/40 shrink-0">
                  <img src={ast.avatarUrl} alt={ast.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="text-xs font-bold text-slate-100 font-mono truncate">{ast.name}</h4>
                  <div className="text-[10px] text-cyan-400 font-mono">{ast.callsign} • {ast.role.split(' ')[0]}</div>
                  <span className={`inline-block px-2 py-0.5 mt-1 rounded text-[9px] font-mono font-bold border ${getStatusBadge(ast.status)}`}>
                    {ast.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Vital Metrics Grid */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <div className="text-slate-400 flex items-center gap-1 text-[9px]">
                    <Brain className="w-3 h-3 text-cyan-400" />
                    Emotion
                  </div>
                  <div className="text-cyan-300 font-bold mt-0.5 truncate">{ast.currentEmotion.emotion}</div>
                </div>

                <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <div className="text-slate-400 flex items-center gap-1 text-[9px]">
                    <Heart className="w-3 h-3 text-rose-400" />
                    Heart Rate
                  </div>
                  <div className="text-rose-300 font-bold mt-0.5">{ast.metrics.heartRate} BPM</div>
                </div>
              </div>

              {/* Health Score Bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                  <span>Health Readiness</span>
                  <span className="text-cyan-300 font-bold">{ast.healthScore}/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                    style={{ width: `${ast.healthScore}%` }}
                  />
                </div>
              </div>

              {/* Current Task Footer */}
              <div className="mt-3 text-[10px] font-mono text-slate-400 flex items-center justify-between border-t border-slate-800/60 pt-2">
                <span className="truncate max-w-[140px]">Task: {ast.currentTask}</span>
                <span className="text-cyan-400 text-[9px] shrink-0">{ast.lastCommunication}</span>
              </div>
            </div>
          );
        })}
      </div>
    </HUDFrame>
  );
};
