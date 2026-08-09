'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { ShieldAlert, Radio, AlertOctagon, CheckCircle2, PhoneCall } from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const EmergencySOSTrigger = () => {
  const { isSOSActive, cancelEmergencySOS, activeAstronaut, telemetry } = useTelemetry();

  if (!isSOSActive) return null;

  return (
    <div className="fixed inset-0 z-50 bg-red-950/90 backdrop-blur-2xl flex items-center justify-center p-4 animate-pulse">
      <div className="relative max-w-xl w-full bg-slate-950 border-2 border-red-500 rounded-3xl p-8 shadow-[0_0_80px_rgba(239,68,68,0.7)] text-center">
        {/* Flashing Warning Icon */}
        <div className="w-20 h-20 mx-auto rounded-2xl bg-red-600/30 border border-red-500 flex items-center justify-center text-red-400 mb-6 shadow-[0_0_30px_rgba(239,68,68,0.8)]">
          <ShieldAlert className="w-12 h-12 animate-bounce" />
        </div>

        <h2 className="text-3xl font-black font-mono tracking-widest text-red-400 uppercase">
          EMERGENCY MAYDAY DISTRESS ACTIVE
        </h2>
        <p className="text-xs font-mono text-red-200 mt-2">
          CRITICAL TELEMETRY PAYLOAD TRANSMITTED TO NASA MISSION CONTROL & SPACE MEDICAL COMMAND
        </p>

        <div className="my-6 p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-left font-mono text-xs text-red-100 space-y-2">
          <div className="flex justify-between border-b border-red-800/60 pb-1">
            <span>ASTRONAUT IN DISTRESS:</span>
            <span className="font-bold text-white">{activeAstronaut.name} ({activeAstronaut.callsign})</span>
          </div>
          <div className="flex justify-between border-b border-red-800/60 pb-1">
            <span>SPACECRAFT LOCATION:</span>
            <span className="text-cyan-300">ORBIT {telemetry.orbitAltitudeKm} KM • VELOCITY {telemetry.velocityKmh} KM/H</span>
          </div>
          <div className="flex justify-between border-b border-red-800/60 pb-1">
            <span>VITAL STATUS:</span>
            <span className="text-amber-300">HEART RATE {activeAstronaut.metrics.heartRate} BPM | SpO2 {activeAstronaut.metrics.oxygenSaturation}%</span>
          </div>
          <div className="flex justify-between">
            <span>EARTH RECEIVER:</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <Radio className="w-3.5 h-3.5 animate-spin" />
              CONFIRMED (142ms latency)
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={() => {
              soundFx.playClick();
              cancelEmergencySOS();
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition-all"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            STAND DOWN MAYDAY (CANCEL)
          </button>
        </div>
      </div>
    </div>
  );
};
