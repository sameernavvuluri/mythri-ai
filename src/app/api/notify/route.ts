import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { astronautName, alertLevel, alertType, message, channel } = await req.json();

    const timestamp = new Date().toLocaleTimeString() + ' UTC';

    const logEntry = {
      id: `notif-${Date.now()}`,
      timestamp,
      channel: channel || 'Email (Resend)',
      recipient: channel?.includes('SMS') ? '+1 (800) 555-NASA-MED' : 'flight-surgeons@missioncontrol.nasa.gov',
      subject: `[MYTHRI ${alertLevel} ALERT] ${alertType} - ${astronautName}`,
      status: 'Sent',
    };

    console.log(`[Simulated Notification Sent via ${logEntry.channel}]:`, logEntry);

    return NextResponse.json({
      success: true,
      log: logEntry,
      message: `Notification transmitted to Earth Mission Control & Medical Team via ${logEntry.channel}`,
    });
  } catch (error) {
    console.error('Notify route error:', error);
    return NextResponse.json({ success: false, error: 'Notification payload failed' }, { status: 500 });
  }
}
