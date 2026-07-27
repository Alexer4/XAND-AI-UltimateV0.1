'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  School,
  GraduationCap,
  Target,
  Settings,
  Edit2,
  Save,
  X,
  Plus,
  Brain,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useXandStore } from '@/store/xand-store';

const profileLabels: Record<string, { label: string; description: string; color: string }> = {
  general: {
    label: 'General',
    description: 'Perfil de aprendizagem adaptativo padrão',
    color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  altas_habilidades: {
    label: 'Altas Habilidades / Superdotação',
    description: 'Desafios avançados, estímulo intensificado, autonomia crescente',
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
  },
  deficiencia_intelectual: {
    label: 'Deficiência Intelectual',
    description: 'Andaimes adaptativos, ritmo gradual, suporte contínuo',
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
};

export function XandProfile() {
  const { student, isLoading } = useXandStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editSchool, setEditSchool] = useState('');
  const [editGrade, setEditGrade] = useState('');
  const [editProfileType, setEditProfileType] = useState('');
  const [editGoals, setEditGoals] = useState<string[]>([]);
  const [newGoal, setNewGoal] = useState('');
  const [saved, setSaved] = useState(false);

  if (isLoading && !student) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (!student) return null;

  const startEdit = () => {
    setEditName(student.name);
    setEditSchool(student.school || '');
    setEditGrade(student.grade || '');
    setEditProfileType(student.profileType);
    setEditGoals([...student.goals]);
    setIsEditing(true);
    setSaved(false);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/student', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: student.id,
          name: editName,
          school: editSchool,
          grade: editGrade,
          profileType: editProfileType,
          goals: editGoals,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.student) {
          const s = data.student;
          useXandStore.getState().setStudent({
            ...s,
            goals: typeof s.goals === 'string' ? JSON.parse(s.goals) : (s.goals || []),
            preferences: typeof s.preferences === 'string' ? JSON.parse(s.preferences) : (s.preferences || {}),
          });
        }
        setSaved(true);
        setTimeout(() => {
          setIsEditing(false);
          setSaved(false);
        }, 1500);
      }
    } catch {
      // Silently fail
    }
  };

  const addGoal = () => {
    const trimmed = newGoal.trim();
    if (trimmed && !editGoals.includes(trimmed)) {
      setEditGoals([...editGoals, trimmed]);
      setNewGoal('');
    }
  };

  const removeGoal = (goal: string) => {
    setEditGoals(editGoals.filter((g) => g !== goal));
  };

  const currentProfile = profileLabels[student.profileType] || profileLabels.general;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 md:p-6 max-w-3xl mx-auto"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meu Perfil</h1>
          <p className="mt-1 text-muted-foreground">
            Gerencie suas informações e preferências de aprendizagem
          </p>
        </div>
        {!isEditing && (
          <Button variant="outline" onClick={startEdit}>
            <Edit2 className="mr-2 h-4 w-4" />
            Editar
          </Button>
        )}
        {isEditing && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={cancelEdit}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={handleSave}
              disabled={saved}
            >
              {saved ? (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Salvo!
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Profile Header Card */}
      <Card className="mb-6 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 h-20" />
        <CardContent className="relative px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-background bg-emerald-100 dark:bg-emerald-900">
              <User className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {isEditing ? (
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="max-w-xs"
                  />
                ) : (
                  student.name
                )}
              </h2>
              <p className="text-sm text-muted-foreground">{student.email}</p>
            </div>
            <Badge className={cn('text-sm px-3 py-1', currentProfile.color)}>
              <Brain className="mr-1 h-3 w-3" />
              {currentProfile.label}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Profile Type */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Brain className="h-5 w-5 text-emerald-600" />
            Perfil de Aprendizagem
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <Select value={editProfileType} onValueChange={setEditProfileType}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o perfil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="altas_habilidades">Altas Habilidades / Superdotação</SelectItem>
                <SelectItem value="deficiencia_intelectual">Deficiência Intelectual</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <div className="space-y-2">
              <Badge className={cn('text-sm px-3 py-1', currentProfile.color)}>
                {currentProfile.label}
              </Badge>
              <p className="text-sm text-muted-foreground">{currentProfile.description}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* School Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <School className="h-5 w-5 text-emerald-600" />
            Informações Escolares
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Escola</Label>
              {isEditing ? (
                <Input
                  value={editSchool}
                  onChange={(e) => setEditSchool(e.target.value)}
                  placeholder="Nome da escola"
                  className="mt-1"
                />
              ) : (
                <p className="mt-1 font-medium">{student.school || 'Não informada'}</p>
              )}
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Série / Ano</Label>
              {isEditing ? (
                <Input
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  placeholder="Ex: 6º Ano"
                  className="mt-1"
                />
              ) : (
                <p className="mt-1 font-medium">{student.grade || 'Não informado'}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-5 w-5 text-amber-500" />
            Metas de Aprendizagem
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(isEditing ? editGoals : student.goals).map((goal) => (
              <Badge
                key={goal}
                variant="secondary"
                className={cn('text-sm px-3 py-1.5', isEditing && 'cursor-pointer hover:bg-destructive hover:text-destructive-foreground')}
                onClick={() => isEditing && removeGoal(goal)}
              >
                <Target className="mr-1 h-3 w-3" />
                {goal}
                {isEditing && <X className="ml-1 h-3 w-3" />}
              </Badge>
            ))}
          </div>

          {isEditing && (
            <div className="mt-4 flex gap-2">
              <Input
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="Adicionar nova meta..."
                onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                className="flex-1"
              />
              <Button variant="outline" onClick={addGoal}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}

          {(!isEditing && student.goals.length === 0) && (
            <p className="text-sm text-muted-foreground">
              Nenhuma meta definida. Edite seu perfil para adicionar metas.
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
