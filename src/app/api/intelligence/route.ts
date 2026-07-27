import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subDays, format } from "date-fns";
import { geminiModel, isXandCoreAvailable } from "@/lib/gemini";

// ─────────────────────────────────────────────────────────────────────────────
// XAND INTELLIGENCE — Análise Longitudinal de Aprendizagem
// ─────────────────────────────────────────────────────────────────────────────
// Coleta dados dos últimos 7 dias (ActivityLog + CheckIn), identifica padrões
// de aprendizagem via Google Gemini, e persiste insights no Student.
//
// Integração Xand Core:
//   Os insights gerados aqui são consumidos automaticamente pelo Xand Core
//   (/api/plans) para personalizar a geração de planos adaptativos.
//   Quando o aluno tem learningInsights, o prompt pedagógico do Core inclui
//   uma seção "INSIGHTS DO XAND INTELLIGENCE" com otimizações concretas.
// ─────────────────────────────────────────────────────────────────────────────

const DEMO_STUDENT_ID = "demo-student-1";

// ─────────────────────────────────────────────────────────────────────────────
// MÉTRICAS E TIPOS
// ─────────────────────────────────────────────────────────────────────────────

interface IntelligenceMetrics {
  totalCheckIns: number;
  mediaSono: number;
  mediaEnergia: number;
  taxaConclusao: number;
  taxaSkip: number;
  taxaAjuda: number;
  totalTarefasConcluidas: number;
  totalPedidosAjuda: number;
}

