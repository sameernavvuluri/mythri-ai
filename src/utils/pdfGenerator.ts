import { AstronautProfile, SpacecraftTelemetry, AlertPayload, MedicalNote } from '../types';

export function exportHealthReportCSV(astronaut: AstronautProfile, telemetry: SpacecraftTelemetry) {
  const headers = [
    'Timestamp',
    'Astronaut Name',
    'Role',
    'Emotion',
    'Emotion Confidence %',
    'Heart Rate (bpm)',
    'Blood Pressure',
    'SpO2 %',
    'Blink Rate (bpm)',
    'Eye Strain Score',
    'Fatigue Level',
    'Alertness Score',
    'Spacecraft Orbit (km)',
  ];

  const rows = astronaut.telemetryHistory.map((hist) => [
    hist.timestamp,
    `"${astronaut.name}"`,
    `"${astronaut.role}"`,
    `"${astronaut.currentEmotion.emotion}"`,
    astronaut.currentEmotion.confidence,
    hist.heartRate,
    `"${astronaut.metrics.bloodPressure}"`,
    hist.spo2,
    astronaut.metrics.blinkRate,
    hist.fatigue,
    hist.stress,
    hist.alertness,
    telemetry.orbitAltitudeKm,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `MYTHRI_AI_HealthReport_${astronaut.callsign}_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generatePrintableHTMLReport(
  astronaut: AstronautProfile,
  telemetry: SpacecraftTelemetry,
  alerts: AlertPayload[],
  medicalNotes: MedicalNote[]
) {
  const windowRef = window.open('', '_blank');
  if (!windowRef) return;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>MYTHRI AI - Medical Diagnostic & Telemetry Report</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #050814; color: #e2e8f0; padding: 40px; margin: 0; }
          .header { border-bottom: 2px solid #00f3ff; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
          .title { color: #00f3ff; font-size: 28px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .subtitle { color: #94a3b8; font-size: 14px; margin-top: 5px; }
          .badge { background: #0284c7; color: #fff; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
          .card { background: rgba(15, 23, 42, 0.8); border: 1fr solid rgba(56, 189, 248, 0.2); padding: 20px; border-radius: 12px; border: 1px solid #1e293b; }
          .card-title { color: #38bdf8; font-size: 16px; font-weight: bold; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; }
          .metric-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #334155; }
          .metric-label { color: #94a3b8; font-size: 14px; }
          .metric-val { color: #f8fafc; font-weight: 600; font-size: 14px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #334155; padding: 10px; text-align: left; font-size: 13px; }
          th { background: #1e293b; color: #38bdf8; font-weight: 600; }
          .btn-print { background: #00f3ff; color: #050814; border: none; padding: 12px 24px; font-weight: bold; border-radius: 8px; cursor: pointer; float: right; }
          @media print { .btn-print { display: none; } }
        </style>
      </head>
      <body>
        <button class="btn-print" onclick="window.print()">PRINT / DOWNLOAD PDF</button>
        <div class="header">
          <div>
            <div class="title">Mythri AI Telemedicine & Diagnostic Summary</div>
            <div class="subtitle">Spacecraft: ${telemetry.spacecraftName} | Mission ID: ${telemetry.missionId} | Generated: ${new Date().toUTCString()}</div>
          </div>
          <span class="badge">STATUS: ${astronaut.status.toUpperCase()}</span>
        </div>

        <div class="grid">
          <div class="card">
            <div class="card-title">Astronaut Profile</div>
            <div class="metric-row"><span class="metric-label">Name</span><span class="metric-val">${astronaut.name}</span></div>
            <div class="metric-row"><span class="metric-label">Callsign</span><span class="metric-val">${astronaut.callsign}</span></div>
            <div class="metric-row"><span class="metric-label">Role</span><span class="metric-val">${astronaut.role}</span></div>
            <div class="metric-row"><span class="metric-label">Health Score</span><span class="metric-val">${astronaut.healthScore} / 100</span></div>
            <div class="metric-row"><span class="metric-label">Current Task</span><span class="metric-val">${astronaut.currentTask}</span></div>
          </div>

          <div class="card">
            <div class="card-title">Physiological & Emotional Metrics</div>
            <div class="metric-row"><span class="metric-label">Heart Rate</span><span class="metric-val">${astronaut.metrics.heartRate} bpm</span></div>
            <div class="metric-row"><span class="metric-label">Blood Pressure</span><span class="metric-val">${astronaut.metrics.bloodPressure}</span></div>
            <div class="metric-row"><span class="metric-label">Oxygen Saturation (SpO2)</span><span class="metric-val">${astronaut.metrics.oxygenSaturation}%</span></div>
            <div class="metric-row"><span class="metric-label">Blink Rate</span><span class="metric-val">${astronaut.metrics.blinkRate} blinks/min</span></div>
            <div class="metric-row"><span class="metric-label">Detected Emotion</span><span class="metric-val">${astronaut.currentEmotion.emotion} (${astronaut.currentEmotion.confidence}%)</span></div>
            <div class="metric-row"><span class="metric-label">Eye Strain Score</span><span class="metric-val">${astronaut.metrics.eyeStrainScore} / 100</span></div>
            <div class="metric-row"><span class="metric-label">Fatigue Level</span><span class="metric-val">${astronaut.metrics.fatigueLevel} / 100</span></div>
          </div>
        </div>

        <div class="card" style="margin-bottom: 30px;">
          <div class="card-title">Doctor Notes & Clinical Directives</div>
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Flight Surgeon</th>
                <th>Category</th>
                <th>Clinical Observation</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              ${medicalNotes.map(n => `
                <tr>
                  <td>${n.timestamp}</td>
                  <td>${n.doctorName}</td>
                  <td>${n.category}</td>
                  <td>${n.note}</td>
                  <td>${n.recommendation}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="card">
          <div class="card-title">Mission Alert Logs</div>
          <table>
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Severity</th>
                <th>Type</th>
                <th>Details</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              ${alerts.map(a => `
                <tr>
                  <td>${a.id}</td>
                  <td><strong>${a.level}</strong></td>
                  <td>${a.type}</td>
                  <td>${a.message}</td>
                  <td>${a.timestamp}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </body>
    </html>
  `;

  windowRef.document.write(html);
  windowRef.document.close();
}
