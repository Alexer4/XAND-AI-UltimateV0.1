'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Calendar, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { useXandStore } from '@/store/xand-store';
import { XandTaskCard } from '@/components/xand/xand-task-card';

export function XandPlanView() {
  const { plan, isLoading, setView } = useXandStore();
  const [filter, setFilter] = useState('todos');

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground" />
        <h2 className="mt-4 text-xl font-semibold">Nenhum plano disponivel</h2>
        <p className="mt-2 text-muted-foreground">
          Faca seu check-in para gerar um plano personalizado.
        </p>
        <Button className="mt-6 bg-emerald-600 hover:bg-emerald-700" onClick={() => setView('checkin')}>
          Fazer Check-in
        </Button>
      </div>
    );
  }

  const progress = Math.round((plan.completedTasks / Math.max(plan.totalTasks, 1)) * 100);

  const filteredTasks = plan.tasks.filter((t) => {
    if (filter === 'todos') return true;
    if (filter === 'pendentes') return t.status === 'pending';
    if (filter === 'progresso') return t.status === 'in_progress' || t.status === 'paused' || t.status === 'needs_help';
    if (filter === 'concluidos') return t.status === 'completed';
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 md:p-6 max-w-3xl mx-auto"
    >
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => setView('dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="mt-2 text-2xl font-bold">Plano de Hoje</h1>
        <p className="mt-1 text-muted-foreground">
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progresso</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{progress}%</span>
          </div>
          <Progress value={progress} className="h-3" />
          <p className="mt-2 text-xs text-muted-foreground">
            {plan.completedTasks} de {plan.totalTasks} tarefas concluidas
          </p>
        </CardContent>
      </Card>

      <Tabs value={filter} onValueChange={setFilter} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="todos">Todos</TabsTrigger>
          <TabsTrigger value="pendentes">Pendentes</TabsTrigger>
          <TabsTrigger value="progresso">Em Progresso</TabsTrigger>
          <TabsTrigger value="concluidos">Concluidos</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredTasks.map((task) => (
            <XandTaskCard key={task.id} task={task} />
          ))}
        </AnimatePresence>
        {filteredTasks.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            <p>Nenhuma tarefa encontrada nesta categoria.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
