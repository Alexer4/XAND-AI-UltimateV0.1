import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { format } from "date-fns";
import { geminiModel, isXandCoreAvailable } from "@/lib/gemini";

// ─────────────────────────────────────────────────────────────────────────────
// XAND EXECUTE — Motor de Execução em Tempo Real
// ─────────────────────────────────────────────────────────────────────────────
// Fundamentação teórica:
//   - Vygotsky (1984): Zona de Desenvolvimento Proximal (ZDP) — andaime adaptativo
//   - Sweller (1988): Gestão de Sobrecarga Cognitiva — micro-passos para DI
//   - VanLehn (2011): Feedback Progressivo — intervenções construtivas
//   - Dehaene (2020): Engajamento ativo e feedback imediato
// ─────────────────────────────────────────────────────────────────────────────

const VALID_STATUSES = ["pending", "in_progress", "completed", "skipped", "paused", "needs_help"];

const ACTION_MAP: Record<string, string> = {
  in_progress: "task_started",
  completed: "task_completed",
  paused: "task_paused",
  skipped: "task_skipped",
  needs_help: "task_needs_help",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "pendente",
  in_progress: "em andamento",
  completed: "concluida",
  skipped: "pulada",
  paused: "pausada",
  needs_help: "precisa de ajuda",
};

// ─────────────────────────────────────────────────────────────────────────────
// MOTOR DE INTERVENÇÃO — Andaime Adaptativo (Gemini)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Prompt pedagógico para intervenção em tempo real.
 * Baseado em Vygotsky (ZDP): fornece o andaime mínimo necessário para o aluno avançar.
 * Para DI: micro-passo extremamente simples e concreto.
 * Para AH: pista provocativa que estimula pensamento crítico sem dar a resposta.
 */
function buildInterventionPrompt(
  taskTitle: string,
  taskDescription: string,
  profileType: string,
  studentName: string
): { systemPrompt: string; userPrompt: string } {
  const isDI = profileType === "deficiencia_intelectual";
  const isAH = profileType === "altas_habilidades";

  const systemPrompt = `
## IDENTIDADE
Você é o Xand.AI Execute — um tutor inteligente em tempo real. Sua função é fornecer intervenções
pedagógicas baseadas na Zona de Desenvolvimento Proximal (ZDP) de Vygotsky (1984).

## ALUNO
- Nome: ${studentName}
- Perfil cognitivo: ${isDI ? "Deficiência Intelectual (DI)" : isAH ? "Altas Habilidades (AH)" : "Geral"}

## TAREFA ATUAL
- Título: "${taskTitle}"
- Descrição: "${taskDescription}"

## REGRAS DE INTERVENÇÃO — CONDICIONAIS OBRIGATÓRIAS

### SE o perfil for "DI" (Deficiência Intelectual):
- Aplique **Sweller (1988)** — Gestão de Sobrecarga Cognitiva:
  - Quebre a tarefa em **UM ÚNICO micro-passo** extremamente simples e concreto.
  - Use linguagem DIRETA e AFIRMATIVA ("Faça X", "Escreva Y").
  - MÁXIMO de 2 frases curtas. Frases simples, sem subordinadas.
  - ZERO jargão técnico. ZERO abstrações.
  - Inclua um exemplo concreto se possível.
- O aluno NÃO deve sentir frustração. A intervenção deve ser calorosa e encorajadora.

### SE o perfil for "AH" (Altas Habilidades / Superdotação):
- Aplique **Vygotsky (1984)** — Andaime na ZDP:
  - Dê uma **PISTA PROVOCATIVA** que incentive o pensamento crítico.
  - NÃO dê a resposta direta. NÃO resolva a tarefa pelo aluno.
  - Faça uma PERGUNTA GUIADA que leve o aluno a descobrir o caminho.
  - Desafie o aluno a reconsiderar sua abordagem de forma construtiva.
  - Máximo de 3 frases. Tom respeitoso, tratando-o como um parceiro intelectual.

### PARA QUALQUER perfil:
- Aplique **VanLehn (2011)** — Feedback Progressivo:
  - A intervenção deve ser o mínimo necessário para que o aluno avance.
  - Não sobrecarregue de informação. Menos é mais.
- Aplique **Dehaene (2020)** — Engajamento Ativo:
  - Inclua uma chamada à ação clara ("Tente agora...", "Pense sobre...").
- SEMPRE inclua um tom de encorajamento no final.

## SAÍDA
Retorne EXATAMENTE um JSON com esta estrutura (nenhum texto adicional):
{ "intervention": "string — a mensagem de intervenção pedagógica" }
`;

  const userPrompt = `O aluno está travado na tarefa "${taskTitle}" e pediu ajuda.
Forneça a intervenção pedagógica apropriada para o perfil ${isDI ? "DI" : isAH ? "AH" : "Geral"}.
Lembre-se: para DI, quebre em um micro-passo simples. Para AH, dê uma pista provocativa.
Retorne apenas o JSON: { "intervention": "..." }`;

  return { systemPrompt, userPrompt };
}

