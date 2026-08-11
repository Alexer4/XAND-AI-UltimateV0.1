'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Moon,
  Zap,
  TrendingDown,
  Sun,
  Target,
  Activity,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useXandStore } from '@/store/xand-store';

interface SliderField {
  key: string;
  label: string;
  icon: React.ElementType;
  description: string;
}

const sliderFields: SliderField[] = [
  { key: 'sleep', label: 'Sono', icon: Moon, description: 'Qualidade do sono na noite passada' },
  { key: 'energy', label: 'Energia', icon: Zap, description: 'Nivel de energia no momento' },
  { key: 'fatigue', label: 'Fadiga', icon: TrendingDown, description: 'Nivel de cansaco fisico' },
  { key: 'mood', label: 'Humor', icon: Sun, description: 'Como voce esta se sentindo' },
  { key: 'focusLevel', label: 'Foco', icon: Target, description: 'Capacidade de concentracao' },
  { key: 'stressLevel', label: 'Estresse', icon: Activity, description: 'Nivel de estresse atual' },
];

function getValueColor(value: number, inverted = false): string {
  const v = inverted ? 10 - value : value;
  if (v >= 7) return 'text-emerald-600 dark:text-emerald-400';
  if (v >= 4) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getValueBg(value: number, inverted = false): string {
  const v = inverted ? 10 - value : value;
  if (v >= 7) return 'bg-emerald-100 dark:bg-emerald-950/50';
  if (v >= 4) return 'bg-amber-100 dark:bg-amber-950/50';
  return 'bg-red-100 dark:bg-red-950/50';
}

function getValueLabel(value: number, inverted = false): string {
  const v = inverted ? 10 - value : value;
  if (v >= 8) return 'Excelente';
  if (v >= 6) return 'Bom';
  if (v >= 4) return 'Moderado';
  if (v >= 2) return 'Baixo';
  return 'Muito baixo';
}

function getProgressColor(value: number, inverted = false): string {
  const v = inverted ? 10 - value : value;
  if (v >= 7) return 'bg-emerald-500';
  if (v >= 4) return 'bg-amber-500';
  return 'bg-red-500';
}

function getProgressTrackColor(value: number, inverted = false): string {
  const v = inverted ? 10 - value : value;
  if (v >= 7) return 'bg-emerald-100 dark:bg-emerald-950/30';
  if (v >= 4) return 'bg-amber-100 dark:bg-amber-950/30';
  return 'bg-red-100 dark:bg-red-950/30';
}

export function XandCheckin() {
  const { submitCheckIn, isLoading, checkIn, setView } = useXandStore();
  const [values, setValues] = useState<{
    sleep: number;
    energy: number;
    fatigue: number;
    mood: number;
    focusLevel: number;
    stressLevel: number;
  }>({
    sleep: 7,
    energy: 7,
    fatigue: 3,
    mood: 7,
    focusLevel: 7,
    stressLevel: 3,
  });
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (key: string, val: number[]) => {
    setValues((prev) => ({ ...prev, [key]: val[0] }));
  };

  const handleSubmit = async () => {
    await submitCheckIn({ ...values, notes: notes || undefined });
    setSubmitted(true);
  };

  if (checkIn && !submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/50"
        >
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </motion.div>
        <h2 className="mt-4 text-xl font-bold">Check-in ja realizado!</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Voce ja fez seu check-in hoje. Seu plano esta pronto.
        </p>
        <Button
          className="mt-6 bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-600/20"
          onClick={() => setView('plan')}
        >
          Ver Plano
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </motion.div>
    );
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto"
      >
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30"
        >
          <Sparkles className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="mt-6 text-2xl font-bold">Check-in Registrado!</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
          Seu plano de aprendizagem personalizado esta sendo gerado com base no seu estado atual.
        </p>
        <Button
          className="mt-8 bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-600/20"
          onClick={() => setView('plan')}
        >
          Ver Plano Personalizado
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </motion.div>
    );
  }

  // Calculate overall wellness score
  const wellnessScore = Math.round(
    ((10 - values.fatigue) + values.sleep + values.energy + values.mood + values.focusLevel + (10 - values.stressLevel)) / 6
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-2xl p-4 md:p-6"
    >
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setView('dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Check-in Diario</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Nos conte como voce esta se sentindo para criarmos o plano ideal para voce.
        </p>
      </div>

      {/* Overall Wellness Score */}
      <Card className="card-premium rounded-xl overflow-hidden mb-5">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-emerald-100 font-medium">Seu Bem-estar Geral</p>
              <div className="flex items-baseline gap-2 mt-1">
                <motion.span
                  key={wellnessScore}
                  initial={{ scale: 1.15, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-3xl font-bold text-white tabular-nums"
                >
                  {wellnessScore}
                </motion.span>
                <span className="text-sm text-emerald-200">/10</span>
              </div>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <motion.span
                key={wellnessScore}
                animate={wellnessScore >= 7 ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="text-2xl font-bold text-white"
              >
                {wellnessScore >= 8 ? '😊' : wellnessScore >= 6 ? '🙂' : wellnessScore >= 4 ? '😐' : '😔'}
              </motion.span>
            </div>
          </div>
          {/* Wellness progress bar */}
          <div className="mt-3 h-2 w-full rounded-full bg-white/20 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${wellnessScore * 10}%` }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      </Card>

      <Card className="rounded-xl shadow-[var(--shadow-soft)]">
        <CardContent className="p-6">
          <div className="space-y-7">
            {sliderFields.map((field, idx) => {
              const Icon = field.icon;
              const val = values[field.key] ?? 5;
              const isInverted = field.key === 'fatigue' || field.key === 'stressLevel';
              return (
                <motion.div
                  key={field.key}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Header */}
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300',
                        getValueBg(val, isInverted)
                      )}>
                        <Icon className={cn('h-4 w-4 transition-colors duration-300', getValueColor(val, isInverted))} />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">{field.label}</Label>
                        <p className="text-[10px] text-muted-foreground">{field.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <motion.span
                        key={`val-${val}`}
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        className={cn('text-2xl font-bold tabular-nums transition-colors duration-300', getValueColor(val, isInverted))}
                      >
                        {val}
                      </motion.span>
                      <p className={cn('text-[10px] font-medium transition-colors duration-300', getValueColor(val, isInverted))}>
                        {getValueLabel(val, isInverted)}
                      </p>
                    </div>
                  </div>

                  {/* Visual progress bar */}
                  <div className="mb-2 h-2 w-full rounded-full overflow-hidden transition-colors duration-300" style={{ backgroundColor: 'oklch(0.92 0.01 120)' }}>
                    <motion.div
                      className={cn('h-full rounded-full transition-colors duration-300', getProgressColor(val, isInverted))}
                      animate={{ width: `${val * 10}%` }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>

                  {/* Slider */}
                  <Slider
                    value={[val]}
                    onValueChange={(v) => handleChange(field.key, v)}
                    max={10}
                    min={0}
                    step={1}
                    className="w-full"
                  />
                </motion.div>
              );
            })}

            <div>
              <Label htmlFor="checkin-notes" className="text-sm font-semibold">
                Observacoes (opcional)
              </Label>
              <Textarea
                id="checkin-notes"
                placeholder="Alguma coisa que gostaria de compartilhar sobre como se sente hoje?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-2 min-h-[80px] resize-none rounded-xl"
              />
            </div>

            <Button
              className="w-full bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-600/20 h-11 text-sm font-semibold transition-all duration-200 hover:shadow-md"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="h-5 w-5 rounded-full border-2 border-white border-t-transparent"
                />
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Enviar Check-in
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
