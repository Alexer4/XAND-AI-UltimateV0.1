'use client';

import { motion } from 'framer-motion';
import {
  Brain,
  Sparkles,
  TrendingUp,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Zap,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useXandStore } from '@/store/xand-store';

export function XandIntelligencePanel() {
  const { student, isAnalyzing, fetchIntelligence } = useXandStore();
  const insights = student?.learningInsights;

  const handleAnalyze = async () => {
    await fetchIntelligence();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-950/50">
            <Brain className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Xand Intelligence</h3>
            <p className="text-xs text-muted-foreground">
              Análise Longitudinal
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-8 text-xs"
          onClick={handleAnalyze}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="h-4 w-4 rounded-full border-2 border-violet-600 border-t-transparent"
            />
          ) : (
            <>
              <RefreshCw className="mr-1 h-3 w-3" />
              Analisar
            </>
          )}
        </Button>
      </div>

      {/* No analysis yet */}
      {!insights && !isAnalyzing && (
        <div className="rounded-xl border border-dashed border-violet-200 dark:border-violet-800 p-4 text-center">
          <Brain className="mx-auto h-8 w-8 text-violet-400" />
          <p className="mt-2 text-xs text-muted-foreground">
            Nenhuma análise realizada ainda.
          </p>
          <p className="text-xs text-muted-foreground">
            Clique em &quot;Analisar&quot; para ativar o Xand Intelligence.
          </p>
        </div>
      )}

      {/* Loading state */}
      {isAnalyzing && (
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-violet-600 to-emerald-600 h-1 animate-pulse" />
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              >
                <Sparkles className="h-5 w-5 text-violet-500" />
              </motion.div>
              <div>
                <p className="text-sm font-medium">Analisando dados...</p>
                <p className="text-xs text-muted-foreground">
                  Coletando padrões dos últimos 7 dias
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis results */}
      {insights && !isAnalyzing && (
        <Card className="overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-violet-600 to-emerald-500" />
          <CardContent className="p-4 space-y-4">
            {/* Source badge */}
            <div className="flex items-center justify-between">
              <Badge
                variant="secondary"
                className={cn(
                  'text-[10px]',
                  insights.source === 'xand_intelligence_ai'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                )}
              >
                {insights.source === 'xand_intelligence_ai' ? 'Análise IA' : 'Análise Estática'}
              </Badge>
              {insights.analyzedAt && (
                <span className="text-[10px] text-muted-foreground">
                  {insights.analyzedAt}
                </span>
              )}
            </div>

            {/* Metrics grid */}
            {insights.metricas && (
              <div className="grid grid-cols-2 gap-2">
                <MiniStat
                  icon={CheckCircle2}
                  label="Conclusão"
                  value={`${insights.metricas.taxaConclusao}%`}
                  color={insights.metricas.taxaConclusao >= 70 ? 'emerald' : insights.metricas.taxaConclusao >= 40 ? 'amber' : 'red'}
                />
                <MiniStat
                  icon={AlertTriangle}
                  label="Skip"
                  value={`${insights.metricas.taxaSkip}%`}
                  color={insights.metricas.taxaSkip <= 10 ? 'emerald' : insights.metricas.taxaSkip <= 25 ? 'amber' : 'red'}
                />
                <MiniStat
                  icon={Zap}
                  label="Energia"
                  value={`${insights.metricas.mediaEnergia}/10`}
                  color={insights.metricas.mediaEnergia >= 7 ? 'emerald' : insights.metricas.mediaEnergia >= 4 ? 'amber' : 'red'}
                />
                <MiniStat
                  icon={BarChart3}
                  label="Ajuda"
                  value={`${insights.metricas.taxaAjuda}%`}
                  color={insights.metricas.taxaAjuda <= 15 ? 'emerald' : insights.metricas.taxaAjuda <= 30 ? 'amber' : 'red'}
                />
              </div>
            )}

            <Separator />

            {/* Insights */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <TrendingUp className="h-3.5 w-3.5 text-violet-500" />
                <h4 className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                  Insights
                </h4>
              </div>
              <div className="rounded-lg bg-violet-50 dark:bg-violet-950/30 p-3">
                <p className="text-xs leading-relaxed text-violet-900 dark:text-violet-200 whitespace-pre-line">
                  {insights.insights}
                </p>
              </div>
            </div>

            {/* Otimizations */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Otimizações
                </h4>
              </div>
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3">
                <p className="text-xs leading-relaxed text-emerald-900 dark:text-emerald-200 whitespace-pre-line">
                  {insights.otimizacoes}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: 'emerald' | 'amber' | 'red';
}) {
  const colors = {
    emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
    amber: 'bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    red: 'bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400',
  };

  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2">
      <div className={cn('flex h-6 w-6 items-center justify-center rounded-md', colors[color])}>
        <Icon className="h-3 w-3" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="text-sm font-bold">{value}</p>
      </div>
    </div>
  );
}
