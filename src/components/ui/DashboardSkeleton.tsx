import React from "react";

/**
 * DashboardSkeleton — Esqueleto de carregamento com shimmer anti-CLS
 * Substitui o spinner vazio na carga do painel do arquiteto.
 */
export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F6] via-35% to-[#ECECEE] antialiased">
      {/* Header Skeleton */}
      <div className="border-b border-zinc-200 bg-white/90 px-4 sm:px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-zinc-200 animate-pulse" />
            <div className="space-y-1.5">
              <div className="h-4 w-32 rounded bg-zinc-200 animate-pulse" />
              <div className="h-3 w-20 rounded bg-zinc-100 animate-pulse" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-24 rounded-xl bg-zinc-200 animate-pulse" />
            <div className="h-8 w-28 rounded-xl bg-zinc-900/10 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Main Skeleton */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-10">
        {/* KPI Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 bg-white rounded-2xl p-7 border border-zinc-200 relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <div className="h-4 w-40 rounded bg-zinc-200" />
              <div className="h-6 w-24 rounded-full bg-zinc-100" />
            </div>
            <div className="h-14 w-28 rounded bg-zinc-200 mb-4" />
            <div className="h-3 w-full rounded-full bg-zinc-100 mt-6" />
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-zinc-200/50 to-transparent" />
          </div>

          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-5">
            <div className="bg-white rounded-2xl p-6 border border-zinc-200 relative overflow-hidden">
              <div className="h-4 w-28 rounded bg-zinc-200 mb-3" />
              <div className="h-8 w-16 rounded bg-zinc-200" />
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-zinc-200/50 to-transparent" />
            </div>
            <div className="bg-white rounded-2xl p-6 border border-zinc-200 relative overflow-hidden">
              <div className="h-4 w-32 rounded bg-zinc-200 mb-3" />
              <div className="h-8 w-16 rounded bg-zinc-200" />
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-zinc-200/50 to-transparent" />
            </div>
          </div>
        </div>

        {/* Project Cards Grid Skeleton */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div className="h-6 w-48 rounded bg-zinc-200" />
            <div className="h-4 w-20 rounded bg-zinc-100" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-zinc-200 overflow-hidden relative"
              >
                <div className="h-44 w-full bg-zinc-100" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 rounded bg-zinc-200" />
                  <div className="h-3 w-1/2 rounded bg-zinc-100" />
                  <div className="h-2.5 w-full rounded-full bg-zinc-100 mt-4" />
                </div>
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-zinc-200/50 to-transparent" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
