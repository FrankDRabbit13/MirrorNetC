"use client";

import { type ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthContextProvider } from "@/contexts/auth-context";
import { AppLayout } from "@/components/layout/app-layout";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <AuthContextProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <AppLayout>{children}</AppLayout>
      </ThemeProvider>
    </AuthContextProvider>
  );
}