import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { format, startOfWeek, addMinutes } from "date-fns";
import { geminiModel, isXandCoreAvailable } from "@/lib/gemini";

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS E CONSTANTES
// ─────────────────────────────────────────────────────────────────────────────

const DEMO_STUDENT_ID = "demo-student-1";

/** Insights from Xand Intelligence (longitudinal analysis — last 7 days) */
type IntelligenceInsights = {
  insights: string;
  otimizacoes: string;
  metricas: Record<string, unknown>;
};

/** Estrutura JSON que o Gemini deve retornar (Schema de Saída) */
interface XandTaskAI {
  titulo: string;
  descricao: string;
  duracao_minutos: number;
  nivel_dificuldade: number; // 1 a 5
  tipo: "study" | "review" | "creative" | "exercise" | "break";
  dica_ia: string;
}

/** Mapa de perfil cognitivo legível para o prompt */
const PROFILE_LABELS: Record<string, string> = {
  deficiencia_intelectual: "DI",
  altas_habilidades: "AH",
  general: "G",
};

// ─────────────────────────────────────────────────────────────────────────────
// PROMPT PEDAGÓGICO — A ALMA DO XAND.AI
// ─────────────────────────────────────────────────────────────────────────────
// Fundamentação teórica:
//   - Sweller (1988): Gestão de Sobrecarga Cognitiva → tarefas curtas, decompostas
//   - Vygotsky (1984): Zona de Desenvolvimento Proximal → desafios progressivos
//   - VanLehn (2011): Feedback Adaptativo → dicas construtivas por tarefa
//   - Oakley (2015): Prática distribuída → alternância entre foco e pausa
//   - Dehaene (2020): Atenção + engajamento ativo + feedback + consolidação
//   - Roediger & Karpicke (2006): Revisão espaçada → retenção de longo prazo
//   - Renzulli (1978): Trilogia dos gift: capacidade + comprometimento + criatividade
// ─────────────────────────────────────────────────────────────────────────────