/**
 * Aciona o Gemini para gerar uma intervenção pedagógica adaptativa.
 * Retorna a string de intervenção ou null em caso de falha.
 */
async function generateAdaptiveIntervention(
  taskTitle: string,
  taskDescription: string,
  profileType: string,
  studentName: string
): Promise<string | null> {
  if (!geminiModel || !isXandCoreAvailable()) {
    // Fallback: intervenção genérica baseada no perfil
    if (profileType === "deficiencia_intelectual") {
      return `Vamos por partes! Pare por um momento, respire fundo. Agora, olhe novamente para o primeiro passo da tarefa "${taskTitle}" e tente fazer apenas essa primeira parte. Voce consegue!`;
    }
    if (profileType === "altas_habilidades") {
      return `Interessante que voce travou aqui! Isso pode ser um sinal de que voce esta prestes a fazer uma descoberta importante. Que abordagem diferente voce poderia tentar para "${taskTitle}"? Pense em uma analogia ou metodo que voce ainda nao considerou.`;
    }
    return `Esta com dificuldades em "${taskTitle}"? Tente fazer uma pausa de 2 minutos, respire fundo 3 vezes, e depois retome com uma nova perspectiva. Divida a tarefa em partes menores e comece pela mais simples.`;
  }

  try {
    const { systemPrompt, userPrompt } = buildInterventionPrompt(
      taskTitle,
      taskDescription || "",
      profileType,
      studentName
    );

    const result = await geminiModel.generateContent([
      { text: systemPrompt },
      { text: userPrompt },
    ]);

    const responseText = result.response.text();

    // Parsear JSON estrito: { "intervention": "..." }
    try {
      const parsed = JSON.parse(responseText);
      if (parsed.intervention && typeof parsed.intervention === "string") {
        return parsed.intervention.substring(0, 500); // Limitar tamanho
      }
    } catch {
      console.error("[Xand.Execute] Falha ao parsear JSON de intervenção:", responseText.substring(0, 200));
    }

    return null;
  } catch (error) {
    console.error("[Xand.Execute] Erro na geração de intervenção:", error);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * PUT /api/tasks
 * Xand Execute — Atualiza o status de uma tarefa.
 *
 * Funcionalidades:
 * 1. Atualização de Status: pending, in_progress, completed, skipped, paused, needs_help
 * 2. Log de Atividade (Xand Intelligence): registra toda mudança de status com timestamp
 * 3. Motor de Intervenção: se needs_help, aciona Gemini para andaime adaptativo
 * 4. Recálculo de Progresso: atualiza porcentagem e status do plano pai
 */
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { taskId, status, notes } = body;

    // ── Validação de entrada ──
    if (!taskId) {
      return NextResponse.json({ error: "taskId e obrigatorio" }, { status: 400 });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Status invalido. Use: " + VALID_STATUSES.join(", ") },
        { status: 400 }
      );
    }

    // ── Buscar tarefa existente com plano e aluno ──
    const existingTask = await db.planTask.findUnique({
      where: { id: taskId },
      include: {
        plan: {
          include: {
            student: true,
          },
        },
      },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Tarefa nao encontrada" }, { status: 404 });
    }

    const previousStatus = existingTask.status;
    const student = existingTask.plan.student;
    const timestamp = format(new Date(), "yyyy-MM-dd HH:mm:ss");

    // ── Montar dados de atualização ──
    const updateData: Record<string, unknown> = { status };

    if (status === "completed" && !existingTask.completedAt) {
      updateData.completedAt = timestamp;
    }
    if (status !== "completed") {
      updateData.completedAt = null;
    }
    if (notes !== undefined) {
      updateData.notes = notes;
    }

    // ── Atualizar tarefa no banco ──
    const task = await db.planTask.update({
      where: { id: taskId },
      data: updateData,
    });

    // ── Log de Atividade (Xand Intelligence base) ──
    const actionName = ACTION_MAP[status];
    if (actionName) {
      await db.activityLog.create({
        data: {
          studentId: existingTask.plan.studentId,
          planId: existingTask.planId,
          taskId: existingTask.id,
          taskTitle: existingTask.title,
          action: actionName,
          details: `Tarefa "${existingTask.title}" alterada de "${STATUS_LABELS[previousStatus] || previousStatus}" para "${STATUS_LABELS[status] || status}"`,
          metadata: JSON.stringify({
            previousStatus,
            newStatus: status,
            timestamp,
            taskType: existingTask.type,
            taskDifficulty: existingTask.difficulty,
          }),
        },
      });
    }

    // ── Motor de Intervenção — needs_help ──
    let intervention: string | null = null;

    if (status === "needs_help") {
      const profileType = student.profileType || "general";
      const studentName = student.name || "Estudante";

      intervention = await generateAdaptiveIntervention(
        existingTask.title,
        existingTask.description || "",
        profileType,
        studentName
      );

      // Se gerou intervenção, atualizar aiTip da tarefa com a intervenção
      if (intervention) {
        await db.planTask.update({
          where: { id: taskId },
          data: { aiTip: intervention },
        });

        // Log da intervenção
        await db.activityLog.create({
          data: {
            studentId: existingTask.plan.studentId,
            planId: existingTask.planId,
            taskId: existingTask.id,
            taskTitle: existingTask.title,
            action: "intervention_generated",
            details: `Andaime adaptativo ativado para "${existingTask.title}" | Perfil: ${profileType}`,
            metadata: JSON.stringify({
              profileType,
              interventionSource: isXandCoreAvailable() ? "xand_execute_ai" : "fallback",
              intervention: intervention.substring(0, 300),
              timestamp,
            }),
          },
        });
      }
    }

    // ── Recálculo de Progresso ──
    // Conta tarefas concluídas e puladas (ambas marcam "progresso")
    const completedCount = await db.planTask.count({
      where: { planId: existingTask.planId, status: "completed" },
    });

    const skippedCount = await db.planTask.count({
      where: { planId: existingTask.planId, status: "skipped" },
    });

    const totalCount = await db.planTask.count({
      where: { planId: existingTask.planId },
    });

    const finishedCount = completedCount + skippedCount;
    const progressPercentage = totalCount > 0
      ? Math.round((finishedCount / totalCount) * 100)
      : 0;

    // Determinar status do plano
    let planStatus = existingTask.plan.status;
    if (progressPercentage >= 100) {
      planStatus = "completed";
    } else if (progressPercentage > 0) {
      planStatus = "in_progress";
    }

    // Atualizar plano com novo progresso
    await db.plan.update({
      where: { id: existingTask.planId },
      data: {
        completedTasks: completedCount,
        status: planStatus,
      },
    });

    // ── Construir resposta ──
    const responseData: Record<string, unknown> = {
      task,
      progress: {
        completed: completedCount,
        skipped: skippedCount,
        total: totalCount,
        percentage: progressPercentage,
        planStatus,
      },
    };

    // Incluir intervenção se disponível
    if (intervention) {
      responseData.intervention = intervention;
      responseData.interventionSource = isXandCoreAvailable() ? "xand_execute_ai" : "fallback";
    }

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("[PUT /api/tasks] Error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar tarefa no Xand Execute" },
      { status: 500 }
    );
  }
}
