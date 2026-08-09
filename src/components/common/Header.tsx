'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { UserRole } from '../../types';
import {
  Activity,
  ShieldAlert,
  Volume2,
  VolumeX,
  Radio,
  User,
  Stethoscope,
  Settings,
  Globe,
  Flame,
  Zap,
} from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const Header = () => {
  const {
    currentRole,
    setCurrentRole,
    telemetry,
    activeAstronaut,
    setActiveAstronautId,
    astronauts,
    isSOSActive,
    triggerEmergencySOS,
    isMuted,
    toggleMute,
  } = useTelemetry();

  const formatMET = (totalSeconds: number) => {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `T+${days}d ${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRoleChange = (role: UserRole) => {
    soundFx.playClick();
    setCurrentRole(role);
  };

  return (
    <header className="relative z-40 bg-slate-950/90 border-b border-cyan-500/30 backdrop-blur-xl px-4 py-3 text-slate-100 shadow-[0_0_25px_rgba(0,243,255,0.15)]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Mission MET */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 shadow-[0_0_15px_rgba(0,243,255,0.4)] border border-cyan-400/50">
              <Zap className="w-6 h-6 text-cyan-200 animate-pulse" />
              <div className="absolute -inset-1 rounded-xl bg-cyan-400/20 blur-sm -z-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-200 to-indigo-300">
                  MYTHRI <span className="text-cyan-400 font-mono">AI</span>
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-cyan-950/80 text-cyan-400 border border-cyan-500/40">
                  v3.2 ONBOARD
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                {telemetry.spacecraftName} • MET: <span className="text-cyan-300 font-bold">{formatMET(telemetry.missionTimeSeconds)}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Role Switcher Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800 shadow-inner">
          <button
            onClick={() => handleRoleChange('astronaut')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentRole === 'astronaut'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(0,243,255,0.4)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Astronaut HUD
          </button>

          <button
            onClick={() => handleRoleChange('mission_control')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentRole === 'mission_control'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(0,243,255,0.4)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Mission Control
          </button>

          <button
            onClick={() => handleRoleChange('doctor')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentRole === 'doctor'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(0,243,255,0.4)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Medical Command
          </button>

          <button
            onClick={() => handleRoleChange('admin')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentRole === 'admin'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(0,243,255,0.4)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Admin
          </button>
        </nav>

        {/* Right Actions & Active Astronaut Selector */}
        <div className="flex items-center gap-3">
          {/* Active Astronaut Selector */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1">
            <span className="text-[11px] text-slate-400 font-mono">Crew:</span>
            <select
              value={activeAstronaut.id}
              onChange={(e) => {
                soundFx.playClick();
                setActiveAstronautId(e.target.value);
              }}
              className="bg-transparent text-xs font-bold text-cyan-300 focus:outline-none cursor-pointer"
            >
              {astronauts.map((ast) => (
                <option key={ast.id} value={ast.id} className="bg-slate-900 text-slate-200">
                  {ast.callsign} - {ast.name.split(' ')[1] || ast.name}
                </option>
              ))}
            </select>
          </div>

          {/* Telemetry Signal Strength */}
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono bg-slate-900/70 border border-slate-800 px-3 py-1 rounded-lg">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-slate-300">{telemetry.signalStrengthPct}%</span>
            <span className="text-slate-500">|</span>
            <span className="text-cyan-400">{telemetry.latencyMs}ms</span>
          </div>

          {/* Audio Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-2 rounded-lg border transition-all ${
              isMuted
                ? 'bg-slate-900 text-slate-500 border-slate-800'
                : 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40 hover:bg-cyan-900/60'
            }`}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Emergency SOS Trigger Button */}
          <button
            onClick={triggerEmergencySOS}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all transform hover:scale-105 ${
              isSOSActive
                ? 'bg-red-600 text-white animate-bounce shadow-[0_0_20px_rgba(239,68,68,0.8)]'
                : 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.4)] border border-red-400/50'
            }`}
          >
            <ShieldAlert className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
            <span>SOS MAYDAY</span>
          </button>
        </div>
      </div>
    </header>
  );
};
