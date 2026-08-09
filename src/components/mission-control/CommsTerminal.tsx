'use client';

import React, { useState } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { Radio, Send, Terminal, ShieldCheck, CheckCheck } from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const CommsTerminal = () => {
  const { activeAstronaut, dispatchEarthNotification } = useTelemetry();
  const [commsLog, setCommsLog] = useState([
    { sender: 'Earth Flight Surgeon', text: 'Telemetry reception verified. Vitals nominal across crew.', time: '14:15 UTC' },
    { sender: activeAstronaut.callsign, text: 'EVA Suit diagnostics completed. Starting hydroponics sample collection.', time: '14:18 UTC' },
    { sender: 'Mythri AI Onboard', text: 'Automated telemetry check complete. Stress level peak detected at 14:22 UTC.', time: '14:22 UTC' },
  ]);
  const [inputText, setInputText] = useState('');

  const sendComms = () => {
    if (!inputText.trim()) return;
    soundFx.playClick();

    const newEntry = {
      sender: 'Earth Mission Director',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' UTC',
    };

    setCommsLog((prev) => [...prev, newEntry]);
    setInputText('');

    dispatchEarthNotification(
      activeAstronaut.name,
      'COMMUNICATION TRANSMITTED',
      inputText,
      'Email (Resend)'
    );
  };

  return (
    <HUDFrame title="EARTH-TO-SPACECRAFT SUB-SPACE TERMINAL" glowColor="blue">
      <div className="flex flex-col h-[280px]">
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-2 font-mono text-xs custom-scrollbar">
          {commsLog.map((log, idx) => (
            <div key={idx} className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="text-cyan-400 font-bold uppercase flex items-center gap-1">
                  <Radio className="w-3 h-3 text-cyan-400" />
                  {log.sender}
                </span>
                <span>{log.time}</span>
              </div>
              <p className="text-slate-200">{log.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendComms()}
            placeholder={`Send direct command to ${activeAstronaut.callsign}...`}
            className="flex-1 bg-slate-950 border border-slate-800 focus:border-blue-400 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-100 focus:outline-none placeholder:text-slate-600"
          />
          <button
            onClick={sendComms}
            disabled={!inputText.trim()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold text-xs font-mono transition-all flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            Transmit
          </button>
        </div>
      </div>
    </HUDFrame>
  );
};
