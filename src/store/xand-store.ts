'use client';

import { create } from 'zustand';
import { toast } from 'sonner';
import type {
  Student,
  CheckIn,
  Plan,
  ActivityLog,
  ViewState,
  LearningInsights,
} from '@/lib/types';

export interface TaskProgress {
  completed: number;
  skipped: number;
  total: number;
  percentage: number;
  planStatus: string;
}

export interface InterventionResponse {
  task: Record<string, unknown>;
  progress: TaskProgress;
  intervention?: string;
  interventionSource?: string;
}

interface XandStore {
  currentView: ViewState;
  student: Student | null;
  checkIn: CheckIn | null;
  plan: Plan | null;
  activityLogs: ActivityLog[];
  isLoading: boolean;
  activeIntervention: string | null;
  interventionTaskId: string | null;
  isAnalyzing: boolean;

  setView: (view: ViewState) => void;
  setStudent: (student: Student | null) => void;
  setCheckIn: (checkIn: CheckIn | null) => void;
  setPlan: (plan: Plan | null) => void;
  setActivityLogs: (logs: ActivityLog[]) => void;
  setLoading: (loading: boolean) => void;
  setActiveIntervention: (intervention: string | null, taskId: string | null) => void;

  fetchStudent: () => Promise<void>;
  fetchCheckIn: () => Promise<void>;
  fetchPlan: () => Promise<void>;
  fetchActivityLogs: () => Promise<void>;
  fetchIntelligence: () => Promise<LearningInsights | null>;

  submitCheckIn: (data: {
    sleep: number;
    energy: number;
    fatigue: number;
    mood: number;
    focusLevel: number;
    stressLevel: number;
    notes?: string;
  }) => Promise<void>;
  updateTaskStatus: (taskId: string, status: string) => Promise<InterventionResponse | null>;
}

export const useXandStore = create<XandStore>((set, get) => ({
  currentView: 'dashboard',
  student: null,
  checkIn: null,
  plan: null,
  activityLogs: [],
  isLoading: false,
  activeIntervention: null,
  interventionTaskId: null,
  isAnalyzing: false,

  setView: (view) => set({ currentView: view }),
  setStudent: (student) => set({ student }),
  setCheckIn: (checkIn) => set({ checkIn }),
  setPlan: (plan) => set({ plan }),
  setActivityLogs: (logs) => set({ activityLogs: logs }),
  setLoading: (isLoading) => set({ isLoading }),
  setActiveIntervention: (intervention, taskId) => set({
    activeIntervention: intervention,
    interventionTaskId: taskId,
  }),

  fetchStudent: async () => {
    try {
      const res = await fetch('/api/student');
      if (res.ok) {
        const data = await res.json();
        if (data.student) {
          const s = data.student;
          const parsedInsights = s.learningInsights && s.learningInsights !== "null"
            ? (typeof s.learningInsights === 'string' ? JSON.parse(s.learningInsights) : s.learningInsights)
            : null;
          set({
            student: {
              ...s,
              goals: typeof s.goals === 'string' ? JSON.parse(s.goals) : (s.goals || []),
              preferences: typeof s.preferences === 'string' ? JSON.parse(s.preferences) : (s.preferences || {}),
              learningInsights: parsedInsights,
            },
          });
        }
      }
    } catch {
      // Silently fail
    }
  },

  fetchCheckIn: async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await fetch(`/api/checkin?date=${today}`);
      if (res.ok) {
        const data = await res.json();
        if (data.checkIn) {
          set({ checkIn: data.checkIn });
        } else {
          set({ checkIn: null });
        }
      }
    } catch {
      // Silently fail
    }
  },

  fetchPlan: async () => {
    try {
      const res = await fetch('/api/plans');
      if (res.ok) {
        const data = await res.json();
        if (data.plan) {
          set({ plan: data.plan });
        }
      }
    } catch {
      // Silently fail
    }
  },

  fetchActivityLogs: async () => {
    try {
      const res = await fetch('/api/activity?limit=20');
      if (res.ok) {
        const data = await res.json();
        set({ activityLogs: Array.isArray(data.logs) ? data.logs : [] });
      }
    } catch {
      // Silently fail
    }
  },

  submitCheckIn: async (data) => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const result = await res.json();
        if (result.checkIn) {
          set({ checkIn: result.checkIn, isLoading: false });
        }
        get().fetchPlan();
        get().fetchActivityLogs();
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  updateTaskStatus: async (taskId, status) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, status }),
      });
      if (res.ok) {
        const data: InterventionResponse = await res.json();

        // Toast based on status
        switch (status) {
          case 'completed':
            toast.success('Tarefa concluida!');
            break;
          case 'needs_help':
            toast.warning('Andaime adaptativo ativado!', {
              description: 'A Xand.AI esta preparando uma intervencao personalizada.',
            });
            break;
          case 'in_progress':
            toast.info('Tarefa iniciada!');
            break;
          case 'skipped':
            toast.warning('Tarefa pulada');
            break;
          case 'paused':
            toast.info('Tarefa pausada');
            break;
        }

        // Handle intervention for needs_help
        if (data.intervention) {
          set({
            activeIntervention: data.intervention,
            interventionTaskId: taskId,
          });
        } else {
          set({ activeIntervention: null, interventionTaskId: null });
        }

        // Refresh plan and activity logs
        get().fetchPlan();
        get().fetchActivityLogs();

        return data;
      }
    } catch {
      // Silently fail
    }
    return null;
  },

  fetchIntelligence: async () => {
    set({ isAnalyzing: true });
    try {
      const res = await fetch('/api/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.insights) {
          // Update student's learning insights in store
          const currentStudent = get().student;
          if (currentStudent) {
            set({
              student: {
                ...currentStudent,
                learningInsights: {
                  insights: data.insights,
                  otimizacoes: data.otimizacoes,
                  analyzedAt: data.analyzedAt,
                  periodo: data.metricas ? undefined : undefined,
                  source: data.source,
                  metricas: data.metricas,
                },
              },
              isAnalyzing: false,
            });
          }
          toast.success('Analise inteligente concluida!', {
            description: 'Xand Intelligence analisou seus dados dos ultimos 7 dias.',
          });
          get().fetchActivityLogs();
          return data;
        }
      }
      set({ isAnalyzing: false });
      return null;
    } catch {
      set({ isAnalyzing: false });
      return null;
    }
  },
}));
