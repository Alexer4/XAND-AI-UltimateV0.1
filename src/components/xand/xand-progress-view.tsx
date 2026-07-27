'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Calendar,
  CheckCircle2,
  BarChart3,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useXandStore } from '@/store/xand-store';
import type { CheckIn, ActivityLog } from '@/lib/types';

const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function getDayOfWeek(dateStr: string): number {
  const d = new Date(dateStr + 'T12:00:00');
  const day = d.getDay();
  return day === 0 ? 6 : day - 1; // Monday = 0
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function XandProgressView() {
  const { activityLogs, checkIn, setView } = useXandStore();
  const [checkInHistory, setCheckInHistory] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/checkin?limit=7');
        if (res.ok) {
          const data = await res.json();
          setCheckInHistory(Array.isArray(data.checkIns) ? data.checkIns : []);
        }
      } catch {
        // Silently fail
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Build week data
  const today = new Date();
  const todayDayIndex = getDayOfWeek(formatDate(today));

  // Last 7 days
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (todayDayIndex - i));
    const dateStr = formatDate(d);
    const dayCheckIn = checkInHistory.find((c) => c.date === dateStr);
    const dayTasks = activityLogs.filter((log) => {
      if (log.action !== 'task_completed') return false;
      const logDate = formatDate(new Date(log.createdAt));
      return logDate === dateStr;
    });
    return {
      day: DAYS[i],
      date: dateStr,
      isToday: dateStr === formatDate(today),
      checkIn: dayCheckIn,
      tasksCompleted: dayTasks.length,
    };
  });

  // Stats
  const totalCheckIns = checkInHistory.length;
  const totalTasksCompleted = activityLogs.filter(
    (l) => l.action === 'task_completed'
  ).length;

  // Check-in streak
  let streak = 0;
  const sortedDates = [...checkInHistory]
    .map((c) => c.date)
    .sort()
    .reverse();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);
    if (sortedDates.includes(dateStr)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  // State distribution
  const stateDistribution = {
    cognitivo: { elevado: 0, estavel: 0, baixo: 0 },
    fisico: { forte: 0, normal: 0, fraco: 0 },
    emocional: { positivo: 0, neutro: 0, negativo: 0 },
  };
  checkInHistory.forEach((c) => {
    if (c.cognitiveState in stateDistribution.cognitivo)
      stateDistribution.cognitivo[c.cognitiveState as keyof typeof stateDistribution.cognitivo]++;
    if (c.physicalState in stateDistribution.fisico)
      stateDistribution.fisico[c.physicalState as keyof typeof stateDistribution.fisico]++;
    if (c.emotionalState in stateDistribution.emocional)
      stateDistribution.emocional[c.emotionalState as keyof typeof stateDistribution.emocional]++;
  });

  const maxTasks = Math.max(...weekDays.map((d) => d.tasksCompleted), 1);

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 md:p-6 max-w-4xl mx-auto"
    >
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => setView('dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="mt-2 text-2xl font-bold flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-emerald-600" />
          Progresso Semanal
        </h1>
        <p className="mt-1 text-muted-foreground">
          Acompanhe sua evolução ao longo da semana
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: 'Check-ins',
            value: totalCheckIns,
            icon: Calendar,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          },
          {
            label: 'Tarefas Concluídas',
            value: totalTasksCompleted,
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          },
          {
            label: 'Sequência',
            value: streak,
            suffix: streak === 1 ? ' dia' : ' dias',
            icon: BarChart3,
            color: 'text-amber-600',
            bg: 'bg-amber-50 dark:bg-amber-950/40',
          },
          {
            label: 'Média/Dia',
            value: totalCheckIns > 0
              ? (totalTasksCompleted / Math.min(totalCheckIns, 7)).toFixed(1)
              : '0',
            suffix: ' tarefas',
            icon: Clock,
            color: 'text-teal-600',
            bg: 'bg-teal-50 dark:bg-teal-950/40',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.bg}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold">
                  {stat.value}{(stat as { suffix?: string }).suffix || ''}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Weekly Day Cards */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-5 w-5 text-emerald-600" />
            Visão Semanal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 sm:gap-3">
            {weekDays.map((day) => (
              <div
                key={day.day}
                className={`flex flex-col items-center gap-2 rounded-xl border p-2 sm:p-3 transition-colors ${
                  day.isToday
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/30'
                    : 'border-border'
                }`}
              >
                <span className={`text-xs font-medium ${day.isToday ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                  {day.day}
                </span>

                {/* Check-in indicator */}
                {day.checkIn ? (
                  <div className="flex gap-0.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${day.checkIn.cognitiveState === 'elevado' ? 'bg-emerald-500' : day.checkIn.cognitiveState === 'estavel' ? 'bg-amber-500' : 'bg-red-500'}`} />
                    <div className={`h-1.5 w-1.5 rounded-full ${day.checkIn.physicalState === 'forte' ? 'bg-emerald-500' : day.checkIn.physicalState === 'normal' ? 'bg-amber-500' : 'bg-red-500'}`} />
                    <div className={`h-1.5 w-1.5 rounded-full ${day.checkIn.emotionalState === 'positivo' ? 'bg-emerald-500' : day.checkIn.emotionalState === 'neutro' ? 'bg-amber-500' : 'bg-red-500'}`} />
                  </div>
                ) : (
                  <div className="h-1.5 w-4 rounded-full bg-muted" />
                )}

                {/* Task count bar */}
                <div className="w-full flex flex-col items-center gap-1">
                  <div className="w-full h-16 sm:h-20 rounded-md bg-muted/50 flex items-end">
                    <div
                      className="w-full rounded-md bg-emerald-500 transition-all duration-500"
                      style={{
                        height: `${Math.max(4, (day.tasksCompleted / maxTasks) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium">
                    {day.tasksCompleted}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
              </div>
              <span>Estados (Cognitivo, Físico, Emocional)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded bg-emerald-500" />
              <span>Tarefas concluídas</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* State Distribution */}
      {totalCheckIns > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-5 w-5 text-emerald-600" />
              Distribuição de Estados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Cognitivo', data: stateDistribution.cognitivo, keys: ['elevado', 'estavel', 'baixo'] },
                { label: 'Físico', data: stateDistribution.fisico, keys: ['forte', 'normal', 'fraco'] },
                { label: 'Emocional', data: stateDistribution.emocional, keys: ['positivo', 'neutro', 'negativo'] },
              ].map((state) => {
                const total = state.keys.reduce((sum, k) => sum + (state.data[k as keyof typeof state.data] as number), 0) || 1;
                return (
                  <div key={state.label} className="space-y-2">
                    <p className="text-sm font-medium text-center">{state.label}</p>
                    {state.keys.map((key) => {
                      const val = state.data[key as keyof typeof state.data] as number;
                      const pct = Math.round((val / total) * 100);
                      const color = ['elevado', 'forte', 'positivo'].includes(key) ? 'bg-emerald-500' : ['estavel', 'normal', 'neutro'].includes(key) ? 'bg-amber-500' : 'bg-red-500';
                      return (
                        <div key={key} className="flex items-center gap-2 text-xs">
                          <span className="w-16 capitalize text-muted-foreground">{key}</span>
                          <div className="flex-1 h-2 rounded-full bg-muted">
                            <div
                              className={`h-2 rounded-full ${color} transition-all duration-500`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-6 text-right font-medium">{val}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
