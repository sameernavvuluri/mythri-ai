export type UserRole = 'astronaut' | 'mission_control' | 'doctor' | 'admin';

export type EmotionType = 
  | 'Happy' 
  | 'Neutral' 
  | 'Stress' 
  | 'Anxiety' 
  | 'Fear' 
  | 'Fatigue' 
  | 'Confusion' 
  | 'Loneliness' 
  | 'Anger' 
  | 'Sadness';

export type AlertLevel = 'Green' | 'Yellow' | 'Orange' | 'Red' | 'Critical';

export interface EmotionData {
  emotion: EmotionType;
  confidence: number; // 0 to 100
  secondaryEmotion?: EmotionType;
  timestamp: string;
}

export interface PhysicalHealthMetrics {
  heartRate: number;            // bpm
  bloodPressure: string;         // e.g. "120/80 mmHg"
  oxygenSaturation: number;      // SpO2 %
  blinkRate: number;             // blinks per minute
  eyeStrainScore: number;        // 0 to 100
  sleepDeprivationScore: number; // 0 to 100
  alertnessScore: number;        // 0 to 100
  attentionLevel: number;        // 0 to 100
  pallorScore: number;           // 0 to 100
  fatigueLevel: number;          // 0 to 100
  headPose: {
    pitch: number;
    yaw: number;
    roll: number;
    isCorrect: boolean;
  };
}

export interface AstronautProfile {
  id: string;
  name: string;
  callsign: string;
  role: string;
  avatarUrl: string;
  sampleVideoUrl?: string;
  missionId: string;
  healthScore: number; // 0 to 100
  status: 'Nominal' | 'Warning' | 'Critical' | 'Offline';
  currentTask: string;
  lastCommunication: string;
  metrics: PhysicalHealthMetrics;
  currentEmotion: EmotionData;
  emotionHistory: { timestamp: string; emotion: EmotionType; confidence: number }[];
  telemetryHistory: {
    timestamp: string;
    heartRate: number;
    stress: number;
    fatigue: number;
    alertness: number;
    spo2: number;
  }[];
}

export interface AlertPayload {
  id: string;
  astronautId: string;
  astronautName: string;
  level: AlertLevel;
  type: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface MedicalNote {
  id: string;
  astronautId: string;
  doctorName: string;
  timestamp: string;
  category: 'Physiological' | 'Psychological' | 'Routine' | 'Emergency';
  note: string;
  recommendation: string;
}

export interface SpacecraftTelemetry {
  missionId: string;
  spacecraftName: string;
  missionTimeSeconds: number; // MET (Mission Elapsed Time)
  orbitAltitudeKm: number;
  velocityKmh: number;
  cabinPressureKpa: number;
  cabinTempCelsius: number;
  oxygenReservePct: number;
  radiationLeveluSv: number;
  signalStrengthPct: number;
  latencyMs: number;
  packetLossPct: number;
}

export interface NotificationLog {
  id: string;
  timestamp: string;
  channel: 'SMS (Twilio)' | 'Email (Resend)' | 'Dashboard Alert';
  recipient: string;
  subject: string;
  status: 'Sent' | 'Failed' | 'Queued';
}
