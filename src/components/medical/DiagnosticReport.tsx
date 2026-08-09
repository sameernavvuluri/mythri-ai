'use client';

import React from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { FileText, Download, Printer, ShieldCheck } from 'lucide-react';
import { exportHealthReportCSV, generatePrintableHTMLReport } from '../../utils/pdfGenerator';
import { soundFx } from '../../utils/audio';

export const DiagnosticReport = () => {
  const { activeAstronaut, telemetry, alerts, medicalNotes } = useTelemetry();

  const handleCSV = () => {
    soundFx.playClick();
    exportHealthReportCSV(activeAstronaut, telemetry);
  };

  const handlePrintPDF = () => {
    soundFx.playClick();
    generatePrintableHTMLReport(activeAstronaut, telemetry, alerts, medicalNotes);
  };

  return (
    <HUDFrame title="DIAGNOSTIC & TELEMEDICINE REPORT EXPORTER" glowColor="emerald">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-2 bg-slate-950/60 rounded-xl border border-slate-800 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-slate-100 uppercase">
              Official NASA/SpaceX Diagnostic Packet • {activeAstronaut.callsign}
            </div>
            <div className="text-slate-400 text-[11px] mt-0.5">
              Includes full optical face emotion logs, physiological vitals, and Flight Surgeon notes.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-bold transition-all"
          >
            <Download className="w-4 h-4" />
            CSV Telemetry Log
          </button>

          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          >
            <Printer className="w-4 h-4" />
            Generate Printable / PDF
          </button>
        </div>
      </div>
    </HUDFrame>
  );
};
