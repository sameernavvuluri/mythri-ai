import { AstronautProfile, SpacecraftTelemetry, AlertPayload, MedicalNote, NotificationLog } from '../types';

// Use a simple seeded pseudo-random number generator for deterministic initial data
// This prevents server/client hydration mismatches caused by Math.random()
function createSeededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const seeded = createSeededRandom(42);
const sRandInt = (min: number, range: number) => min + Math.floor(seeded() * range);

export const INITIAL_SPACECRAFT_TELEMETRY: SpacecraftTelemetry = {
  missionId: 'MYTHRI-ORION-IX',
  spacecraftName: 'Mythri Horizon-1',
  missionTimeSeconds: 432890, // MET ~5 days
  orbitAltitudeKm: 408.5,
  velocityKmh: 27600,
  cabinPressureKpa: 101.3,
  cabinTempCelsius: 21.5,
  oxygenReservePct: 94.2,
  radiationLeveluSv: 14.8,
  signalStrengthPct: 98,
  latencyMs: 142,
  packetLossPct: 0.02,
};

export const INITIAL_ASTRONAUTS: AstronautProfile[] = [
  {
    id: 'ast-01',
    name: 'Commander Vikram Sharma',
    callsign: 'Apex-1',
    role: 'Mission Commander',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    sampleVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    missionId: 'MYTHRI-ORION-IX',
    healthScore: 92,
    status: 'Nominal',
    currentTask: 'EVA Suit Diagnostics & Thruster Calibration',
    lastCommunication: '10s ago',
    currentEmotion: {
      emotion: 'Neutral',
      confidence: 88,
      secondaryEmotion: 'Happy',
      timestamp: '01:39 PM',
    },
    metrics: {
      heartRate: 72,
      bloodPressure: '118/76 mmHg',
      oxygenSaturation: 99,
      blinkRate: 14,
      eyeStrainScore: 18,
      sleepDeprivationScore: 12,
      alertnessScore: 94,
      attentionLevel: 90,
      pallorScore: 8,
      fatigueLevel: 15,
      headPose: { pitch: 2, yaw: -1, roll: 0, isCorrect: true },
    },
    emotionHistory: Array.from({ length: 12 }, (_, i) => ({
      timestamp: `${12 - i}m ago`,
      emotion: i % 4 === 0 ? 'Stress' : 'Neutral',
      confidence: sRandInt(75, 20),
    })),
    telemetryHistory: Array.from({ length: 15 }, (_, i) => ({
      timestamp: `${15 - i}m ago`,
      heartRate: sRandInt(68, 10),
      stress: sRandInt(20, 15),
      fatigue: sRandInt(15, 10),
      alertness: sRandInt(90, 8),
      spo2: sRandInt(98, 2),
    })),
  },
  {
    id: 'ast-02',
    name: 'Dr. Elena Rostova',
    callsign: 'Aether-2',
    role: 'Chief Medical & Science Officer',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    sampleVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    missionId: 'MYTHRI-ORION-IX',
    healthScore: 85,
    status: 'Nominal',
    currentTask: 'Hydroponics Lab Sample Analysis',
    lastCommunication: '2m ago',
    currentEmotion: {
      emotion: 'Fatigue',
      confidence: 78,
      secondaryEmotion: 'Neutral',
      timestamp: '01:37 PM',
    },
    metrics: {
      heartRate: 78,
      bloodPressure: '124/82 mmHg',
      oxygenSaturation: 98,
      blinkRate: 22,
      eyeStrainScore: 48,
      sleepDeprivationScore: 54,
      alertnessScore: 76,
      attentionLevel: 80,
      pallorScore: 25,
      fatigueLevel: 45,
      headPose: { pitch: -8, yaw: 3, roll: 1, isCorrect: true },
    },
    emotionHistory: Array.from({ length: 12 }, (_, i) => ({
      timestamp: `${12 - i}m ago`,
      emotion: i % 3 === 0 ? 'Fatigue' : 'Neutral',
      confidence: sRandInt(70, 25),
    })),
    telemetryHistory: Array.from({ length: 15 }, (_, i) => ({
      timestamp: `${15 - i}m ago`,
      heartRate: sRandInt(74, 12),
      stress: sRandInt(35, 15),
      fatigue: sRandInt(40, 15),
      alertness: sRandInt(75, 10),
      spo2: 98,
    })),
  },
  {
    id: 'ast-03',
    name: 'Eng. Alex Rivera',
    callsign: 'Forge-3',
    role: 'Systems & Propulsion Specialist',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    sampleVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    missionId: 'MYTHRI-ORION-IX',
    healthScore: 68,
    status: 'Warning',
    currentTask: 'Solar Array Relays Maintenance',
    lastCommunication: '45s ago',
    currentEmotion: {
      emotion: 'Stress',
      confidence: 89,
      secondaryEmotion: 'Anxiety',
      timestamp: '01:38 PM',
    },
    metrics: {
      heartRate: 98,
      bloodPressure: '136/88 mmHg',
      oxygenSaturation: 97,
      blinkRate: 28,
      eyeStrainScore: 65,
      sleepDeprivationScore: 68,
      alertnessScore: 62,
      attentionLevel: 65,
      pallorScore: 38,
      fatigueLevel: 62,
      headPose: { pitch: 12, yaw: -14, roll: -3, isCorrect: false },
    },
    emotionHistory: Array.from({ length: 12 }, (_, i) => ({
      timestamp: `${12 - i}m ago`,
      emotion: i % 2 === 0 ? 'Stress' : 'Anxiety',
      confidence: sRandInt(80, 15),
    })),
    telemetryHistory: Array.from({ length: 15 }, (_, i) => ({
      timestamp: `${15 - i}m ago`,
      heartRate: sRandInt(90, 15),
      stress: sRandInt(60, 20),
      fatigue: sRandInt(55, 15),
      alertness: sRandInt(60, 10),
      spo2: 97,
    })),
  },
  {
    id: 'ast-04',
    name: 'Pilot Sarah Lin',
    callsign: 'Vector-4',
    role: 'Navigation & Flight Specialist',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    sampleVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    missionId: 'MYTHRI-ORION-IX',
    healthScore: 95,
    status: 'Nominal',
    currentTask: 'Orbital Descent Trajectory Calculation',
    lastCommunication: '15s ago',
    currentEmotion: {
      emotion: 'Happy',
      confidence: 94,
      secondaryEmotion: 'Neutral',
      timestamp: '01:38 PM',
    },
    metrics: {
      heartRate: 65,
      bloodPressure: '116/74 mmHg',
      oxygenSaturation: 99,
      blinkRate: 15,
      eyeStrainScore: 10,
      sleepDeprivationScore: 8,
      alertnessScore: 98,
      attentionLevel: 96,
      pallorScore: 4,
      fatigueLevel: 10,
      headPose: { pitch: 0, yaw: 0, roll: 0, isCorrect: true },
    },
    emotionHistory: Array.from({ length: 12 }, (_, i) => ({
      timestamp: `${12 - i}m ago`,
      emotion: i % 5 === 0 ? 'Neutral' : 'Happy',
      confidence: sRandInt(85, 10),
    })),
    telemetryHistory: Array.from({ length: 15 }, (_, i) => ({
      timestamp: `${15 - i}m ago`,
      heartRate: sRandInt(64, 6),
      stress: sRandInt(12, 8),
      fatigue: sRandInt(10, 5),
      alertness: sRandInt(95, 4),
      spo2: 99,
    })),
  },
];

