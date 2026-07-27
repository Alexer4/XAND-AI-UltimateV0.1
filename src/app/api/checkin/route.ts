import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { format } from "date-fns";

const DEMO_STUDENT_ID = "demo-student-1";

/**
 * Compute derived states from check-in values
 */
function computeStates(data: {
  sleep: number;
  energy: number;
  fatigue: number;
  mood: number;
  focusLevel: number;
  stressLevel: number;
}) {
  const { sleep, energy, fatigue, mood, focusLevel, stressLevel } = data;

  // Cognitive state: based on focus, sleep, and energy
  const cognitiveScore = (focusLevel + sleep + energy) / 3;
  const cognitiveState = cognitiveScore >= 7 ? "elevado" : cognitiveScore >= 4 ? "estavel" : "baixo";

  // Physical state: based on energy, fatigue (inverted), and sleep
  const physicalScore = (energy + (10 - fatigue) + sleep) / 3;
  const physicalState = physicalScore >= 7 ? "forte" : physicalScore >= 4 ? "normal" : "fraco";

  // Emotional state: based on mood and stress (inverted)
  const emotionalScore = (mood + (10 - stressLevel)) / 2;
  const emotionalState = emotionalScore >= 7 ? "positivo" : emotionalScore >= 4 ? "neutro" : "negativo";

  return { cognitiveState, physicalState, emotionalState };
}

/**
 * POST /api/checkin
 * Submit a daily check-in
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentId, sleep, energy, fatigue, mood, focusLevel, stressLevel, notes } = body;

    const sid = studentId || DEMO_STUDENT_ID;
    const today = format(new Date(), "yyyy-MM-dd");

    // Validate ranges
    const validate = (val: number, name: string) => {
      if (typeof val !== "number" || val < 0 || val > 10) {
        throw new Error(`${name} deve ser um número entre 0 e 10`);
      }
    };
    validate(sleep, "Sono");
    validate(energy, "Energia");
    validate(fatigue, "Fadiga");
    validate(mood, "Humor");
    validate(focusLevel, "Nível de foco");
    validate(stressLevel, "Nível de estresse");

    const { cognitiveState, physicalState, emotionalState } = computeStates({
      sleep,
      energy,
      fatigue,
      mood,
      focusLevel,
      stressLevel,
    });

    const checkIn = await db.checkIn.create({
      data: {
        studentId: sid,
        date: today,
        sleep,
        energy,
        fatigue,
        mood,
        focusLevel,
        stressLevel,
        notes: notes || null,
        cognitiveState,
        physicalState,
        emotionalState,
      },
    });

    // Create activity log
    await db.activityLog.create({
      data: {
        studentId: sid,
        action: "checkin",
        details: `Check-in do dia ${today} - Cognitivo: ${cognitiveState}, Físico: ${physicalState}, Emocional: ${emotionalState}`,
        metadata: JSON.stringify({
          sleep, energy, fatigue, mood, focusLevel, stressLevel,
          cognitiveState, physicalState, emotionalState,
        }),
      },
    });

    return NextResponse.json({ checkIn }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/checkin] Error:", error);
    const message = error instanceof Error ? error.message : "Erro ao registrar check-in";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * GET /api/checkin?studentId=demo-student-1&limit=7
 * Get today's check-in or recent check-ins
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId") || DEMO_STUDENT_ID;
    const limit = parseInt(searchParams.get("limit") || "7", 10);
    const dateParam = searchParams.get("date");

    if (dateParam) {
      // Get check-in for specific date
      const checkIn = await db.checkIn.findFirst({
        where: {
          studentId,
          date: dateParam,
        },
      });
      return NextResponse.json({ checkIn });
    }

    // Get recent check-ins
    const checkIns = await db.checkIn.findMany({
      where: { studentId },
      orderBy: { date: "desc" },
      take: limit,
    });

    return NextResponse.json({ checkIns });
  } catch (error) {
    console.error("[GET /api/checkin] Error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar check-ins" },
      { status: 500 }
    );
  }
}
