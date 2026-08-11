'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Activity,
  Heart,
  ArrowRight,
  Zap,
  CheckCircle2,
  Clock,
  Sparkles,
  BarChart3,
  Calendar,
  Flame,
  BookOpen,
  Timer,
  HelpCircle,
  Pause,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useXandStore } from '@/store/xand-store';
import { XandFocusTimer } from '@/components/xand/xand-focus-timer';
import { XandIntelligencePanel } from '@/components/xand/xand-intelligence-panel';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};

const MOTIVATIONAL_QUOTES = [
  '"A aprendizagem e uma aventura que nunca termina." — Benjamin Franklin',
  '"O conhecimento e a unica riqueza que aumenta quando distribuida."',
  '"Toda grande caminhada comeca com um simples passo." — Lao Tzu',
  '"Nao e sobre ser o melhor. E sobre ser melhor do que ontem."',
  '"A curiosidade e o motor da aprendizagem."',
  '"Errar e humano, persistir e aprendizagem."',
  '"Cada minuto de estudo constrói o seu futuro."',
  '"A pratica constante supera o talento natural."',
  '"Aprender algo novo cria novas conexoes no cerebro."',
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getStateColor(state: string) {
  const s = state?.toLowerCase() || '';
  if (s.includes('bom') || s.includes('otimo') || s.includes('alto') || s.includes('excelente') || s.includes('forte') || s.includes('positivo'))
    return 'emerald';
  if (s.includes('medio') || s.includes('moderado') || s.includes('regular') || s.includes('normal') || s.includes('neutro') || s.includes('estavel'))
    return 'amber';
  return 'red';
}

const stateColorMap: Record<string, { bg: string; text: string; border: string; icon: string }> = {
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800',
    icon: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800',
    icon: 'bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400',
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-950/40',
    text: 'text-red-700 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
    icon: 'bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-400',
  },
};

function getTaskTypeIcon(type: string) {
  switch (type) {
    case 'study': return BookOpen;
    case 'exercise': return Activity;
    case 'break': return Clock;
    case 'review': return BarChart3;
    case 'creative': return Sparkles;
    default: return BookOpen;
  }
}

function getDifficultyBadge(difficulty: string) {
  switch (difficulty) {
    case 'facil': return <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] px-1.5 rounded-md">Facil</Badge>;
    case 'medio': return <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 text-[10px] px-1.5 rounded-md">Medio</Badge>;
    case 'dificil': return <Badge variant="destructive" className="text-[10px] px-1.5 rounded-md">Dificil</Badge>;
    default: return null;
  }
}