export const INITIAL_ALERTS: AlertPayload[] = [
  {
    id: 'alt-101',
    astronautId: 'ast-03',
    astronautName: 'Eng. Alex Rivera',
    level: 'Orange',
    type: 'Elevated Stress & Eye Strain',
    message: 'High stress level detected (65%) with elevated blink rate and eye fatigue during Solar Relay EVA task.',
    timestamp: '14:22 UTC',
    acknowledged: false,
  },
  {
    id: 'alt-102',
    astronautId: 'ast-02',
    astronautName: 'Dr. Elena Rostova',
    level: 'Yellow',
    type: 'Sleep Deprivation Alert',
    message: 'Sleep score below threshold. Recommend 30-minute rest break after completing current bio-lab task.',
    timestamp: '13:45 UTC',
    acknowledged: true,
  },
];

export const INITIAL_MEDICAL_NOTES: MedicalNote[] = [
  {
    id: 'med-01',
    astronautId: 'ast-03',
    doctorName: 'Dr. Marcus Vance (Space Medicine Command)',
    timestamp: 'Today, 14:00 UTC',
    category: 'Psychological',
    note: 'Astronaut Rivera shows acute stress peaks during high-precision mechanical tasks. Heart rate elevated to 98 bpm.',
    recommendation: 'Initiate Mythri AI guided box-breathing session (4-7-8 method). Reduce EVA work cycle by 20 minutes.',
  },
  {
    id: 'med-02',
    astronautId: 'ast-02',
    doctorName: 'Dr. Marcus Vance (Space Medicine Command)',
    timestamp: 'Yesterday, 18:30 UTC',
    category: 'Physiological',
    note: 'Mild eye strain and fatigue logged after 6 hours of continuous micro-scope observations.',
    recommendation: 'Increase cabin light blue-shift filter and schedule hydration break with electrolyte supplement.',
  },
];

export const INITIAL_NOTIFICATION_LOGS: NotificationLog[] = [
  {
    id: 'notif-01',
    timestamp: '14:22:05 UTC',
    channel: 'SMS (Twilio)',
    recipient: '+1 (800) 555-NASA-MED',
    subject: '[MYTHRI CRITICAL ALERT] High Stress & Fatigue - Astronaut Alex Rivera',
    status: 'Sent',
  },
  {
    id: 'notif-02',
    timestamp: '14:22:04 UTC',
    channel: 'Email (Resend)',
    recipient: 'flight-surgeons@missioncontrol.nasa.gov',
    subject: 'Mythri AI Automated Telemetry Telemedicine Trigger: Crew #03',
    status: 'Sent',
  },
];
