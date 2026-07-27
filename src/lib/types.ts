export interface LearningInsights {
  insights: string;
  otimizacoes: string;
  analyzedAt: string;
  periodo: string;
  source: string;
  metricas: {
    totalCheckIns: number;
    mediaSono: number;
    mediaEnergia: number;
    taxaConclusao: number;
    taxaSkip: number;
    taxaAjuda: number;
    totalTarefasConcluidas: number;
    totalPedidosAjuda: number;
  };
}

export interface Student {
  id: string;
  name: string;
  email: string;
  profileType: 'deficiencia_intelectual' | 'altas_habilidades' | 'general';
  dateOfBirth?: string;
  school?: string;
  grade?: string;
  goals: string[];
  preferences: Record<string, string>;
  learningInsights?: LearningInsights | null;
}

export interface CheckIn {
  id: string;
  studentId: string;
  date: string;
  sleep: number;
  energy: number;
  fatigue: number;
  mood: number;
  focusLevel: number;
  stressLevel: number;
  notes?: string;
  cognitiveState: string;
  physicalState: string;
  emotionalState: string;
}

export interface Plan {
  id: string;
  studentId: string;
  date: string;
  weekStartDate?: string;
  status: string;
  totalTasks: number;
  completedTasks: number;
  tasks: PlanTask[];
}

export interface PlanTask {
  id: string;
  planId: string;
  title: string;
  description?: string;
  type: 'study' | 'exercise' | 'break' | 'review' | 'creative';
  difficulty: 'facil' | 'medio' | 'dificil';
  scheduledStart?: string;
  scheduledEnd?: string;
  duration: number;
  order: number;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'paused' | 'needs_help';
  completedAt?: string;
  notes?: string;
  aiTip?: string;
}

export interface ActivityLog {
  id: string;
  studentId: string;
  planId?: string;
  taskId?: string;
  taskTitle?: string;
  action: string;
  details?: string;
  metadata?: string;
  createdAt: string;
}

export type ViewState = 'dashboard' | 'plan' | 'checkin' | 'activity' | 'profile' | 'progress' | 'intelligence';