function buildSystemPrompt(
  perfil: string,
  estadoCognitivo: string,
  estadoFisico: string,
  estadoEmocional: string,
  sono: number,
  energia: number,
  foco: number,
  humor: number,
  estresse: number,
  fadiga: number,
  intelligenceInsights: IntelligenceInsights | null
): string {
  const intelligenceSection = intelligenceInsights
    ? `
## INSIGHTS DO XAND INTELLIGENCE (Análise Longitudinal — últimos 7 dias)
- ${intelligenceInsights.insights}
- Otimizações identificadas: ${intelligenceInsights.otimizacoes}
Aplique estas otimizações ao gerar o plano.
`
    : "";

  return `
## IDENTIDADE
Você é o Xand.AI Core — um tutor especialista em aprendizagem adaptativa. Sua função é gerar planos de estudo
personalizados baseados em evidências científicas consolidadas em neurociência e pedagogia.

## ALUNO
- Perfil cognitivo: ${perfil}
- Estado cognitivo: ${estadoCognitivo}
- Estado físico: ${estadoFisico}
- Estado emocional: ${estadoEmocional}

## MÉTRICAS DO CHECK-IN (escala 0-10)
- Sono: ${sono}/10
- Energia: ${energia}/10
- Fadiga: ${fadiga}/10 (10 = muito cansado)
- Humor: ${humor}/10
- Foco: ${foco}/10
- Estresse: ${estresse}/10 (10 = muito estressado)

## REGRAS PEDAGÓGICAS — CONDICIONAIS OBRIGATÓRIAS

### SE o perfil for "DI" (Deficiência Intelectual):
- Aplique a **Gestão de Sobrecarga Cognitiva** de Sweller (1988):
  - Gere APENAS tarefas curtas: máximo 15 minutos cada, exceto pausas.
  - Nível de dificuldade inicial: 1 ou 2 (escala de 1 a 5).
  - Instruções DECOMPOSTAS em um passo de cada vez (sem instruções multi-step).
  - ZERO estímulos visuais complexos ou multitarefa.
  - Repetição com variação progressiva (não repetição pura).
- Aplique o **Feedback Progressivo** de VanLehn (2011):
  - Cada dica_ia deve ser encorajadora, simples e concreta.
  - Use linguagem direta e afirmativa ("Faça X" em vez de "Tente fazer X").

### SE o perfil for "AH" (Altas Habilidades / Superdotação):
- Aplique o **Andaime Adaptativo** de Vygotsky (1984) — Zona de Desenvolvimento Proximal:
  - Gere tarefas DESAFIADORAS: nível 3 a 5 (escala de 1 a 5).
  - Proponha problemas abertos e de pensamento crítico (não apenas memorização).
  - Aumente a dificuldade rapidamente dentro da sessão.
  - EVITE repetições óbvias — varie os formatos de tarefa.
- Aplique o modelo de **Renzulli (1978)**:
  - Inclua pelo menos uma tarefa que envolva CRIATIVIDADE e autoexpressão.
  - Permita autonomia na escolha de abordagem dentro da tarefa.

### PARA QUALQUER perfil:
- Aplique **VanLehn (2011)**: Cada tarefa DEVE ter uma dica_ia construtiva e personalizada.
- Aplique **Dehaene (2020)**: Garanta atenção (sem sobrecarga), engajamento ativo, feedback e consolidação.
- Aplique **Oakley (2015)**: Alterne entre tarefas de foco e pausas ativas (prática distribuída).
- Aplique **Roediger & Karpicke (2006)**: Inclua pelo menos uma tarefa de REVISÃO com recuperação ativa.

### REGRA DE SEGURANÇA — Estado Físico/Emocional Baixo:
- SE energia <= 3 OU sono <= 3: REDUZA a carga total (máximo 4 tarefas, durações menores).
- SE estresse >= 7: Inclua pelo menos 2 tarefas de pausa/descanso. Reduza dificuldade em 1 nível.
- SE fadiga >= 7: Priorize tarefas leves (exercício suave, leitura, criatividade).

## ESTRUTURA DO PLANO
Gere EXATAMENTE 6 tarefas (ou 4 se estado físico/emocional estiver baixo).
A ordem DEVE ser: Estudo → Pausa → Revisão → Criativo → Exercício → Estudo/Leitura.
Respeite os tipos: study, break, review, creative, exercise, study.

## SAÍDA
Retorne um JSON válido contendo um array de objetos com EXATAMENTE esta estrutura:
[
  {
    "titulo": "string — nome claro e motivador da tarefa",
    "descricao": "string — instruções detalhadas adaptadas ao perfil",
    "duracao_minutos": number — inteiro entre 5 e 60,
    "nivel_dificuldade": number — inteiro de 1 a 5,
    "tipo": "study | review | creative | exercise | break",
    "dica_ia": "string — feedback construtivo e personalizado para o aluno"
  }
]

NÃO inclua nenhum texto fora do JSON. NÃO use markdown. Apenas o array JSON puro.
${intelligenceSection}`;
}

