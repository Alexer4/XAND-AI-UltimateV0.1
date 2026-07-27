'use client';

import { motion } from 'framer-motion';
import {
  Brain,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Activity,
  RefreshCw,
  Lightbulb,
  Target,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useXandStore } from '@/store/xand-store';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

function getTrendIcon(value: number | undefined) {
  if (!value) return { icon: Minus, color: 'text-amber-500' };
  if (value > 0) return { icon: TrendingUp, color: 'text-emerald-500' };
  if (value < 0) return { icon: TrendingDown, color: 'text-red-500' };
  return { icon: Minus, color: 'text-amber-500' };
}

function getCompletionColor(value: number) {
  if (value >= 70) return 'text-emerald-600 dark:text-emerald-400';
  if (value >= 40) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getCompletionProgressColor(value: number) {
  if (value >= 70) return '[&>div]:bg-emerald-500';
  if (value >= 40) return '[&>div]:bg-amber-500';
  return '[&>div]:bg-red-500';
}

function getSkipColor(value: number) {
  if (value <= 10) return 'text-emerald-600 dark:text-emerald-400';
  if (value <= 30) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getSkipProgressColor(value: number) {
  if (value <= 10) return '[&>div]:bg-emerald-500';
  if (value <= 30) return '[&>div]:bg-amber-500';
  return '[&>div]:bg-red-500';
}

function getEnergyBadge(energy: number) {
  if (energy >= 7) return { label: 'Alta', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300' };
  if (energy >= 4) return { label: 'Media', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300' };
  return { label: 'Baixa', className: 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300' };
}

export function XandIntelligenceFullView() {
  const {
    student,
    isAnalyzing,
    fetchIntelligence,
    setView,
  } = useXandStore();

  const insights = student?.learningInsights;
  const metricas = insights?.metricas;

  return (
    <motion.div
      className="space-y-6 p-4 md:p-6 lg:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ===== HEADER ===== */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden border-0">
          <div className="relative bg-gradient-to-br from-violet-600 via-violet-500 to-emerald-600 p-6 md:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white md:text-3xl">
                    Xand Intelligence — Analise Longitudinal
                  </h1>
                  <p className="mt-1 text-sm text-white/80">
                    Analise os padroes de aprendizagem dos ultimos 7 dias
                  </p>
                </div>
              </div>
              <Button
                onClick={() => fetchIntelligence()}
                disabled={isAnalyzing}
                className="w-fit bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isAnalyzing ? 'Analisando...' : 'Analisar Dados'}
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ===== LOADING STATE ===== */}
      {isAnalyzing && (
        <motion.div variants={itemVariants}>
          <Card className="border-0 shadow-none">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="relative mb-6">
                <motion.div
                  animate={{ scale: [1, 1.15, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-emerald-500"
                >
                  <Sparkles className="h-8 w-8 text-white" />
                </motion.div>
              </div>
              <div className="h-2 w-48 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-500"
                  animate={{ width: ['10%', '90%', '10%'] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Analisando seus padroes de aprendizagem...
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Coletando dados de atividade, check-ins e desempenho
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ===== EMPTY STATE ===== */}
      {!insights && !isAnalyzing && (
        <motion.div variants={itemVariants}>
          <Card className="border-2 border-dashed border-muted-foreground/25 bg-card/50">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <Brain className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Xand Intelligence Pronto
              </h3>
              <p className="mt-1 max-w-md text-center text-sm text-muted-foreground">
                Clique em &quot;Analisar Dados&quot; para ativar o Xand Intelligence e descobrir padroes de aprendizagem
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ===== ANALYSIS RESULTS ===== */}
      {insights && !isAnalyzing && metricas && (
        <>
          {/* Row 1: Trend Indicators */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 gap-4 md:grid-cols-3"
          >
            {/* Conclusao Rate */}
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>Conclusao Rate</span>
                </div>
                <p className={cn('mt-2 text-2xl font-bold md:text-3xl', getCompletionColor(metricas.taxaConclusao))}>
                  {metricas.taxaConclusao}%
                </p>
                <Progress value={metricas.taxaConclusao} className={cn('mt-2 h-2', getCompletionProgressColor(metricas.taxaConclusao))} />
              </CardContent>
            </Card>

            {/* Skip Rate */}
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Skip Rate</span>
                </div>
                <p className={cn('mt-2 text-2xl font-bold md:text-3xl', getSkipColor(metricas.taxaSkip))}>
                  {metricas.taxaSkip}%
                </p>
                <Progress value={metricas.taxaSkip} className={cn('mt-2 h-2', getSkipProgressColor(metricas.taxaSkip))} />
              </CardContent>
            </Card>

            {/* Energia Media */}
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <span>Energia Media</span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <p className="text-2xl font-bold md:text-3xl">
                    {metricas.mediaEnergia}
                  </p>
                  <span className="text-sm text-muted-foreground">/10</span>
                </div>
                <Badge variant="secondary" className={cn('mt-2', getEnergyBadge(metricas.mediaEnergia).className)}>
                  {getEnergyBadge(metricas.mediaEnergia).label}
                </Badge>
              </CardContent>
            </Card>

            {/* Taxa de Ajuda */}
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Lightbulb className="h-4 w-4 text-violet-500" />
                  <span>Taxa de Ajuda</span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <p className="text-2xl font-bold md:text-3xl">
                    {metricas.taxaAjuda}%
                  </p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {metricas.totalPedidosAjuda} pedidos
                </p>
              </CardContent>
            </Card>

            {/* Tarefas Concluidas */}
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Activity className="h-4 w-4 text-emerald-500" />
                  <span>Tarefas Concluidas</span>
                </div>
                <p className="mt-2 text-2xl font-bold md:text-3xl">
                  {metricas.totalTarefasConcluidas}
                </p>
              </CardContent>
            </Card>

            {/* Source */}
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <span>Fonte</span>
                </div>
                <div className="mt-2">
                  <Badge
                    variant="secondary"
                    className={cn(
                      insights.source === 'xand_intelligence_ai'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                    )}
                  >
                    {insights.source === 'xand_intelligence_ai' && <Sparkles className="mr-1 h-3 w-3" />}
                    {insights.source === 'xand_intelligence_ai' ? 'Análise IA' : 'Análise Estática'}
                  </Badge>
                </div>
                {insights.analyzedAt && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(insights.analyzedAt).toLocaleString('pt-BR')}
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Row 2: Analysis Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {/* Insights Card */}
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/60">
                    <Brain className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <CardTitle className="text-base">Insights de Aprendizagem</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-violet-50 p-4 dark:bg-violet-950/30">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                    {insights.insights}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Otimizacoes Card */}
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/60">
                    <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-base">Otimizacoes Recomendadas</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-emerald-50 p-4 dark:bg-emerald-950/30">
                  <ul className="space-y-2">
                    {insights.otimizacoes.split('\n').filter((l) => l.trim()).map((line, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
                        <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{line.trim()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Trend Summary Card */}
            <Card className="md:col-span-2 transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/60">
                    <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-base">Resumo de Tendencias</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {/* Conclusao Trend */}
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-muted/50 p-4">
                    {(() => {
                      const trend = getTrendIcon(metricas.taxaConclusao >= 70 ? 1 : metricas.taxaConclusao >= 40 ? 0 : -1);
                      const TrendIcon = trend.icon;
                      return (
                        <>
                          <TrendIcon className={cn('h-6 w-6', trend.color)} />
                          <span className="text-xs text-muted-foreground">Conclusao</span>
                          <Badge variant="secondary" className={cn(
                            metricas.taxaConclusao >= 70
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                              : metricas.taxaConclusao >= 40
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300'
                          )}>
                            {metricas.taxaConclusao >= 70 ? 'Positivo' : metricas.taxaConclusao >= 40 ? 'Estavel' : 'Atencao'}
                          </Badge>
                        </>
                      );
                    })()}
                  </div>

                  {/* Energia Trend */}
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-muted/50 p-4">
                    {(() => {
                      const trend = getTrendIcon(metricas.mediaEnergia >= 7 ? 1 : metricas.mediaEnergia >= 4 ? 0 : -1);
                      const TrendIcon = trend.icon;
                      return (
                        <>
                          <TrendIcon className={cn('h-6 w-6', trend.color)} />
                          <span className="text-xs text-muted-foreground">Energia</span>
                          <Badge variant="secondary" className={cn(
                            metricas.mediaEnergia >= 7
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                              : metricas.mediaEnergia >= 4
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300'
                          )}>
                            {metricas.mediaEnergia >= 7 ? 'Positivo' : metricas.mediaEnergia >= 4 ? 'Estavel' : 'Atencao'}
                          </Badge>
                        </>
                      );
                    })()}
                  </div>

                  {/* Ajuda Trend */}
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-muted/50 p-4">
                    {(() => {
                      const trend = getTrendIcon(metricas.taxaAjuda <= 15 ? 1 : metricas.taxaAjuda <= 35 ? 0 : -1);
                      const TrendIcon = trend.icon;
                      return (
                        <>
                          <TrendIcon className={cn('h-6 w-6', trend.color)} />
                          <span className="text-xs text-muted-foreground">Ajuda</span>
                          <Badge variant="secondary" className={cn(
                            metricas.taxaAjuda <= 15
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                              : metricas.taxaAjuda <= 35
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300'
                          )}>
                            {metricas.taxaAjuda <= 15 ? 'Positivo' : metricas.taxaAjuda <= 35 ? 'Estavel' : 'Atencao'}
                          </Badge>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* ===== QUICK ACTIONS ===== */}
          <motion.div variants={itemVariants}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/60">
                    <Zap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <CardTitle className="text-base">Acoes Baseadas na Inteligencia</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => setView('plan')}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Gerar Novo Plano
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setView('progress')}
                  >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Ver Progresso Semanal
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => fetchIntelligence()}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Re-analisar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
