import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEMO_STUDENT_ID = "demo-student-1";

/**
 * GET /api/activity?studentId=demo-student-1&limit=20
 * Get recent activity logs
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId") || DEMO_STUDENT_ID;
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const action = searchParams.get("action");

    const where: Record<string, string> = { studentId };
    if (action) {
      where.action = action;
    }

    const logs = await db.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json({ logs });
  } catch (error) {
    console.error("[GET /api/activity] Error:", error);
    return NextResponse.json({ error: "Erro ao buscar atividades" }, { status: 500 });
  }
}

/**
 * POST /api/activity
 * Create activity log entry
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentId, planId, taskId, taskTitle, action, details, metadata } = body;

    const sid = studentId || DEMO_STUDENT_ID;

    if (!action) {
      return NextResponse.json({ error: "action e obrigatorio" }, { status: 400 });
    }

    const log = await db.activityLog.create({
      data: {
        studentId: sid,
        planId: planId || null,
        taskId: taskId || null,
        taskTitle: taskTitle || null,
        action,
        details: details || null,
        metadata: metadata ? (typeof metadata === "string" ? metadata : JSON.stringify(metadata)) : null,
      },
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/activity] Error:", error);
    return NextResponse.json({ error: "Erro ao criar atividade" }, { status: 500 });
  }
}
