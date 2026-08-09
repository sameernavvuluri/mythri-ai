'use client';

import React, { useState } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { MedicalNote } from '../../types';
import { PlusCircle, Stethoscope, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { soundFx } from '../../utils/audio';

export const MedicalNotesLog = () => {
  const { activeAstronaut, medicalNotes, addMedicalNote } = useTelemetry();

  const [category, setCategory] = useState<MedicalNote['category']>('Physiological');
  const [noteText, setNoteText] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    soundFx.playClick();
    addMedicalNote(
      activeAstronaut.id,
      'Dr. Marcus Vance (Space Medicine Command)',
      category,
      noteText,
      recommendation || 'Standard rest and hydration protocol.'
    );
    setNoteText('');
    setRecommendation('');
  };

  const patientNotes = medicalNotes.filter((n) => n.astronautId === activeAstronaut.id);

  return (
    <HUDFrame title={`FLIGHT SURGEON CLINICAL DIRECTIVES • PATIENT: ${activeAstronaut.callsign}`} glowColor="emerald">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form to log new note */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
          <div className="text-emerald-400 font-bold flex items-center gap-1.5 uppercase">
            <PlusCircle className="w-4 h-4" />
            Issue New Medical Prescription / Directive
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">CATEGORY</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none"
            >
              <option value="Physiological">Physiological</option>
              <option value="Psychological">Psychological</option>
              <option value="Routine">Routine Inspection</option>
              <option value="Emergency">Emergency Intervention</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">CLINICAL OBSERVATION</label>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="e.g. Heart rate spike during EVA task. Ocular strain observed..."
              rows={2}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">MEDICAL RECOMMENDATION</label>
            <input
              type="text"
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="e.g. 4-7-8 guided breathing session, 30-min sleep shift..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <button
            onClick={handleAddNote}
            disabled={!noteText.trim()}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-slate-950 font-bold transition-all flex items-center justify-center gap-2"
          >
            <Stethoscope className="w-4 h-4" />
            Issue Directive to Mythri AI
          </button>
        </div>

        {/* Existing Medical Directives Log */}
        <div className="space-y-3 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
          {patientNotes.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-mono text-xs">No active medical notes for this astronaut.</div>
          ) : (
            patientNotes.map((n) => (
              <div key={n.id} className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 font-mono text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-500/30">
                    {n.category.toUpperCase()}
                  </span>
                  <span className="text-slate-400">{n.timestamp}</span>
                </div>
                <div className="text-slate-200 font-semibold">{n.note}</div>
                <div className="text-cyan-300 text-[11px] bg-slate-900 p-2 rounded border border-slate-800/80">
                  <span className="text-slate-400 font-normal">Rx: </span>
                  {n.recommendation}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </HUDFrame>
  );
};
