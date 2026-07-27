import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEMO_STUDENT_ID = "demo-student-1";

/**
 * GET /api/student
 * Get or create the demo student
 */
export async function GET() {
  try {
    let student = await db.student.findUnique({
      where: { id: DEMO_STUDENT_ID },
    });

    if (!student) {
      student = await db.student.create({
        data: {
          id: DEMO_STUDENT_ID,
          name: "Estudante Demonstra\u00e7\u00e3o",
          email: "demo@xand.ai",
          profileType: "general",
          grade: "6\u00ba Ano",
          school: "Escola Municipal Exemplo",
          goals: JSON.stringify([
            "Melhorar em matem\u00e1tica",
            "Desenvolver h\u00e1bitos de estudo",
            "Ler mais livros",
          ]),
          preferences: JSON.stringify({
            preferredSubjects: ["Matem\u00e1tica", "Ci\u00eancias", "Portugu\u00eas"],
            studyStyle: "visual",
            preferredTime: "morning",
          }),
        },
      });
    }

    return NextResponse.json({ student });
  } catch (error) {
    console.error("[GET /api/student] Error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar estudante" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/student
 * Update student profile
 */
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, email, profileType, dateOfBirth, school, grade, goals, preferences } = body;

    const studentId = id || DEMO_STUDENT_ID;

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (profileType !== undefined) updateData.profileType = profileType;
    if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth;
    if (school !== undefined) updateData.school = school;
    if (grade !== undefined) updateData.grade = grade;
    if (goals !== undefined) updateData.goals = typeof goals === "string" ? goals : JSON.stringify(goals);
    if (preferences !== undefined) updateData.preferences = typeof preferences === "string" ? preferences : JSON.stringify(preferences);

    const student = await db.student.update({
      where: { id: studentId },
      data: updateData,
    });

    return NextResponse.json({ student });
  } catch (error) {
    console.error("[PUT /api/student] Error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar estudante" },
      { status: 500 }
    );
  }
}
