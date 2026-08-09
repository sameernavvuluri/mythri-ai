import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Mythri AI Assistant API Route
 * Tier 1: OpenRouter API (openai/gpt-4o-mini / gpt-3.5-turbo)
 * Tier 2: Google Gemini API (gemini-2.0-flash / gemini-1.5-flash)
 * Tier 3: Dynamic Onboard Natural Language Intelligence (Offline Engine)
 */
export async function POST(req: NextRequest) {
  try {
    const { prompt, emotion, healthMetrics, astronautName } = await req.json();

    const currentAstronaut = astronautName || 'Commander Vikram Sharma';
    const currentEmotion = emotion || 'Neutral';
    const hr = healthMetrics?.heartRate || 72;
    const fatigue = healthMetrics?.fatigueLevel || 20;
    const strain = healthMetrics?.eyeStrainScore || 15;
    const alertness = healthMetrics?.alertnessScore || 90;
    const spo2 = healthMetrics?.oxygenSaturation || 99;

    const systemPrompt = `You are Mythri, an advanced AI space health assistant aboard spacecraft Horizon-1 on deep-space mission MYTHRI-ORION-IX.
You are monitoring astronaut ${currentAstronaut}.
Telemetry: Heart Rate: ${hr} bpm | SpO2: ${spo2}% | Emotion: ${currentEmotion} | Fatigue: ${fatigue}% | Eye Strain: ${strain}% | Alertness: ${alertness}%.

INSTRUCTIONS:
- Respond directly to the user's message as Mythri.
- Keep response under 3 concise sentences.
- Be futuristic, empathetic, calm, and authoritative like a space station AI.
- If astronaut is stressed or fatigued, give specific health guidance (breathing, rest, hydration).
- Always address user as ${currentAstronaut} or Commander/Doctor.`;

    // ─── TIER 1: OpenRouter API (Primary - Verified Working) ───
    const openRouterKey = process.env.OPENROUTER_API_KEY;
    if (openRouterKey) {
      const openRouterModels = ['openai/gpt-4o-mini', 'openai/gpt-3.5-turbo', 'meta-llama/llama-3.1-8b-instruct'];

      for (const modelName of openRouterModels) {
        try {
          const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${openRouterKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'http://localhost:3000',
              'X-Title': 'Mythri Space AI Assistant',
            },
            body: JSON.stringify({
              model: modelName,
              max_tokens: 150,
              temperature: 0.7,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: prompt },
              ],
            }),
          });

          if (res.ok) {
            const data = await res.json();
            const reply = data.choices?.[0]?.message?.content;
            if (reply && reply.trim().length > 0) {
              return NextResponse.json({
                reply: reply.trim(),
                source: `openrouter:${modelName}`,
              });
            }
          }
        } catch (orErr) {
          console.warn(`[Mythri AI] OpenRouter ${modelName} failed:`, orErr);
        }
      }
    }

    // ─── TIER 2: Direct Google Gemini API ───
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const result = await model.generateContent([
          { text: systemPrompt },
          { text: prompt },
        ]);
        const geminiReply = result.response.text();
        if (geminiReply && geminiReply.trim().length > 0) {
          return NextResponse.json({
            reply: geminiReply.trim(),
            source: 'gemini-api',
          });
        }
      } catch (gErr: any) {
        console.warn('[Mythri AI] Gemini Direct API quota/error:', gErr?.message || gErr);
      }
    }

    // ─── TIER 3: Dynamic Onboard NLP Engine (Context-Aware Offline Fallback) ───
    const p = (prompt || '').toLowerCase();
    let reply = '';

    if (p.includes('hello') || p.includes('hi') || p.includes('greetings') || p.includes('hey')) {
      reply = `Greetings ${currentAstronaut}. Mythri AI core is fully operational. All telemetry sensors are active and monitoring your vitals in real time. How may I assist your mission duties today?`;
    } else if (p.includes('who are you') || p.includes('what is mythri') || p.includes('your name')) {
      reply = `I am Mythri, your onboard AI Space Health & Emotion Intelligence Assistant deployed on Horizon-1. My primary directive is keeping you healthy, calm, and mission-focused.`;
    } else if (p.includes('health') || p.includes('status') || p.includes('vitals') || p.includes('report') || p.includes('how am i')) {
      reply = `Health Diagnostic for ${currentAstronaut}: Heart Rate is ${hr} bpm, SpO2 Saturation is ${spo2}%, Alertness is ${alertness}%, and current emotion is classified as ${currentEmotion}. All parameters remain within mission tolerance limits.`;
    } else if (p.includes('stress') || p.includes('anxious') || p.includes('fear') || p.includes('worry') || currentEmotion === 'Stress') {
      reply = `I detect signs of elevated tension (${currentEmotion} state, Heart Rate ${hr} bpm). I recommend starting a 4-7-8 breathing session now. Would you like me to initiate guided oxygen calibration?`;
    } else if (p.includes('tired') || p.includes('fatigue') || p.includes('sleep') || p.includes('exhausted') || currentEmotion === 'Fatigue') {
      reply = `Your ocular blink telemetry indicates fatigue score of ${fatigue}% and eye strain at ${strain}%. Please take a 20-minute restorative sleep break when your current station task completes.`;
    } else if (p.includes('breathing') || p.includes('exercise') || p.includes('relax')) {
      reply = `Initiating respiratory cadence calibration. Inhale slowly for 4 seconds, hold for 7 seconds, and exhale for 8 seconds. I am timing your diaphragm rhythm now.`;
    } else if (p.includes('earth') || p.includes('mission control') || p.includes('contact') || p.includes('message')) {
      reply = `Sub-space telemetry link active. I have prepared an automated transmission log for Earth Mission Control. Signal latency is 142ms with 98% link quality.`;
    } else if (p.includes('emergency') || p.includes('sos') || p.includes('mayday') || p.includes('help')) {
      reply = `MAYDAY PROTOCOL READY: Telemetry broadcast sent to Earth Flight Surgeons. Stay focused ${currentAstronaut}, emergency stabilization subroutines are standby.`;
    } else if (p.includes('thank') || p.includes('thanks') || p.includes('good job')) {
      reply = `You are welcome, ${currentAstronaut}. Mythri AI is dedicated to your safety and mission success. Standing by for further commands.`;
    } else {
      reply = `Acknowledged, ${currentAstronaut}. I have processed your input regarding "${prompt.slice(0, 40)}". Telemetry status is nominal (Heart Rate ${hr} bpm, ${currentEmotion} emotion). Let me know if you require specific vital diagnostic or task assistance.`;
    }

    return NextResponse.json({
      reply,
      source: 'onboard-nlp-engine',
    });
  } catch (error: any) {
    console.error('[Mythri AI] API error:', error);
    return NextResponse.json({
      reply: 'Mythri AI system online. Vitals monitoring active. How can I assist you?',
      source: 'error-fallback',
    });
  }
}
