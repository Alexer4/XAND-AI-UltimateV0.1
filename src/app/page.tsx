'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';
import { useXandStore } from '@/store/xand-store';
import { cn } from '@/lib/utils';
import { XandSidebar } from '@/components/xand/xand-sidebar';
import { XandDashboard } from '@/components/xand/xand-dashboard';
import { XandCheckin } from '@/components/xand/xand-checkin';
import { XandPlanView } from '@/components/xand/xand-plan-view';
import { XandActivityFeed } from '@/components/xand/xand-activity-feed';
import { XandProfile } from '@/components/xand/xand-profile';
import { XandProgressView } from '@/components/xand/xand-progress-view';
import { XandIntelligenceFullView } from '@/components/xand/xand-intelligence-full-view';
import { XandToastProvider } from '@/components/xand/xand-toast-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 5, -5, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/50"
      >
        <Brain className="h-8 w-8 text-emerald-600" />
      </motion.div>
      <div className="mt-6 space-y-2 text-center">
        <Skeleton className="h-5 w-40 mx-auto" />
        <Skeleton className="h-4 w-24 mx-auto" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">
        Carregando seu perfil...
      </p>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-3 md:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Brain className="h-4 w-4 text-emerald-600" />
          <span className="font-medium text-foreground">Xand.AI</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Sparkles className="h-3 w-3 text-amber-500" />
          <span>Aprendizagem Adaptativa Inteligente</span>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  const { currentView, student, fetchStudent, fetchCheckIn, fetchPlan, fetchActivityLogs } =
    useXandStore();
  const isMobile = useIsMobile();

  useEffect(() => {
    const init = async () => {
      await fetchStudent();
      await Promise.all([
        fetchCheckIn(),
        fetchPlan(),
        fetchActivityLogs(),
      ]);
    };
    init();
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <XandDashboard />;
      case 'checkin':
        return <XandCheckin />;
      case 'plan':
        return <XandPlanView />;
      case 'activity':
        return <XandActivityFeed />;
      case 'profile':
        return <XandProfile />;
      case 'progress':
        return <XandProgressView />;
      case 'intelligence':
        return <XandIntelligenceFullView />;
      default:
        return <XandDashboard />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1">
        {/* Sidebar */}
        <XandSidebar />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {student ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  'pb-4',
                  isMobile && 'pt-16'
                )}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          ) : (
            <LoadingScreen />
          )}
        </main>
      </div>

      {/* Sticky Footer */}
      <Footer />

      {/* Toast Notifications */}
      <XandToastProvider />
    </div>
  );
}
