'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Activity,
  CheckCircle2,
  BarChart3,
  User,
  Menu,
  TrendingUp,
  Moon,
  Sun,
  Sparkles,
  Lightbulb,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useXandStore } from '@/store/xand-store';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import type { ViewState } from '@/lib/types';
import { useIsMobile } from '@/hooks/use-mobile';

interface NavItem {
  view: ViewState;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { view: 'dashboard', label: 'Painel', icon: Activity },
  { view: 'plan', label: 'Plano Diario', icon: BarChart3 },
  { view: 'checkin', label: 'Check-in', icon: CheckCircle2 },
  { view: 'activity', label: 'Atividades', icon: Brain },
  { view: 'progress', label: 'Progresso', icon: TrendingUp },
  { view: 'intelligence', label: 'Inteligência', icon: Lightbulb },
  { view: 'profile', label: 'Perfil', icon: User },
];

function getProfileBadge(profileType?: string): {
  label: string;
  className: string;
} {
  if (profileType === 'altas_habilidades') {
    return { label: 'AH', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 border-amber-200 dark:border-amber-700' };
  }
  if (profileType === 'deficiencia_intelectual') {
    return { label: 'DI', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700' };
  }
  return { label: 'G', className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-600' };
}

function DarkModeToggle({ className }: { className?: string }) {
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Avoid hydration mismatch: render skeleton until client resolves theme
  if (!resolvedTheme) {
    return <div className={cn('h-9 w-9 rounded-xl bg-muted animate-pulse', className)} />;
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'group/toggle relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-300',
        'text-muted-foreground hover:text-foreground',
        'hover:bg-muted/80 dark:hover:bg-white/5',
        className
      )}
    >
      <div className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-500',
        isDark
          ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
      )}>
        <AnimatePresence mode="wait">
          <motion.div
            key={isDark ? 'sun' : 'moon'}
            initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.3 }}
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </motion.div>
        </AnimatePresence>
      </div>
      <span className="sidebar-label transition-colors duration-300">
        {isDark ? 'Modo Claro' : 'Modo Escuro'}
      </span>
    </motion.button>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { currentView, setView, student } = useXandStore();

  const initials = student?.name
    ? student.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'XA';

  const badge = getProfileBadge(student?.profileType);

  return (
    <div className="flex h-full flex-col">
      {/* Logo with premium gradient & glow */}
      <div className="flex items-center gap-3 px-4 py-6">
        <motion.div
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 emerald-glow"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Brain className="h-5 w-5 text-white" strokeWidth={2.5} />
          <motion.div
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-background"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
        <div className="sidebar-label overflow-hidden">
          <h1 className="text-lg font-bold tracking-tight text-foreground">Xand.AI</h1>
          <p className="truncate text-[11px] text-muted-foreground">Aprendizagem Adaptativa</p>
        </div>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((navItem) => {
          const isActive = currentView === navItem.view;
          const Icon = navItem.icon;
          return (
            <motion.button
              key={navItem.view}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onClick={() => {
                setView(navItem.view);
                onNavigate?.();
              }}
              className={cn(
                'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 shadow-sm'
                  : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
              )}
            >
              {/* Active indicator — animated pill */}
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-emerald-500"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <Icon
                className={cn(
                  'h-5 w-5 shrink-0 transition-all duration-200',
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 scale-110'
                    : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
              <span className="sidebar-label truncate">{navItem.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <Separator />

      {/* Dark mode toggle */}
      <div className="px-3 py-3">
        <DarkModeToggle />
      </div>

      <Separator />

      {/* Student Info with profile badge */}
      <div className="flex items-center gap-3 px-4 py-4">
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarFallback className="bg-emerald-100 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="sidebar-label flex-1 overflow-hidden">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium text-foreground">
              {student?.name || 'Aluno'}
            </p>
            <span
              className={cn(
                'inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none',
                badge.className
              )}
            >
              {badge.label}
            </span>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {student?.email || 'aluno@xand.ai'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function XandSidebar() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed left-4 top-4 z-40 rounded-lg border border-border bg-background shadow-md"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Menu de navegacao</SheetTitle>
          <SidebarContent />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      className={cn(
        'group hidden lg:flex h-screen w-[72px] flex-col border-r border-border/50 transition-all duration-300 ease-in-out hover:w-[260px]',
        'bg-card/60 backdrop-blur-xl supports-[backdrop-filter]:bg-card/40'
      )}
    >
      <SidebarContent />
    </aside>
  );
}
