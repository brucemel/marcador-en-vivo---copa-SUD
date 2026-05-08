'use client';

import { useState, useEffect, useCallback } from 'react';
import type { MatchWithDetails } from '@/lib/types';
import MatchCard from '@/components/public/MatchCard';

type Filter = 'all' | 'football' | 'volleyball';

const STATUS_ORDER: Record<string, number> = {
  live: 0, second_half: 0, halftime: 1, scheduled: 2, finished: 3,
};

export default function PublicDashboard() {
  const [matches, setMatches] = useState<MatchWithDetails[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchMatches = useCallback(async () => {
    try {
      const res = await fetch('/api/matches', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setMatches(data.matches || []);
        setLastUpdated(new Date());
      }
    } catch { /* keep last data */ }
  }, []);

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 2500);
    return () => clearInterval(interval);
  }, [fetchMatches]);

  const filtered = matches
    .filter((m) => filter === 'all' || m.sport === filter)
    .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));

  const liveCount = filtered.filter(
    (m) => m.status === 'live' || m.status === 'second_half' || m.status === 'halftime'
  ).length;

  return (
    <div className="h-dvh flex flex-col overflow-hidden">
      {/* Dark base so empty areas aren't white */}
      <div className="fixed inset-0 pointer-events-none bg-[#0a0a0f]" />

      {/* Header */}
      <header className="relative z-40 shrink-0 bg-[#0a0a0f]/60 backdrop-blur-md border-b border-white/10">
        <div className="px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🏆</span>
            <span className="font-bold text-white text-sm">Copa SUD</span>
            <span className="text-gray-500 text-xs hidden sm:block">· Marcador en Vivo</span>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-600 hidden sm:block tabular-nums">
                {lastUpdated.toLocaleTimeString('es-PE', {
                  hour: '2-digit', minute: '2-digit', second: '2-digit',
                })}
              </span>
            )}
            {liveCount > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-green-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-live-pulse inline-block" />
                {liveCount} en vivo
              </div>
            )}
            <a
              href="/login"
              className="text-xs text-gray-500 hover:text-gray-300 bg-white/5 hover:bg-white/10 px-3 py-1 rounded-lg transition-all"
            >
              Admin
            </a>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="relative z-40 shrink-0 flex items-center gap-2 px-4 py-2 bg-[#0a0a0f]/50 backdrop-blur-sm border-b border-white/5">
        {(['all', 'football', 'volleyball'] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              filter === f
                ? 'bg-green-600/20 border border-green-500/30 text-green-400'
                : 'bg-white/5 border border-white/10 text-gray-500 hover:bg-white/10'
            }`}
          >
            {f === 'all' ? 'Todos' : f === 'football' ? '⚽ Fútbol' : '🏐 Vóley'}
          </button>
        ))}
      </div>

      {/* Match slides — each slide = 2 matches side by side, filling the full height */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-scroll snap-y snap-mandatory">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="text-6xl mb-4">🏟️</div>
            <p className="text-gray-400 text-lg font-medium">No hay partidos programados</p>
            <p className="text-gray-600 text-sm mt-1">Los partidos aparecerán aquí cuando sean creados</p>
          </div>
        ) : (
            // Mobile: 1 per slide. Desktop (md+): 2 per slide side by side
          <>
            {/* Mobile slides — 1 match each */}
            <div className="md:hidden">
              {filtered.map((m) => (
                <div key={m.id} className="h-full w-full snap-start snap-always p-3 flex">
                  <MatchCard match={m} large />
                </div>
              ))}
            </div>

            {/* Desktop slides — 2 matches side by side */}
            <div className="hidden md:block h-full">
              {Array.from({ length: Math.ceil(filtered.length / 2) }, (_, i) =>
                filtered.slice(i * 2, i * 2 + 2)
              ).map((pair, i) => (
                <div
                  key={i}
                  className="h-full w-full snap-start snap-always p-3 grid gap-3"
                  style={{
                    gridTemplateColumns: `repeat(${pair.length}, minmax(0, 1fr))`,
                  }}
                >
                  {pair.map((m) => (
                    <MatchCard key={m.id} match={m} large />
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
