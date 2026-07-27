'use client';

import { Toaster as SonnerToaster } from '@/components/ui/sonner';

export function XandToastProvider() {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'rounded-xl shadow-lg border border-border/50 backdrop-blur-xl',
          title: 'font-semibold text-sm',
          description: 'text-xs text-muted-foreground',
          actionButton: 'rounded-lg text-xs font-medium',
          cancelButton: 'rounded-lg text-xs',
        },
      }}
      // Style the toasts container for premium look
      style={
        {
          '--border-radius': '0.75rem',
        } as React.CSSProperties
      }
    />
  );
}
