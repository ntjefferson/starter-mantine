"use client";

import { auth } from "@/config/firebase";
import { AuthProvider } from "@/context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      retryOnMount: false, // This is the default
      refetchOnWindowFocus: false,
      refetchOnMount: false,
    },
  },
});

export const ClientProviders = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <AuthProvider auth={auth}>{children}</AuthProvider>
      </Suspense>
    </QueryClientProvider>
  );
};
