'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  UserRole,
  AstronautProfile,
  SpacecraftTelemetry,
  AlertPayload,
  MedicalNote,
  NotificationLog,
  EmotionType,
  PhysicalHealthMetrics,
} from '../types';
import {
  INITIAL_ASTRONAUTS,
  INITIAL_SPACECRAFT_TELEMETRY,
  INITIAL_ALERTS,
  INITIAL_MEDICAL_NOTES,
  INITIAL_NOTIFICATION_LOGS,
} from '../utils/mockData';
import { soundFx } from '../utils/audio';

interface TelemetryContextType {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeAstronautId: string;
  setActiveAstronautId: (id: string) => void;
  activeAstronaut: AstronautProfile;
  astronauts: AstronautProfile[];
  telemetry: SpacecraftTelemetry;
  alerts: AlertPayload[];
  medicalNotes: MedicalNote[];
  notificationLogs: NotificationLog[];
  isSOSActive: boolean;
  isMuted: boolean;
  isBreathingActive: boolean;
  setBreathingActive: (active: boolean) => void;
  triggerEmergencySOS: () => void;
  cancelEmergencySOS: () => void;
  addMedicalNote: (astronautId: string, doctorName: string, category: MedicalNote['category'], note: string, recommendation: string) => void;
  updateAstronautEmotion: (astronautId: string, emotion: EmotionType, confidence: number) => void;
  updateAstronautMetrics: (astronautId: string, partialMetrics: Partial<PhysicalHealthMetrics>) => void;
  acknowledgeAlert: (alertId: string) => void;
  toggleMute: () => boolean;
  dispatchEarthNotification: (astronautName: string, level: string, type: string, channel: string) => void;
}

const TelemetryContext = createContext<TelemetryContextType | undefined>(undefined);

