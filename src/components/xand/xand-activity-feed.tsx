'use client';

import { motion } from 'framer-motion';
import {
  Brain,
  CheckCircle2,
  BarChart3,
  BookOpen,
  Coffee,
  SkipForward,
  Pause,
  Play,
  Clock,
  Calendar,
  Sparkles,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { useXandStore } from '@/store/xand-store';
import { cn } from '@/lib/utils';

const actionConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  checkin: { icon: Heart, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/50', label: 'Check-in realizado' },
  plan_generated: { icon: Sparkles, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50', label: 'Plano gerado' },
  task_started: { icon: Play, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50', label: 'Tarefa iniciada' },
  task_completed: { icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50', label: 'Tarefa concluída' },
  task_paused: { icon: Pause, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/50', label: 'Tarefa pausada' },
  task_skipped: { icon: SkipForward, color: 'text-gray-500 bg-gray-50 dark:bg-gray-950/50', label: 'Tarefa pulada' },
  task_needs_help: { icon: Coffee, color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/50', label: 'Pediu ajuda' },
  intervention_generated: { icon: Brain, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/50', label: 'Intervenção IA' },
  intelligence_analysis: { icon: TrendingUp, color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/50', label: 'Análise IA' },
  plan_adjusted: { icon: BarChart3, color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/50', label: 'Plano ajustado' },
  state_changed: { icon: Brain, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50', label: 'Estado atualizado' },
};

function Heart(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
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
  if (diffMin < 60) return `há ${diffMin} min`;
  if (diffH < 24) return `há ${diffH}h`;
  return `há ${diffD}d`;
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function XandActivityFeed() {
  const { activityLogs, isLoading } = useXandStore();

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 md:p-6 max-w-3xl mx-auto"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Clock className="h-6 w-6 text-emerald-600" />
          Atividades Recentes
        </h1>
        <p className="mt-1 text-muted-foreground">
          Histórico das suas ações e interações com o sistema
        </p>
      </div>

      {activityLogs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-medium">Nenhuma atividade ainda</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm">
              Suas atividades começarão a aparecer aqui assim que você fizer um check-in ou interagir com seu plano.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className="space-y-3">
            {activityLogs.map((log, index) => {
              const config = actionConfig[log.action] || {
                icon: BookOpen,
                color: 'text-gray-500 bg-gray-50 dark:bg-gray-950/50',
                label: log.action,
              };
              const Icon = config.icon;

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-sm transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                            config.color
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant="secondary" className="text-xs">
                              {config.label}
                            </Badge>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatRelativeTime(log.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-foreground">
                            {log.details || log.action}
                          </p>
                          {log.taskTitle && (
                            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                              <BookOpen className="h-3 w-3" />
                              {log.taskTitle}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatTime(log.createdAt)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </motion.div>
  );
}
