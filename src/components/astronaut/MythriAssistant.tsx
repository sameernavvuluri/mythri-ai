'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { Bot, Send, Mic, MicOff, Volume2, Sparkles, Wind, Droplets, Moon, MessageSquare, ShieldAlert } from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { soundFx } from '../../utils/audio';

interface Message {
  sender: 'user' | 'mythri';
  text: string;
  timestamp: string;
}

export const MythriAssistant = () => {
  const { activeAstronaut, setBreathingActive, dispatchEarthNotification } = useTelemetry();
  const { speak, isSpeaking } = useSpeechSynthesis();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const hasInitialized = useRef(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Set welcome message only on client mount to avoid hydration mismatch
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;
    setMessages([
      {
        sender: 'mythri',
        text: `Greetings ${activeAstronaut.callsign}. I am Mythri, your onboard AI space health assistant. I am continuously analyzing your emotional state and vital telemetry.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, [activeAstronaut.callsign]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle voice commands from speech recognition
  const handleVoiceCommand = (rawTranscript: string) => {
    const lower = rawTranscript.toLowerCase();
    if (lower.includes('breathing') || lower.includes('session')) {
      triggerBreathingSession();
    } else if (lower.includes('mission control') || lower.includes('contact')) {
      contactMissionControl();
    } else if (lower.includes('report') || lower.includes('health')) {
      sendQuickPrompt('Generate my real-time health diagnostic summary.');
    } else if (lower.includes('emergency')) {
      sendQuickPrompt('Initiate emergency protocol.');
    }
  };

  const { isListening, transcript, startListening, stopListening, isSupported: isMicSupported } =
    useSpeechRecognition(handleVoiceCommand);

  // Send query to Mythri AI API route
  const sendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    soundFx.playClick();
    const userMsg: Message = {
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          emotion: activeAstronaut.currentEmotion.emotion,
          healthMetrics: activeAstronaut.metrics,
          astronautName: activeAstronaut.name,
        }),
      });

      const data = await res.json();
      const aiReply = data.reply || 'Mythri AI system online.';

      const mythriMsg: Message = {
        sender: 'mythri',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, mythriMsg]);
      soundFx.playAIChime();
      speak(aiReply);
    } catch (err) {
      console.error('Mythri assistant fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const sendQuickPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  const triggerBreathingSession = () => {
    soundFx.playClick();
    setBreathingActive(true);
    const msg: Message = {
      sender: 'mythri',
      text: 'Initiating guided 4-7-8 deep space breathing exercise. Please focus on your cadence indicator on screen.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, msg]);
    speak(msg.text);
  };

  const contactMissionControl = () => {
    soundFx.playClick();
    dispatchEarthNotification(
      activeAstronaut.name,
      'COMMUNICATION REQUEST',
      'Astronaut initiated direct Mission Control connection',
      'Email (Resend)'
    );
    const msg: Message = {
      sender: 'mythri',
      text: 'Mission Control on Earth has been notified. Encrypted voice channel opened.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, msg]);
    speak(msg.text);
  };

  return (
    <HUDFrame title="MYTHRI ONBOARD AI ASSISTANT" glowColor="cyan">
      <div className="flex flex-col h-[380px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'mythri' && (
                <div className="w-7 h-7 rounded-lg bg-slate-900 border border-cyan-500/50 flex items-center justify-center p-0.5 shrink-0 shadow-[0_0_10px_rgba(0,243,255,0.3)]">
                  <img src="/logo.png" alt="Mythri AI" className="w-full h-full object-contain" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs font-mono border ${
                  msg.sender === 'user'
                    ? 'bg-blue-900/60 border-blue-500/40 text-blue-100 rounded-tr-none'
                    : 'bg-slate-900/90 border-cyan-500/30 text-slate-200 rounded-tl-none shadow-[0_0_15px_rgba(0,243,255,0.05)]'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1 text-[10px] opacity-60">
                  <span className="font-bold uppercase">{msg.sender === 'mythri' ? 'MYTHRI AI' : 'YOU'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="leading-relaxed">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-2 items-center text-xs font-mono text-cyan-400 animate-pulse pl-2">
              <Sparkles className="w-4 h-4" />
              <span>Mythri AI calculating contextual response...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Voice & Guidance Actions */}
        <div className="flex items-center gap-2 py-2 overflow-x-auto border-t border-slate-800/80 my-2">
          <button
            onClick={triggerBreathingSession}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono whitespace-nowrap transition-all"
          >
            <Wind className="w-3 h-3 text-cyan-400" />
            Breathing Session
          </button>

          <button
            onClick={() => sendQuickPrompt('Take hydration break recommendation')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-950/80 hover:bg-blue-900 border border-blue-500/40 text-blue-300 text-[11px] font-mono whitespace-nowrap transition-all"
          >
            <Droplets className="w-3 h-3 text-blue-400" />
            Hydration Break
          </button>

          <button
            onClick={contactMissionControl}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-300 text-[11px] font-mono whitespace-nowrap transition-all"
          >
            <MessageSquare className="w-3 h-3 text-indigo-400" />
            Notify Control
          </button>
        </div>

        {/* Chat Input Bar */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder={isListening ? 'Listening to voice command...' : 'Ask Mythri for guidance or state how you feel...'}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400/60 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all placeholder:text-slate-600"
            />
          </div>

          {/* Voice Command Mic Button */}
          {isMicSupported && (
            <button
              onClick={() => {
                soundFx.playClick();
                if (isListening) stopListening();
                else startListening();
              }}
              className={`p-2 rounded-xl border transition-all ${
                isListening
                  ? 'bg-red-600 border-red-400 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40'
              }`}
              title={isListening ? 'Stop Listening' : 'Voice Command'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}

          {/* Send Button */}
          <button
            onClick={() => sendMessage()}
            disabled={!inputText.trim()}
            className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-[0_0_12px_rgba(0,243,255,0.3)]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </HUDFrame>
  );
};