export const TelemetryProvider = ({ children }: { children: ReactNode }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>('astronaut');
  const [activeAstronautId, setActiveAstronautId] = useState<string>('ast-01');
  const [astronauts, setAstronauts] = useState<AstronautProfile[]>(INITIAL_ASTRONAUTS);
  const [telemetry, setTelemetry] = useState<SpacecraftTelemetry>(INITIAL_SPACECRAFT_TELEMETRY);
  const [alerts, setAlerts] = useState<AlertPayload[]>(INITIAL_ALERTS);
  const [medicalNotes, setMedicalNotes] = useState<MedicalNote[]>(INITIAL_MEDICAL_NOTES);
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>(INITIAL_NOTIFICATION_LOGS);
  const [isSOSActive, setIsSOSActive] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isBreathingActive, setBreathingActive] = useState<boolean>(false);

  const activeAstronaut = astronauts.find((a) => a.id === activeAstronautId) || astronauts[0];

  // Telemetry real-time loop simulator
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Advance mission elapsed time
      setTelemetry((prev) => ({
        ...prev,
        missionTimeSeconds: prev.missionTimeSeconds + 1,
        signalStrengthPct: Math.min(100, Math.max(92, prev.signalStrengthPct + (Math.random() > 0.5 ? 1 : -1))),
        latencyMs: Math.max(120, Math.min(180, prev.latencyMs + Math.floor((Math.random() - 0.5) * 6))),
      }));

      // 2. Flux astronaut health metrics slightly for dynamic realism
      setAstronauts((prevCrew) =>
        prevCrew.map((ast) => {
          const hrDelta = Math.floor((Math.random() - 0.5) * 3);
          const newHR = Math.max(60, Math.min(130, ast.metrics.heartRate + hrDelta));
          const newBlinkRate = Math.max(10, Math.min(35, ast.metrics.blinkRate + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0)));

          // Append to telemetry history
          const newHistory = [
            ...ast.telemetryHistory.slice(1),
            {
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              heartRate: newHR,
              stress: ast.metrics.fatigueLevel + Math.floor((Math.random() - 0.5) * 4),
              fatigue: ast.metrics.eyeStrainScore,
              alertness: ast.metrics.alertnessScore,
              spo2: ast.metrics.oxygenSaturation,
            },
          ];

          return {
            ...ast,
            metrics: {
              ...ast.metrics,
              heartRate: newHR,
              blinkRate: newBlinkRate,
            },
            telemetryHistory: newHistory,
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const triggerEmergencySOS = () => {
    setIsSOSActive(true);
    soundFx.playEmergency();

    const newAlert: AlertPayload = {
      id: `alt-sos-${Date.now()}`,
      astronautId: activeAstronaut.id,
      astronautName: activeAstronaut.name,
      level: 'Critical',
      type: 'EMERGENCY SOS DISTRESS SIGNAL',
      message: `CRITICAL MAYDAY SIGNAL INITIATED BY ${activeAstronaut.name.toUpperCase()}. Immediate Mission Control & Medical Intervention Required!`,
      timestamp: new Date().toLocaleTimeString() + ' UTC',
      acknowledged: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);

    dispatchEarthNotification(
      activeAstronaut.name,
      'CRITICAL MAYDAY',
      'Emergency SOS Triggered',
      'SMS (Twilio)'
    );
  };

  const cancelEmergencySOS = () => {
    setIsSOSActive(false);
  };

  const addMedicalNote = (
    astronautId: string,
    doctorName: string,
    category: MedicalNote['category'],
    note: string,
    recommendation: string
  ) => {
    const newNote: MedicalNote = {
      id: `med-${Date.now()}`,
      astronautId,
      doctorName,
      timestamp: new Date().toLocaleTimeString() + ' UTC',
      category,
      note,
      recommendation,
    };
    setMedicalNotes((prev) => [newNote, ...prev]);
    soundFx.playPing();
  };

  const updateAstronautEmotion = (astronautId: string, emotion: EmotionType, confidence: number) => {
    setAstronauts((prevCrew) =>
      prevCrew.map((ast) => {
        if (ast.id !== astronautId) return ast;

        const updatedEmotionHistory = [
          ...ast.emotionHistory.slice(1),
          { timestamp: new Date().toLocaleTimeString(), emotion, confidence },
        ];

        // Recalculate health status score based on emotion & stress
        let status: 'Nominal' | 'Warning' | 'Critical' | 'Offline' = ast.status;
        if (emotion === 'Stress' || emotion === 'Anxiety' || emotion === 'Fatigue') {
          status = confidence > 80 ? 'Warning' : 'Nominal';
        }
        if (isSOSActive) status = 'Critical';

        return {
          ...ast,
          status,
          currentEmotion: {
            emotion,
            confidence,
            timestamp: new Date().toLocaleTimeString(),
          },
          emotionHistory: updatedEmotionHistory,
        };
      })
    );
  };

  const updateAstronautMetrics = (astronautId: string, partialMetrics: Partial<PhysicalHealthMetrics>) => {
    setAstronauts((prevCrew) =>
      prevCrew.map((ast) => {
        if (ast.id !== astronautId) return ast;
        return {
          ...ast,
          metrics: {
            ...ast.metrics,
            ...partialMetrics,
          },
        };
      })
    );
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((alt) => (alt.id === alertId ? { ...alt, acknowledged: true } : alt))
    );
  };

  const toggleMute = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
    return muted;
  };

  const dispatchEarthNotification = (
    astronautName: string,
    level: string,
    type: string,
    channel: string
  ) => {
    const newLog: NotificationLog = {
      id: `notif-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString() + ' UTC',
      channel: channel as any,
      recipient: channel.includes('SMS') ? '+1 (800) 555-NASA-MED' : 'flight-surgeons@missioncontrol.nasa.gov',
      subject: `[MYTHRI ${level}] ${type} - ${astronautName}`,
      status: 'Sent',
    };

    setNotificationLogs((prev) => [newLog, ...prev]);

    // Send API call in background
    fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ astronautName, alertLevel: level, alertType: type, channel }),
    }).catch(() => {});
  };

  return (
    <TelemetryContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        activeAstronautId,
        setActiveAstronautId,
        activeAstronaut,
        astronauts,
        telemetry,
        alerts,
        medicalNotes,
        notificationLogs,
        isSOSActive,
        isMuted,
        isBreathingActive,
        setBreathingActive,
        triggerEmergencySOS,
        cancelEmergencySOS,
        addMedicalNote,
        updateAstronautEmotion,
        updateAstronautMetrics,
        acknowledgeAlert,
        toggleMute,
        dispatchEarthNotification,
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
};

export const useTelemetry = () => {
  const context = useContext(TelemetryContext);
  if (!context) {
    throw new Error('useTelemetry must be used within a TelemetryProvider');
  }
  return context;
};
