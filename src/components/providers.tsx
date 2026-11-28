'use client';
import { ThemeProvider } from 'next-themes';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { CommandPaletteProvider } from '@/components/command-palette';
import { ReturnPrompt } from '@/components/learn/return-prompt';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NuqsAdapter>
      <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
        <TooltipProvider delay={800}>
          <CommandPaletteProvider>{children}</CommandPaletteProvider>
          <Toaster position="bottom-center" visibleToasts={3} />
          <ReturnPrompt />
        </TooltipProvider>
      </ThemeProvider>
    </NuqsAdapter>
  );
}