interface GeminiIntelligenceResponse {
  insights: string;
  otimizacoes: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// COLETA DE DADOS (últimos 7 dias)
// ─────────────────────────────────────────────────────────────────────────────

async function collectStudentData(studentId: string) {
  const sevenDaysAgo = format(subDays(new Date(), 7), "yyyy-MM-dd");

  // Check-ins dos últimos 7 dias
  const checkIns = await db.checkIn.findMany({
    where: {
      studentId,
      date: { gte: sevenDaysAgo },
    },
    orderBy: { date: "asc" },
  });

  // ActivityLogs dos últimos 7 dias
  const activityLogs = await db.activityLog.findMany({
    where: {
      studentId,
      createdAt: { gte: new Date(sevenDaysAgo) },
    },
    orderBy: { createdAt: "asc" },
  });

  return { checkIns, activityLogs };
}

// ─────────────────────────────────────────────────────────────────────────────
// CÁLCULO DE MÉTRICAS (KISS — regras simples e diretas)
// ─────────────────────────────────────────────────────────────────────────────

function computeMetrics(
  checkIns: { sleep: number; energy: number; focusLevel: number; stressLevel: number; mood: number; fatigue: number }[],
  activityLogs: { action: string; details?: string; metadata?: string; createdAt: Date }[]
): IntelligenceMetrics {
  // Check-in averages
  const totalCheckIns = checkIns.length;
  const mediaSono = totalCheckIns > 0
    ? Math.round(checkIns.reduce((sum, c) => sum + c.sleep, 0) / totalCheckIns)
    : 5;
  const mediaEnergia = totalCheckIns > 0
    ? Math.round(checkIns.reduce((sum, c) => sum + c.energy, 0) / totalCheckIns)
    : 5;

  // Task actions
  const completed = activityLogs.filter((l) => l.action === "task_completed").length;
  const skipped = activityLogs.filter((l) => l.action === "task_skipped").length;
  const helpRequests = activityLogs.filter((l) => l.action === "task_needs_help").length;
  const totalTaskActions = completed + skipped + helpRequests;

  const taxaConclusao = totalTaskActions > 0
    ? Math.round((completed / totalTaskActions) * 100)
    : 0;
  const taxaSkip = totalTaskActions > 0
    ? Math.round((skipped / totalTaskActions) * 100)
    : 0;
  const taxaAjuda = totalTaskActions > 0
    ? Math.round((helpRequests / totalTaskActions) * 100)
    : 0;

  return {
    totalCheckIns,
    mediaSono,
    mediaEnergia,
    taxaConclusao,
    taxaSkip,
    taxaAjuda,
    totalTarefasConcluidas: completed,
    totalPedidosAjuda: helpRequests,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PROMPT DO ANALISTA DE DADOS EDUCACIONAIS
// ─────────────────────────────────────────────────────────────────────────────
// Fundamentação teórica:
//   - Siemens (2005): Learning Analytics — análise de dados para personalização
//   - Baker & Inventado (2014): Educational Data Mining — padrões de aprendizagem
//   - Koedinger et al. (2010): A data repository for EDM research
// ─────────────────────────────────────────────────────────────────────────────

function buildIntelligencePrompt(
  profileType: string,
  metrics: IntelligenceMetrics,
  checkIns: { date: string; sleep: number; energy: number; focusLevel: number; stressLevel: number; mood: number; fatigue: number; cognitiveState: string; physicalState: string; emotionalState: string }[],
  activityLogs: { action: string; details?: string; createdAt: Date }[]
): { system: string; user: string } {
  // Resumo cronológico dos check-ins
  const checkInSummary = checkIns.map((c) =>
    `- ${c.date}: Sono=${c.sleep}, Energia=${c.energy}, Foco=${c.focusLevel}, Estresse=${c.stressLevel}, Humor=${c.mood}, Cognitivo=${c.cognitiveState}`
  ).join("\n");

  // Contagem de ações agrupadas
  const actionCounts: Record<string, number> = {};
  for (const log of activityLogs) {
    actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
  }
  const actionSummary = Object.entries(actionCounts)
    .map(([action, count]) => `- ${action}: ${count}x`)
    .join("\n");

  const system = `
## IDENTIDADE
Você é o Xand Intelligence — um Analista de Dados Educacionais especializado em aprendizagem adaptativa.
Sua função é analisar dados longitudinais (últimos 7 dias) de um aluno e gerar insights acionáveis.

## ALUNO
- Perfil cognitivo: ${profileType === "deficiencia_intelectual" ? "Deficiência Intelectual (DI)" : profileType === "altas_habilidades" ? "Altas Habilidades / Superdotação (AH)" : "Geral (G)"}

## DADOS COLETADOS (7 dias)

### Métricas Computed:
- Total de check-ins: ${metrics.totalCheckIns}
- Média de sono: ${metrics.mediaSono}/10
- Média de energia: ${metrics.mediaEnergia}/10
- Taxa de conclusão de tarefas: ${metrics.taxaConclusao}%
- Taxa de pulo de tarefas: ${metrics.taxaSkip}%
- Taxa de pedido de ajuda: ${metrics.taxaAjuda}%
- Tarefas concluídas: ${metrics.totalTarefasConcluidas}
- Pedidos de ajuda: ${metrics.totalPedidosAjuda}

### Check-ins Diários:
${checkInSummary || "Sem check-ins registrados."}

### Atividades (contagem por tipo):
${actionSummary || "Sem atividades registradas."}

## DIRETRIZES DE ANÁLISE

Identifique padrões nos seguintes eixos:

1. **PADRÃO DE ENERGIA E SONO**: Há horários/dias de maior ou menor energia? Correlação entre sono e taxa de conclusão?
2. **PADRÃO DE FOCO E ESTRESSE**: Dias com alto estresse têm mais pulos ou pedidos de ajuda?
3. **PADRÃO DE DESEMPENHO**: A taxa de conclusão está melhorando ou piorando ao longo da semana?
4. **PADRÃO DE AJUDA**: O aluno pede ajuda com frequência excessiva ou insuficiente? Há tipos de tarefa específicos?
5. **PADRÃO TEMPORAL**: Há tendência de engajamento (mais ativo no início vs. final da semana)?

## REGRAS
- Seja OBJETIVO e ESPECÍFICO — cite números reais dos dados.
- Use linguagem SIMPLES e ENCORAJADORA — o aluno pode ler os insights.
- Sugira EXATAMENTE 3 otimizações concretas e acionáveis.
- Cada otimização deve ter UMA frase curta e direta.
- Se dados forem insuficientes (< 2 check-ins OU < 3 atividades), diga que precisa de mais dados.

## SAÍDA
Retorne um JSON válido com EXATAMENTE esta estrutura:
{
  "insights": "string — parágrafo com 3-5 frases descrevendo os padrões encontrados",
  "otimizacoes": "string — 3 otimizações separadas por quebra de linha (\\n), cada uma com uma frase curta e acionável"
}

NÃO inclua nenhum texto fora do JSON. NÃO use markdown. Apenas o JSON puro.`;

  const user = `Analise os dados educacionais dos últimos 7 dias deste aluno (${profileType}) e gere insights e otimizações.`;

  return { system, user };
}

// ─────────────────────────────────────────────────────────────────────────────
// FALLBACK ESTATICO — quando IA indisponível
// ─────────────────────────────────────────────────────────────────────────────

function generateStaticFallback(
  metrics: IntelligenceMetrics,
  profileType: string
): GeminiIntelligenceResponse {
  const lines: string[] = [];

  // Insights baseados em métricas
  if (metrics.totalCheckIns === 0) {
    lines.push("Dados insuficientes para análise — faça check-ins diários para ativar o Xand Intelligence.");
  } else {
    lines.push(`Com ${metrics.totalCheckIns} check-ins e ${metrics.totalTarefasConcluidas} tarefas concluídas nos últimos 7 dias:`);

    if (metrics.mediaEnergia >= 7) {
      lines.push("Energia estável e alta — bom momento para tarefas desafiadoras.");
    } else if (metrics.mediaEnergia <= 4) {
      lines.push("Energia abaixo da média — considere sessões mais curtas e pausas frequentes.");
    }

    if (metrics.taxaConclusao >= 70) {
      lines.push("Taxa de conclusão excelente — continue com o ritmo atual.");
    } else if (metrics.taxaConclusao <= 30) {
      lines.push("Taxa de conclusão baixa — revise a dificuldade e duração das tarefas.");
    }

    if (metrics.taxaSkip >= 30) {
      lines.push("Muitas tarefas puladas — investigue se a dificuldade está adequada.");
    }

    if (metrics.taxaAjuda >= 40) {
      lines.push("Frequência alta de pedidos de ajuda — considere micro-passos com instruções mais simples.");
    }
  }

  // Otimizações
  const otimizacoes: string[] = [];
  if (metrics.mediaEnergia <= 4) {
    otimizacoes.push("Reduza a duração máxima das tarefas para 15 minutos e adicione mais pausas.");
  }
  if (metrics.taxaSkip >= 30) {
    otimizacoes.push("Simplifique as instruções das tarefas e reduza a dificuldade em 1 nível.");
  }
  if (metrics.taxaAjuda >= 40) {
    otimizacoes.push("micro_passos — decomponha cada tarefa em sub-passos com feedback imediato.");
  }
  if (metrics.mediaSono <= 4) {
    otimizacoes.push("Priorize tarefas leves (leitura, criatividade) quando o sono estiver abaixo de 5.");
  }
  if (metrics.taxaConclusao >= 70 && profileType === "altas_habilidades") {
    otimizacoes.push("aumentar_dificuldade — o aluno está pronto para desafios maiores.");
  }

  // Garantir pelo menos 1 otimização
  if (otimizacoes.length === 0) {
    otimizacoes.push("Mantenha o check-in diário para coletar mais dados e melhorar a análise.");
    otimizacoes.push("Alterne entre tarefas de foco e pausas ativas para manter o engajamento.");
    otimizacoes.push("Tente completar todas as tarefas do plano antes de pular qualquer uma.");
  }

  return {
    insights: lines.join(" "),
    otimizacoes: otimizacoes.slice(0, 3).join("\n"),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// ANÁLISE VIA GEMINI — XAND INTELLIGENCE AI
// ─────────────────────────────────────────────────────────────────────────────

async function analyzeWithGemini(
  profileType: string,
  metrics: IntelligenceMetrics,
  checkIns: { date: string; sleep: number; energy: number; focusLevel: number; stressLevel: number; mood: number; fatigue: number; cognitiveState: string; physicalState: string; emotionalState: string }[],
  activityLogs: { action: string; details?: string; createdAt: Date }[]
): Promise<GeminiIntelligenceResponse> {
  if (!geminiModel) {
    throw new Error("Gemini indisponível");
  }

  const { system, user } = buildIntelligencePrompt(profileType, metrics, checkIns, activityLogs);

  const result = await geminiModel.generateContent([
    { text: system },
    { text: user },
  ]);

  const responseText = result.response.text();

  // Parse strict JSON
  let parsed: GeminiIntelligenceResponse;
  try {
    parsed = JSON.parse(responseText);
    if (!parsed.insights || typeof parsed.insights !== "string") {
      throw new Error("Campo 'insights' ausente ou inválido");
    }
    if (!parsed.otimizacoes || typeof parsed.otimizacoes !== "string") {
      throw new Error("Campo 'otimizacoes' ausente ou inválido");
    }
  } catch (parseError) {
    console.error("[Xand.Intelligence] JSON parsing error:", parseError);
    console.error("[Xand.Intelligence] Raw response:", responseText.substring(0, 500));
    throw new Error("Falha ao interpretar resposta do Gemini como JSON");
  }

  return {
    insights: parsed.insights.substring(0, 2000),
    otimizacoes: parsed.otimizacoes.substring(0, 1000),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// API ROUTE — POST /api/intelligence
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/intelligence
 * Analisa os dados longitudinais do aluno (últimos 7 dias) e gera insights.
 *
 * Body: { student_id?: string } — opcional, default: demo-student-1
 *
 * Resposta: {
 *   insights: string,
 *   otimizacoes: string,
 *   analyzedAt: string (ISO),
 *   metricas: IntelligenceMetrics,
 *   source: "xand_intelligence_ai" | "xand_intelligence_static"
 * }
 */
export async function POST(request: Request) {
  try {
    // 1. Obter student_id (ou usar demo)
    const body = await request.json();
    const studentId = body.student_id || DEMO_STUDENT_ID;

    // 2. Verificar se o aluno existe
    const student = await db.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Estudante não encontrado" },
        { status: 404 }
      );
    }

    // 3. Coletar dados dos últimos 7 dias
    const { checkIns, activityLogs } = await collectStudentData(studentId);

    // 4. Calcular métricas
    const metrics = computeMetrics(checkIns, activityLogs);

    // 5. Gerar insights (IA → fallback)
    let insights: GeminiIntelligenceResponse;
    let source: string;

    if (isXandCoreAvailable() && (checkIns.length >= 2 || activityLogs.length >= 3)) {
      try {
        insights = await analyzeWithGemini(
          student.profileType,
          metrics,
          checkIns,
          activityLogs
        );
        source = "xand_intelligence_ai";
      } catch (aiError) {
        console.error("[Xand.Intelligence] IA falhou, usando fallback estático:", aiError);
        insights = generateStaticFallback(metrics, student.profileType);
        source = "xand_intelligence_static";
      }
    } else {
      if (!isXandCoreAvailable()) {
        console.log("[Xand.Intelligence] Gemini indisponível (GOOGLE_API_KEY não configurada). Usando análise estática.");
      }
      insights = generateStaticFallback(metrics, student.profileType);
      source = "xand_intelligence_static";
    }

    // 6. Persistir no Student.learningInsights
    const analyzedAt = new Date().toISOString();
    const insightsPayload = JSON.stringify({
      insights: insights.insights,
      otimizacoes: insights.otimizacoes,
      analyzedAt,
      periodo: "7d",
      source,
      metricas: metrics,
    });

    await db.student.update({
      where: { id: studentId },
      data: { learningInsights: insightsPayload },
    });

    // 7. Log de atividade
    await db.activityLog.create({
      data: {
        studentId,
        action: "intelligence_analysis",
        details: `Xand Intelligence analisou ${metrics.totalCheckIns} check-ins e ${activityLogs.length} atividades — Fonte: ${source}`,
        metadata: JSON.stringify({
          source,
          metrics,
          profileType: student.profileType,
        }),
      },
    });

    // 8. Retornar resposta
    return NextResponse.json({
      insights: insights.insights,
      otimizacoes: insights.otimizacoes,
      analyzedAt,
      metricas: metrics,
      source,
    });
  } catch (error) {
    console.error("[POST /api/intelligence] Error:", error);

    // Fallback de erro — retorna análise pendente
    return NextResponse.json(
      {
        insights: "Análise pendente — ocorreu um erro ao processar seus dados. Tente novamente.",
        otimizacoes: "Verifique sua conexão e tente analisar novamente em alguns minutos.",
        analyzedAt: new Date().toISOString(),
        metricas: {
          totalCheckIns: 0,
          mediaSono: 0,
          mediaEnergia: 0,
          taxaConclusao: 0,
          taxaSkip: 0,
          taxaAjuda: 0,
          totalTarefasConcluidas: 0,
          totalPedidosAjuda: 0,
        },
        source: "error",
      },
      { status: 200 } // Retorna 200 com fallback para não quebrar o frontend
    );
  }
}
