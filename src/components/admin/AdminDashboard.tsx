'use client';

import React, { useState } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { Settings, Sliders, Bell, Mail, PhoneCall, Shield, Save } from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const AdminDashboard = () => {
  const { astronauts, notificationLogs, dispatchEarthNotification } = useTelemetry();

  const [stressThreshold, setStressThreshold] = useState(65);
  const [fatigueThreshold, setFatigueThreshold] = useState(55);
  const [autoEmailNotify, setAutoEmailNotify] = useState(true);
  const [autoSMSNotify, setAutoSMSNotify] = useState(true);

  const handleTestNotification = (channel: string) => {
    soundFx.playClick();
    dispatchEarthNotification(
      'System Audit Test',
      'INFO',
      'Manual Test Dispatch from Admin Portal',
      channel
    );
  };

  return (
    <div className="space-y-6">
      <HUDFrame title="MYTHRI AI CORE SENSITIVITY & THRESHOLD CONFIGURATION" glowColor="cyan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* Stress Threshold Slider */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-slate-200">
              <span className="font-bold flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-cyan-400" />
                AUTOMATED STRESS WARNING THRESHOLD
              </span>
              <span className="text-cyan-400 font-bold text-sm">{stressThreshold}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="90"
              value={stressThreshold}
              onChange={(e) => setStressThreshold(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              When an astronaut's detected stress confidence breaches {stressThreshold}%, Mythri AI will prompt breathing guidance automatically.
            </p>
          </div>

          {/* Fatigue Threshold Slider */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-slate-200">
              <span className="font-bold flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-400" />
                EYE STRAIN & FATIGUE RED ALERT THRESHOLD
              </span>
              <span className="text-amber-400 font-bold text-sm">{fatigueThreshold}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="90"
              value={fatigueThreshold}
              onChange={(e) => setFatigueThreshold(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              Triggers mandatory 30-minute rest directive if eye blink frequency and strain index exceed {fatigueThreshold}%.
            </p>
          </div>
        </div>
      </HUDFrame>

      {/* Earth Notification Audit Trail */}
      <HUDFrame title="EARTH NOTIFICATION SYSTEM LOG (RESEND & TWILIO INTERFACE)" glowColor="blue">
        <div className="space-y-4">
          <div className="flex items-center justify-between font-mono text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-3">
              <span className="text-slate-300 font-bold">Manual Channel Test:</span>
              <button
                onClick={() => handleTestNotification('Email (Resend)')}
                className="px-3 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 transition-all flex items-center gap-1"
              >
                <Mail className="w-3.5 h-3.5" />
                Test Email (Resend)
              </button>
              <button
                onClick={() => handleTestNotification('SMS (Twilio)')}
                className="px-3 py-1 rounded-lg bg-blue-950 hover:bg-blue-900 border border-blue-500/40 text-blue-300 transition-all flex items-center gap-1"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Test SMS (Twilio)
              </button>
            </div>
          </div>

          <div className="space-y-2 font-mono text-xs max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
            {notificationLogs.map((log) => (
              <div key={log.id} className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className={`p-2 rounded-lg text-xs font-bold ${log.channel.includes('SMS') ? 'bg-blue-950 text-blue-300' : 'bg-cyan-950 text-cyan-300'}`}>
                    {log.channel}
                  </span>
                  <div>
                    <div className="text-slate-200 font-semibold">{log.subject}</div>
                    <div className="text-[10px] text-slate-400">Recipient: {log.recipient}</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold text-[10px] border border-emerald-500/30">
                    {log.status.toUpperCase()}
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">{log.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </HUDFrame>
    </div>
  );
};
