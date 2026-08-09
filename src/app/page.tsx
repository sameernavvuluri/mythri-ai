'use client';

import React from 'react';
import { TelemetryProvider, useTelemetry } from '../context/TelemetryContext';
import { Header } from '../components/common/Header';
import { CameraFeed } from '../components/astronaut/CameraFeed';
import { HealthIndicators } from '../components/astronaut/HealthIndicators';
import { MythriAssistant } from '../components/astronaut/MythriAssistant';
import { BreathingExercise } from '../components/astronaut/BreathingExercise';
import { EmergencySOSTrigger } from '../components/astronaut/EmergencySOSTrigger';
import { OrbitalGlobe } from '../components/mission-control/OrbitalGlobe';
import { CrewGrid } from '../components/mission-control/CrewGrid';
import { TelemetryCharts } from '../components/mission-control/TelemetryCharts';
import { CommsTerminal } from '../components/mission-control/CommsTerminal';
import { ClinicalTimelines } from '../components/medical/ClinicalTimelines';
import { MedicalNotesLog } from '../components/medical/MedicalNotesLog';
import { DiagnosticReport } from '../components/medical/DiagnosticReport';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AnalyticsView } from '../components/analytics/AnalyticsView';
import { UserRole } from '../types';

function MainAppShell() {
  const { currentRole } = useTelemetry();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Sci-Fi Header */}
      <Header />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* 1. Astronaut Dashboard */}
        {currentRole === 'astronaut' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Live Vision Feed & Face Landmarks */}
              <div className="lg:col-span-7">
                <CameraFeed />
              </div>

              {/* Right Column: Mythri AI Onboard Companion */}
              <div className="lg:col-span-5">
                <MythriAssistant />
              </div>
            </div>

            {/* Physical Health Indicators */}
            <HealthIndicators />
          </div>
        )}

        {/* 2. Mission Control Dashboard */}
        {currentRole === 'mission_control' && (
          <div className="space-y-6">
            {/* Top Row: 3D Earth Orbital Map & Sub-space Terminal */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <OrbitalGlobe />
              </div>
              <div className="lg:col-span-5">
                <CommsTerminal />
              </div>
            </div>

            {/* Active Crew Roster Matrix */}
            <CrewGrid />

            {/* Live Telemetry Streams (Recharts) */}
            <TelemetryCharts />
          </div>
        )}

        {/* 3. Medical Command Dashboard */}
        {currentRole === 'doctor' && (
          <div className="space-y-6">
            {/* Clinical Charts */}
            <ClinicalTimelines />

            {/* Flight Surgeon Notes & Directives */}
            <MedicalNotesLog />

            {/* Printable Report Exporter */}
            <DiagnosticReport />
          </div>
        )}

        {/* 4. Admin & Analytics Dashboard */}
        {currentRole === 'admin' && (
          <div className="space-y-6">
            <AdminDashboard />
            <AnalyticsView />
          </div>
        )}
      </main>

      {/* Modals & Overlays */}
      <BreathingExercise />
      <EmergencySOSTrigger />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-4 px-6 text-center text-xs font-mono text-slate-500 flex flex-col md:flex-row items-center justify-between gap-2">
        <div>
          MYTHRI AI • Onboard Deep-Space Astronaut Emotion & Health Intelligence
        </div>
        <div className="text-cyan-400 font-bold">
          NASA / SpaceX / Apple Vision Pro Concept • Production Build
        </div>
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <TelemetryProvider>
      <MainAppShell />
    </TelemetryProvider>
  );
}
