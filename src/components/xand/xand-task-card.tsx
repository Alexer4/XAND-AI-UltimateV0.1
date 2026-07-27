'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Dumbbell,
  Coffee,
  RefreshCw,
  Palette,
  Play,
  CheckCircle2,
  Pause,
  SkipForward,
  Sparkles,
  Clock,
  ChevronRight,
  HelpCircle,
  Brain,
  X,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { PlanTask } from '@/lib/types';
import { useXandStore } from '@/store/xand-store';

const typeIcons: Record<string, React.ElementType> = {
  study: BookOpen,
  exercise: Dumbbell,
  break: Coffee,
  review: RefreshCw,
  creative: Palette,
};

const typeLabels: Record<string, string> = {
  study: 'Estudo',
  exercise: 'Exercicio',
  break: 'Pausa',
  review: 'Revisao',
  creative: 'Criativo',
};

const difficultyConfig: Record<string, { label: string; className: string }> = {
  facil: { label: 'Facil', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' },
  medio: { label: 'Medio', className: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400' },
  dificil: { label: 'Dificil', className: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400' },
};

export function XandTaskCard({ task }: { task: PlanTask }) {
  const { updateTaskStatus, activeIntervention, interventionTaskId, setActiveIntervention } = useXandStore();
  const [showTip, setShowTip] = useState(false);
  const [showIntervention, setShowIntervention] = useState(false);
  const [isRequestingHelp, setIsRequestingHelp] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const Icon = typeIcons[task.type] || BookOpen;
  const diff = difficultyConfig[task.difficulty] || difficultyConfig.medio;

  const isCompleted = task.status === 'completed';
  const isSkipped = task.status === 'skipped';
  const isInactive = isCompleted || isSkipped;
  const isNeedsHelp = task.status === 'needs_help';
  const isInProgress = task.status === 'in_progress';
  const hasActiveIntervention = activeIntervention && interventionTaskId === task.id;

  const handleRequestHelp = async () => {
    setIsRequestingHelp(true);
    await updateTaskStatus(task.id, 'needs_help');
    setIsRequestingHelp(false);
    setShowIntervention(true);
  };

  const handleDismissIntervention = () => {
    setShowIntervention(false);
    setActiveIntervention(null, null);
    updateTaskStatus(task.id, 'in_progress');
  };

  const handleComplete = async () => {
    setJustCompleted(true);
    await updateTaskStatus(task.id, 'completed');
    setTimeout(() => setJustCompleted(false), 800);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{
        opacity: isInactive ? 0.55 : 1,
        y: 0,
        scale: justCompleted ? 0.98 : 1,
      }}
      transition={{
        opacity: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        y: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
        layout: { type: 'spring', stiffness: 350, damping: 30 },
      }}
      whileHover={isInactive ? {} : { scale: 1.008 }}
    >
      <Card
        className={cn(
          'transition-all duration-300 ease-out rounded-xl',
          // Active task — emerald ring + glow
          isInProgress && 'ring-2 ring-emerald-500/60 shadow-lg shadow-emerald-500/10',
          // Needs help — amber ring
          isNeedsHelp && 'ring-2 ring-amber-500/60 shadow-lg shadow-amber-500/10',
          // Just completed — burst animation
          justCompleted && 'animate-completion-burst',
          // Inactive — soft fade (Sweller: reduce abrupt visual changes)
          isInactive && 'grayscale-[30%] saturate-[70%]',
          // Premium shadow base
          'shadow-[0_1px_12px_-2px_oklch(0.4_0.08_120/0.08)]'
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Timeline icon */}
            <div className="flex flex-col items-center pt-0.5">
              <motion.div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-500',
                  isInProgress
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isNeedsHelp
                        ? 'bg-amber-100 dark:bg-amber-950/50 ring-2 ring-amber-400/50'
                        : 'bg-muted'
                )}
                animate={isInProgress ? { scale: [1, 1.08, 1] } : {}}
                transition={isInProgress ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : isSkipped ? (
                  <SkipForward className="h-4 w-4 text-muted-foreground" />
                ) : isNeedsHelp ? (
                  <HelpCircle className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
                ) : isInProgress ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4 text-muted-foreground" />
                )}
              </motion.div>
              <div className="mt-2 h-full w-px bg-border/60" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4
                    className={cn(
                      'font-semibold leading-tight text-sm transition-all duration-500',
                      isInactive && 'line-through text-muted-foreground font-normal'
                    )}
                  >
                    {task.title}
                  </h4>
                  {task.description && (
                    <AnimatePresence>
                      {(!isInactive || showTip) && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: isInactive ? 0 : 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed"
                        >
                          {task.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              </div>

              {/* Meta pills */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className="text-[10px] font-normal rounded-md h-5 px-1.5">
                  <Icon className="mr-0.5 h-2.5 w-2.5" />
                  {typeLabels[task.type]}
                </Badge>
                <Badge className={cn('text-[10px] font-normal rounded-md h-5 px-1.5', diff.className)}>
                  {diff.label}
                </Badge>
                {isNeedsHelp && (
                  <Badge className="text-[10px] font-normal bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 rounded-md h-5 px-1.5">
                    <HelpCircle className="mr-0.5 h-2.5 w-2.5" />
                    Ajuda
                  </Badge>
                )}
                {task.scheduledStart && (
                  <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Clock className="h-2.5 w-2.5" />
                    {task.scheduledStart}
                  </span>
                )}
                <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                  {task.duration}min
                </span>
              </div>

              {/* AI Tip — expandable */}
              {task.aiTip && !isInactive && (
                <div className="mt-2.5">
                  <button
                    onClick={() => setShowTip(!showTip)}
                    className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 transition-colors duration-200"
                  >
                    <Sparkles className="h-3 w-3" />
                    Dica da IA
                    <motion.div
                      animate={{ rotate: showTip ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight className="h-3 w-3" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {showTip && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 leading-relaxed dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/50">
                          {task.aiTip}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Intervention Modal */}
              <AnimatePresence>
                {(showIntervention || hasActiveIntervention) && activeIntervention && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-3 overflow-hidden"
                  >
                    <div className="relative rounded-xl border-2 border-amber-300/80 bg-gradient-to-br from-amber-50 to-orange-50 p-4 dark:border-amber-700/80 dark:from-amber-950/40 dark:to-orange-950/40 shadow-lg shadow-amber-500/10">
                      <button
                        onClick={handleDismissIntervention}
                        className="absolute right-2 top-2 rounded-full p-1 text-amber-400 transition-colors hover:bg-amber-100 hover:text-amber-600 dark:hover:bg-amber-900/50 dark:hover:text-amber-300"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50">
                          <Brain className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        </div>
                        <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                          Andaime Adaptativo
                        </span>
                      </div>
                      <p className="text-sm text-amber-900 dark:text-amber-200 leading-relaxed pr-6">
                        {activeIntervention}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          size="sm"
                          className="bg-amber-600 hover:bg-amber-700 text-white h-8 text-xs rounded-lg"
                          onClick={handleDismissIntervention}
                        >
                          <Play className="mr-1 h-3 w-3" />
                          Entendi, vou tentar!
                        </Button>
                        <span className="text-[10px] text-amber-500 dark:text-amber-400">
                          A tarefa sera retomada
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action buttons */}
              {!isInactive && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {task.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs rounded-lg shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:shadow-md hover:shadow-emerald-600/30"
                        onClick={() => updateTaskStatus(task.id, 'in_progress')}
                      >
                        <Play className="mr-1 h-3 w-3" />
                        Iniciar
                      </Button>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50 transition-all duration-200"
                            onClick={handleRequestHelp}
                            disabled={isRequestingHelp}
                          >
                            {isRequestingHelp ? (
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                              </motion.div>
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="rounded-lg">Preciso de ajuda</TooltipContent>
                      </Tooltip>
                    </>
                  )}
                  {task.status === 'in_progress' && (
                    <>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs rounded-lg shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:shadow-md hover:shadow-emerald-600/30"
                        onClick={handleComplete}
                      >
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Concluir
                      </Button>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs rounded-lg transition-all duration-200"
                            onClick={() => updateTaskStatus(task.id, 'paused')}
                          >
                            <Pause className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="rounded-lg">Pausar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50 transition-all duration-200"
                            onClick={handleRequestHelp}
                            disabled={isRequestingHelp}
                          >
                            {isRequestingHelp ? (
                              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                                <Sparkles className="h-3.5 w-3.5" />
                              </motion.div>
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="rounded-lg">Preciso de ajuda</TooltipContent>
                      </Tooltip>
                    </>
                  )}
                  {task.status === 'paused' && (
                    <>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs rounded-lg shadow-sm shadow-emerald-600/20 transition-all duration-200"
                        onClick={() => updateTaskStatus(task.id, 'in_progress')}
                      >
                        <Play className="mr-1 h-3 w-3" />
                        Retomar
                      </Button>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50 transition-all duration-200"
                            onClick={handleRequestHelp}
                            disabled={isRequestingHelp}
                          >
                            {isRequestingHelp ? (
                              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                                <Sparkles className="h-3.5 w-3.5" />
                              </motion.div>
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="rounded-lg">Preciso de ajuda</TooltipContent>
                      </Tooltip>
                    </>
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-lg text-muted-foreground hover:text-foreground transition-all duration-200"
                        onClick={() => updateTaskStatus(task.id, 'skipped')}
                      >
                        <SkipForward className="h-3 w-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="rounded-lg">Pular tarefa</TooltipContent>
                  </Tooltip>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