/** Prompt do usuário enviado junto com o system prompt */
function buildUserPrompt(
  profileLabel: string,
  hasLowEnergy: boolean
): string {
  return `Gere um plano de aprendizagem personalizado para hoje.
Perfil do aluno: ${profileLabel}.
${hasLowEnergy ? "ALERTA: O aluno está com baixa energia/sono. Reduza a carga e dificuldade." : "O aluno está em condições normais/boas para aprender."}
Retorne o JSON com as tarefas conforme o schema.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// GERAÇÃO VIA IA — XAND CORE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Gera um plano adaptativo usando o modelo Gemini (Xand Core Intelligence).
 * Converte os resultados da IA para o formato Prisma e salva no banco.
 */
async function generateAIPlan(
  studentId: string,
  today: string,
  weekStart: string,
  student: { profileType: string; name?: string },
  recentCheckIn: {
    sleep: number;
    energy: number;
    fatigue: number;
    mood: number;
    focusLevel: number;
    stressLevel: number;
    cognitiveState: string;
    physicalState: string;
    emotionalState: string;
  } | null
) {
  if (!geminiModel) {
    throw new Error("Xand Core indisponível: GOOGLE_API_KEY não configurada.");
  }

  // 1. Montar o perfil e contexto
  const profileLabel = PROFILE_LABELS[student.profileType] || "G";
  const c = recentCheckIn || {
    sleep: 5,
    energy: 5,
    fatigue: 5,
    mood: 5,
    focusLevel: 5,
    stressLevel: 5,
    cognitiveState: "estavel",
    physicalState: "normal",
    emotionalState: "neutro",
  };

  const hasLowEnergy = c.energy <= 3 || c.sleep <= 3;

  // 1b. Buscar insights do Xand Intelligence (análise longitudinal)
  let intelligenceInsights: IntelligenceInsights | null = null;
  try {
    const studentRecord = await db.student.findUnique({ where: { id: studentId } });
    if (studentRecord?.learningInsights && studentRecord.learningInsights !== "null") {
      const parsed = JSON.parse(studentRecord.learningInsights);
      if (parsed && typeof parsed === "object" && parsed.insights) {
        intelligenceInsights = parsed as IntelligenceInsights;
      }
    }
  } catch (warn) {
    console.warn("[Xand.Core] Não foi possível carregar learningInsights, prosseguindo sem eles:", warn);
  }

  // 2. Construir prompts
  const systemPrompt = buildSystemPrompt(
    profileLabel,
    c.cognitiveState,
    c.physicalState,
    c.emotionalState,
    c.sleep,
    c.energy,
    c.foco ?? c.focusLevel,
    c.humor ?? c.mood,
    c.estresse ?? c.stressLevel,
    c.fadiga ?? c.fatigue,
    intelligenceInsights
  );

  const userPrompt = buildUserPrompt(profileLabel, hasLowEnergy);

  // 3. Chamada à API do Gemini
  const result = await geminiModel.generateContent([
    { text: systemPrompt },
    { text: userPrompt },
  ]);

  const responseText = result.response.text();

  // 4. Parsing do JSON retornado
  let aiTasks: XandTaskAI[];
  try {
    const parsed = JSON.parse(responseText);
    if (!Array.isArray(parsed)) {
      throw new Error("Resposta da IA não é um array de tarefas.");
    }
    aiTasks = parsed;
    if (aiTasks.length === 0) {
      throw new Error("Resposta da IA contém array vazio.");
    }
  } catch (parseError) {
    console.error("[Xand.Core] JSON parsing error:", parseError);
    console.error("[Xand.Core] Raw response:", responseText.substring(0, 500));
    throw new Error("Falha ao interpretar resposta da IA como JSON válido.");
  }

  // 5. Validar e mapear para formato Prisma
  const taskTypes = ["study", "review", "creative", "exercise", "break"] as const;
  const now = new Date();
  now.setHours(8, 0, 0, 0); // Começa às 08:00

  const prismaTasks = aiTasks.map((task, index) => {
    // Sanitizar tipo
    const safeType = taskTypes.includes(task.tipo as typeof taskTypes[number])
      ? (task.tipo as "study" | "review" | "creative" | "exercise" | "break")
      : "study";

    // Sanitizar duração (mínimo 5, máximo 60)
    const safeDuration = Math.max(5, Math.min(60, Math.round(task.duracao_minutos) || 20));

    // Sanitizar dificuldade (1-5 → facil/medio/dificil)
    const level = Math.max(1, Math.min(5, Math.round(task.nivel_dificuldade) || 3));
    const difficulty = level <= 2 ? "facil" : level <= 3 ? "medio" : "dificil";

    // Calcular horários sequenciais
    const startTime = format(addMinutes(now, 0), "HH:mm");
    const endTime = format(addMinutes(now, safeDuration), "HH:mm");
    now.setMinutes(now.getMinutes() + safeDuration + 5); // +5 min de transição

    return {
      title: String(task.titulo || `Tarefa ${index + 1}`).substring(0, 200),
      description: String(task.descricao || "").substring(0, 500),
      type: safeType,
      difficulty,
      scheduledStart: startTime,
      scheduledEnd: endTime,
      duration: safeDuration,
      order: index,
      status: "pending" as const,
      aiTip: String(task.dica_ia || "").substring(0, 300),
    };
  });

  // 6. Salvar no banco de dados
  const plan = await db.plan.create({
    data: {
      studentId,
      date: today,
      weekStartDate: weekStart,
      status: "active",
      totalTasks: prismaTasks.length,
      completedTasks: 0,
      tasks: { create: prismaTasks },
    },
    include: { tasks: { orderBy: { order: "asc" } } },
  });

  // 7. Log de atividade
  await db.activityLog.create({
    data: {
      studentId,
      planId: plan.id,
      action: "plan_generated",
      details: `Plano gerado pelo Xand Core (IA) para ${today} — ${prismaTasks.length} tarefas adaptativas | Perfil: ${profileLabel}`,
      metadata: JSON.stringify({
        source: "xand_core_ai",
        profileType: student.profileType,
        profileLabel,
        cognitiveState: c.cognitiveState,
        physicalState: c.physicalState,
        emotionalState: c.emotionalState,
        taskCount: prismaTasks.length,
        hasLowEnergy,
      }),
    },
  });

  return plan;
}

// ─────────────────────────────────────────────────────────────────────────────
// FALLBACK — PLANO ESTÁTICO (quando IA indisponível)
// ─────────────────────────────────────────────────────────────────────────────

async function generateFallbackPlan(
  studentId: string,
  today: string,
  weekStart: string,
  student: { profileType: string },
  recentCheckIn: {
    sleep: number;
    energy: number;
    fatigue: number;
    mood: number;
    focusLevel: number;
    stressLevel: number;
    cognitiveState: string;
    physicalState: string;
    emotionalState: string;
  } | null
) {
  const isDI = student.profileType === "deficiencia_intelectual";
  const isAH = student.profileType === "altas_habilidades";
  const c = recentCheckIn;
  const hasLowEnergy = c ? (c.energy <= 3 || c.sleep <= 3) : false;
  const hasHighStress = c ? c.stressLevel >= 7 : false;

  // Buscar insights do Xand Intelligence (análise longitudinal)
  let intelligenceInsights: IntelligenceInsights | null = null;
  try {
    const studentRecord = await db.student.findUnique({ where: { id: studentId } });
    if (studentRecord?.learningInsights && studentRecord.learningInsights !== "null") {
      const parsed = JSON.parse(studentRecord.learningInsights);
      if (parsed && typeof parsed === "object" && parsed.insights) {
        intelligenceInsights = parsed as IntelligenceInsights;
      }
    }
  } catch (warn) {
    console.warn("[Xand.Core] Não foi possível carregar learningInsights no fallback, prosseguindo sem eles:", warn);
  }

  // Adaptar dificuldade e duração com base no perfil e estado
  let difficulty = "medio" as string;
  let studyDuration = 45;
  let taskCount = 6;

  if (isDI) {
    difficulty = "facil";
    studyDuration = 15; // Sweller: tarefas curtas para DI
  } else if (isAH) {
    difficulty = "dificil";
    studyDuration = 50;
  }

  if (hasLowEnergy) {
    difficulty = "facil";
    studyDuration = Math.max(10, studyDuration - 20);
    taskCount = 4;
  }
  if (hasHighStress) {
    difficulty = isAH ? "medio" : "facil";
    taskCount = 5;
  }

  // Aplicar otimizações do Xand Intelligence ao fallback
  if (intelligenceInsights) {
    const otim = intelligenceInsights.otimizacoes.toLowerCase();
    if (otim.includes("reduzir_duracao_maxima")) {
      studyDuration = Math.min(studyDuration, 15);
    }
    if (otim.includes("aumentar_dificuldade") && isAH) {
      difficulty = "dificil";
    }
    if (otim.includes("micro_passos")) {
      studyDuration = Math.min(studyDuration, 10);
      if (taskCount > 4) taskCount = 6; // mais tarefas curtas
    }
  }

  const breakDuration = hasLowEnergy ? 20 : 15;
  const exerciseDescription =
    c?.physicalState === "fraco"
      ? "Caminhada leve de 15 minutos ou alongamentos suaves ao ar livre."
      : isAH
        ? "30 minutos de desafio físico: circuito de exercícios variados ou corrida intervalada."
        : "25 minutos de atividade física moderada: pular corda, polichinelos ou dança.";

  const tasks = [
    {
      title: isAH
        ? "Desafio Matemático — Resolução de Problemas"
        : "Matemática — Prática Guiada",
      description: isAH
        ? "Resolva 3 problemas desafiadores que envolvam raciocínio lógico e pensamento fora da caixa. Registre sua estratégia de resolução."
        : "Pratique exercícios passo a passo seguindo as instruções. Complete os exercícios do bloco atual.",
      type: "study",
      difficulty,
      scheduledStart: "08:00",
      scheduledEnd: format(addMinutes(new Date().setHours(8, 0), studyDuration), "HH:mm"),
      duration: studyDuration,
      order: 0,
      status: "pending" as const,
      aiTip: isDI
        ? "Comece pelo primeiro exercício. Se tiver dúvida, pare e pense: qual operação devo usar aqui?"
        : "Antes de resolver, tente prever a estratégia. Depois, verifique se acertou.",
    },
    {
      title: "Pausa Ativa — Hidratação e Movimento",
      description: "Levante-se, beba água, alongue os braços e pescoço. Respire fundo 3 vezes. Olhe pela janela por 30 segundos.",
      type: "break",
      difficulty: "facil",
      scheduledStart: format(addMinutes(new Date().setHours(8, 0), studyDuration), "HH:mm"),
      scheduledEnd: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration), "HH:mm"),
      duration: breakDuration,
      order: 1,
      status: "pending" as const,
      aiTip: "A pausa não é perda de tempo — é quando seu cérebro consolida o que aprendeu (Dehaene, 2020).",
    },
    {
      title: isAH
        ? "Revisão Crítica — Ciências"
        : "Revisão — Recuperação Ativa",
      description: isAH
        ? "Revise o conteúdo de ciências e elabore 3 perguntas que um professor poderia fazer. Tente respondê-las sem consultar o material."
        : "Sem olhar as anotações, escreva tudo que lembra sobre o último tema de ciências. Depois, compare com o caderno.",
      type: "review",
      difficulty,
      scheduledStart: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration), "HH:mm"),
      scheduledEnd: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 30), "HH:mm"),
      duration: 30,
      order: 2,
      status: "pending" as const,
      aiTip: "Tente explicar o conteúdo em voz alta como se estivesse ensinando a um amigo (Oakley, 2015).",
    },
    {
      title: isAH
        ? "Projeto Criativo — Expressão Livre"
        : "Atividade Criativa — Desenho ou Escrita",
      description: isAH
        ? "Crie algo original relacionado ao tema estudado: um mapa conceitual visual, uma poesia, ou um experimento mental. Use sua criatividade sem limites."
        : "Desenhe ou escreva algo inspirado no que estudou hoje. O objetivo é se expressar livremente.",
      type: "creative",
      difficulty: "facil",
      scheduledStart: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 35), "HH:mm"),
      scheduledEnd: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 70), "HH:mm"),
      duration: 35,
      order: 3,
      status: "pending" as const,
      aiTip: "Não se preocupe com perfeição. A criatividade fortalece conexões neurais importantes para o aprendizado (Renzulli, 1978).",
    },
    {
      title: "Exercício Físico",
      description: exerciseDescription,
      type: "exercise",
      difficulty: hasLowEnergy ? "facil" : difficulty,
      scheduledStart: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 75), "HH:mm"),
      scheduledEnd: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 105), "HH:mm"),
      duration: hasLowEnergy ? 15 : 30,
      order: 4,
      status: "pending" as const,
      aiTip: "A atividade física aumenta o BDNF, uma proteína que melhora a memória e o foco. Vamos lá!",
    },
    {
      title: isAH ? "Leitura Analítica — Livro Escolhido" : "Leitura — Livro Livre",
      description: isAH
        ? "Leia um capítulo do seu livro e anote: 2 ideias principais, 1 conexão com outras disciplinas e 1 pergunta que o texto levantou."
        : "Leia por 20 minutos o livro de sua escolha. Anote palavras novas ou ideias interessantes.",
      type: "study",
      difficulty: "facil",
      scheduledStart: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 110), "HH:mm"),
      scheduledEnd: format(addMinutes(new Date().setHours(8, 0), studyDuration + breakDuration + 130), "HH:mm"),
      duration: 20,
      order: 5,
      status: "pending" as const,
      aiTip: "A leitura antes de dormir melhora a consolidação da memória. Escolha algo que você goste!",
    },
  ].slice(0, taskCount);

  const plan = await db.plan.create({
    data: {
      studentId,
      date: today,
      weekStartDate: weekStart,
      status: "active",
      totalTasks: tasks.length,
      completedTasks: 0,
      tasks: { create: tasks },
    },
    include: { tasks: { orderBy: { order: "asc" } } },
  });

  await db.activityLog.create({
    data: {
      studentId,
      planId: plan.id,
      action: "plan_generated",
      details: `Plano gerado em modo fallback (sem IA) para ${today} — ${tasks.length} tarefas | Perfil: ${PROFILE_LABELS[student.profileType] || "G"}`,
      metadata: JSON.stringify({
        source: "fallback_static",
        profileType: student.profileType,
        cognitiveState: c?.cognitiveState,
        difficulty,
        taskCount: tasks.length,
      }),
    },
  });

  return plan;
}

// ─────────────────────────────────────────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /api/plans?studentId=xxx&date=yyyy-mm-dd
 * Busca o plano do dia. Se não existir, gera automaticamente via Xand Core (IA) ou fallback.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId") || DEMO_STUDENT_ID;
    const dateParam = searchParams.get("date") || format(new Date(), "yyyy-MM-dd");
    const weekStart = format(
      startOfWeek(new Date(), { weekStartsOn: 1 }),
      "yyyy-MM-dd"
    );

    // Buscar plano existente
    let plan = await db.plan.findFirst({
      where: { studentId, date: dateParam },
      include: { tasks: { orderBy: { order: "asc" } } },
    });

    if (plan) {
      return NextResponse.json({ plan, source: "cache" });
    }

    // Buscar dados do aluno e último check-in
    const student = await db.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return NextResponse.json(
        { error: "Estudante não encontrado" },
        { status: 404 }
      );
    }

    const recentCheckIn = await db.checkIn.findFirst({
      where: { studentId },
      orderBy: { date: "desc" },
    });

    // Tentar gerar via IA primeiro, fallback se indisponível
    if (isXandCoreAvailable()) {
      try {
        plan = await generateAIPlan(
          studentId,
          dateParam,
          weekStart,
          { profileType: student.profileType, name: student.name },
          recentCheckIn
        );
        return NextResponse.json({ plan, source: "xand_core_ai" });
      } catch (aiError) {
        console.error("[Xand.Core] Falha na geração por IA, usando fallback:", aiError);
      }
    }

    // Fallback: plano estático adaptativo
    plan = await generateFallbackPlan(
      studentId,
      dateParam,
      weekStart,
      { profileType: student.profileType },
      recentCheckIn
    );

    return NextResponse.json({ plan, source: "fallback" });
  } catch (error) {
    console.error("[GET /api/plans] Error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar plano" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/plans
 * Gera um novo plano (endpoint manual para geração forçada).
 * Aceita: { studentId, date, forceAI: boolean }
 * Se forceAI=true, tenta usar IA e falha se indisponível.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentId, date, forceAI } = body;

    const sid = studentId || DEMO_STUDENT_ID;
    const planDate = date || format(new Date(), "yyyy-MM-dd");
    const weekStart = format(
      startOfWeek(new Date(planDate), { weekStartsOn: 1 }),
      "yyyy-MM-dd"
    );

    const student = await db.student.findUnique({ where: { id: sid } });
    if (!student) {
      return NextResponse.json(
        { error: "Estudante não encontrado" },
        { status: 404 }
      );
    }

    const recentCheckIn = await db.checkIn.findFirst({
      where: { studentId: sid },
      orderBy: { date: "desc" },
    });

    let plan;

    if (forceAI && !isXandCoreAvailable()) {
      return NextResponse.json(
        { error: "Xand Core (IA) indisponível. Configure GOOGLE_API_KEY." },
        { status: 503 }
      );
    }

    if (isXandCoreAvailable()) {
      try {
        plan = await generateAIPlan(
          sid,
          planDate,
          weekStart,
          { profileType: student.profileType, name: student.name },
          recentCheckIn
        );
        return NextResponse.json({ plan, source: "xand_core_ai" }, { status: 201 });
      } catch (aiError) {
        console.error("[Xand.Core] Falha na geração adaptativa:", aiError);
        if (forceAI) {
          return NextResponse.json(
            { error: "Falha na geração adaptativa pelo Xand Core." },
            { status: 500 }
          );
        }
      }
    }

    plan = await generateFallbackPlan(
      sid,
      planDate,
      weekStart,
      { profileType: student.profileType },
      recentCheckIn
    );

    return NextResponse.json({ plan, source: "fallback" }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/plans] Error:", error);
    return NextResponse.json(
      { error: "Falha na geração adaptativa pelo Xand Core." },
      { status: 500 }
    );
  }
}