export function XandDashboard() {
  const { student, checkIn, plan, activityLogs, setView, updateTaskStatus, isLoading } =
    useXandStore();

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteVisible(false);
      setTimeout(() => {
        setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
        setQuoteVisible(true);
      }, 300);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const hasCheckInToday = checkIn !== null;
  const planProgress = plan ? Math.round((plan.completedTasks / Math.max(plan.totalTasks, 1)) * 100) : 0;
  const recentLogs = activityLogs.slice(0, 3);
  const activeTask = plan?.tasks?.find((t) => t.status === 'in_progress') || null;
  const tasksCompletedToday = plan?.tasks?.filter((t) => t.status === 'completed').length || 0;
  const cognitiveLabel = checkIn?.cognitiveState || '—';
  const streakDays = activityLogs.length > 0 ? 1 : 0;

  if (isLoading && !student) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-5 p-4 md:p-6"
    >
      {/* ===== Greeting Card (Hero) ===== */}
      <motion.div variants={item}>
        <Card className="overflow-hidden border-0 rounded-2xl shadow-lg">
          <div className="relative mesh-gradient p-6 md:p-8">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-600" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_50%)]" />
            <div className="relative flex items-start justify-between">
              <div className="max-w-lg">
                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                  {getGreeting()}, {student?.name?.split(' ')[0] || 'Aluno'}!
                </h2>
                <p className="mt-2 text-sm text-emerald-100 leading-relaxed">
                  {hasCheckInToday
                    ? 'Plano personalizado pronto para voce.'
                    : 'Como voce esta se sentindo hoje?'}
                </p>
                {hasCheckInToday && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">
                      <Zap className="h-3 w-3 text-amber-300" />
                      <span className="text-xs font-medium text-white">
                        {planProgress}% concluido
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <motion.div
                className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="h-7 w-7 text-white/90" />
              </motion.div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ===== No Check-in CTA ===== */}
      {!hasCheckInToday && (
        <motion.div variants={item}>
          <Card className="border-2 border-dashed border-amber-300 bg-amber-50/50 dark:border-amber-700 dark:bg-amber-950/30 rounded-xl">
            <CardContent className="flex flex-col sm:flex-row items-center gap-4 p-5">
              <motion.div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Heart className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </motion.div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-semibold text-amber-800 dark:text-amber-200 text-sm">
                  Faca seu check-in!
                </h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                  Nos conte como voce esta se sentindo para receber um plano personalizado.
                </p>
              </div>
              <Button
                onClick={() => setView('checkin')}
                className="bg-amber-500 hover:bg-amber-600 text-white shrink-0 rounded-xl shadow-sm shadow-amber-500/20 transition-all duration-200 hover:shadow-md"
              >
                Fazer Check-in
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ===== Active Task Card ===== */}
      <motion.div variants={item}>
        {activeTask ? (
          <Card className="overflow-hidden border-l-4 border-l-emerald-500 rounded-xl shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <motion.div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/50"
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {(() => {
                    const Icon = getTaskTypeIcon(activeTask.type);
                    return <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
                  })()}
                </motion.div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-sm truncate">{activeTask.title}</h3>
                    {getDifficultyBadge(activeTask.difficulty)}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{activeTask.duration} min</span>
                    {activeTask.type && (
                      <Badge variant="outline" className="text-[10px] px-1.5 rounded-md capitalize">
                        {activeTask.type === 'study' ? 'Estudo' : activeTask.type === 'exercise' ? 'Exercicio' : activeTask.type === 'break' ? 'Pausa' : activeTask.type === 'review' ? 'Revisao' : 'Criativo'}
                      </Badge>
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3">
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                        initial={{ width: '0%' }}
                        animate={{ width: '35%' }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="flex items-center gap-2 mt-3">
                    <Button
                      size="sm"
                      className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm shadow-emerald-600/20 transition-all duration-200"
                      onClick={() => updateTaskStatus(activeTask.id, 'completed')}
                    >
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Concluir
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs rounded-lg"
                      onClick={() => updateTaskStatus(activeTask.id, 'paused')}
                    >
                      <Pause className="mr-1 h-3 w-3" />
                      Pausar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs text-amber-600 border-amber-300 hover:bg-amber-50 dark:border-amber-700 dark:hover:bg-amber-950/50 rounded-lg"
                      onClick={() => updateTaskStatus(activeTask.id, 'needs_help')}
                    >
                      <HelpCircle className="mr-1 h-3 w-3" />
                      Ajuda
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-l-4 border-l-muted rounded-xl">
            <CardContent className="flex flex-col sm:flex-row items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                <Timer className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground flex-1">
                Nenhuma tarefa em andamento
              </p>
              {plan && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs rounded-lg"
                  onClick={() => setView('plan')}
                >
                  Ver Plano
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* ===== State Cards (Cognitive / Physical / Emotional) ===== */}
      {hasCheckInToday && checkIn && (
        <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { title: 'Estado Cognitivo', value: checkIn.cognitiveState, icon: Brain },
            { title: 'Estado Fisico', value: checkIn.physicalState, icon: Activity },
            { title: 'Estado Emocional', value: checkIn.emotionalState, icon: Heart },
          ].map((state) => {
            const colorKey = getStateColor(state.value);
            const colors = stateColorMap[colorKey];
            const Icon = state.icon;
            return (
              <Card
                key={state.title}
                className={cn(
                  'card-premium rounded-xl border',
                  colors.bg,
                  colors.border
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-500', colors.icon)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                        {state.title}
                      </p>
                      <Badge
                        variant={colorKey === 'emerald' ? 'default' : colorKey === 'amber' ? 'secondary' : 'destructive'}
                        className={cn('mt-1 capitalize rounded-md text-xs')}
                      >
                        {state.value}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>
      )}

      {/* ===== Session Stats Row ===== */}
      <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Flame, value: String(streakDays), label: 'Check-in streak', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/40', animate: streakDays > 0 },
          { icon: CheckCircle2, value: String(tasksCompletedToday), label: 'Concluidas hoje', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
          { icon: BarChart3, value: `${planProgress}%`, label: 'Progresso do plano', color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950/40' },
          { icon: Brain, value: cognitiveLabel, label: 'Estado cognitivo', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="card-premium rounded-xl">
              <CardContent className="p-3">
                <div className="flex items-center gap-2.5">
                  <motion.div
                    className={cn('flex h-9 w-9 items-center justify-center rounded-xl', stat.bg)}
                    animate={stat.animate ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Icon className={cn('h-4 w-4', stat.color)} />
                  </motion.div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground truncate leading-tight">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </motion.div>

      {/* ===== Plan + Timer + Quick Actions ===== */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Plan card */}
        <Card className="card-premium rounded-xl">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Calendar className="h-4 w-4 text-emerald-600" />
                Plano de Hoje
              </CardTitle>
              {plan && (
                <span className="text-xs font-bold text-muted-foreground tabular-nums">
                  {plan.completedTasks}/{plan.totalTasks}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {plan ? (
              <>
                <Progress value={planProgress} className="h-2 rounded-full" />
                <p className="text-xs text-muted-foreground">
                  {plan.completedTasks === plan.totalTasks
                    ? 'Todas as tarefas concluidas!'
                    : `${plan.totalTasks - plan.completedTasks} tarefas restantes`}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full rounded-lg text-xs"
                  onClick={() => setView('plan')}
                >
                  Ver Plano Completo
                  <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">Nenhum plano disponivel ainda.</p>
            )}
          </CardContent>
        </Card>

        {/* Focus Timer */}
        <Card className="card-premium rounded-xl">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Timer className="h-4 w-4 text-emerald-600" />
              Timer de Foco
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <XandFocusTimer />
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="card-premium rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Zap className="h-4 w-4 text-amber-500" />
              Acoes Rapidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Fazer Check-in', icon: Heart, color: 'text-rose-500', view: 'checkin' as const },
              { label: 'Ver Plano Completo', icon: BarChart3, color: 'text-emerald-600', view: 'plan' as const },
              { label: 'Progresso Semanal', icon: BarChart3, color: 'text-teal-600', view: 'progress' as const },
            ].map((action) => (
              <Button
                key={action.label}
                variant="outline"
                className="w-full justify-start rounded-lg text-xs h-9 transition-all duration-200 hover:bg-muted/80"
                onClick={() => setView(action.view)}
              >
                <action.icon className={cn('mr-2 h-3.5 w-3.5', action.color)} />
                {action.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* ===== Recent Activity ===== */}
      {recentLogs.length > 0 && (
        <motion.div variants={item}>
          <Card className="card-premium rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Atividade Recente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {recentLogs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 text-sm"
                  >
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    </div>
                    <span className="flex-1 text-xs text-muted-foreground truncate">
                      {log.details || log.action}
                    </span>
                    <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
                      {formatRelativeTime(log.createdAt)}
                    </span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ===== Motivational Quote ===== */}
      <motion.div variants={item}>
        <Card className="dot-pattern rounded-xl overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <motion.div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
              </motion.div>
              <div className="min-w-0 flex-1">
                <AnimatePresence mode="wait">
                  {quoteVisible && (
                    <motion.p
                      key={quoteIndex}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3 }}
                      className="text-sm italic text-muted-foreground leading-relaxed"
                    >
                      {MOTIVATIONAL_QUOTES[quoteIndex]}
                    </motion.p>
                  )}
                </AnimatePresence>
                <p className="text-[10px] text-muted-foreground/50 mt-1.5 tracking-wide">
                  Xand.AI — Motivacao diaria
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ===== Xand Intelligence Panel ===== */}
      <motion.div variants={item}>
        <XandIntelligencePanel />
      </motion.div>
    </motion.div>
  );
}

function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMs / 3600000);
  const diffD = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'agora';
  if (diffMin < 60) return `${diffMin}min`;
  if (diffH < 24) return `${diffH}h`;
  return `${diffD}d`;
}
