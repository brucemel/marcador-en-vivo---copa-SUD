'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { MatchWithDetails } from '@/lib/types';
import type { JWTPayload } from '@/lib/auth';
import CreateMatchForm from '@/components/admin/CreateMatchForm';
import FootballControl from '@/components/admin/FootballControl';
import VolleyballControl from '@/components/admin/VolleyballControl';
import UserManagement from '@/components/admin/UserManagement';

type Tab = 'matches' | 'users';

function ScoreBadge({ match }: { match: MatchWithDetails }) {
  if (match.sport === 'football') {
    return <span className="font-scoreboard text-white">{match.score_a} - {match.score_b}</span>;
  }
  return (
    <span className="font-scoreboard text-white text-sm">
      {match.sets_a}-{match.sets_b} sets | {match.current_set_a}-{match.current_set_b} pts
    </span>
  );
}

function StatusDot({ status }: { status: string }) {
  if (status === 'live' || status === 'second_half') {
    return <span className="w-2 h-2 rounded-full bg-green-500 animate-live-pulse inline-block" />;
  }
  if (status === 'halftime') return <span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" />;
  if (status === 'finished') return <span className="w-2 h-2 rounded-full bg-gray-500 inline-block" />;
  return <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />;
}

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<JWTPayload | null>(null);
  const [matches, setMatches] = useState<MatchWithDetails[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<MatchWithDetails | null>(null);
  const [tab, setTab] = useState<Tab>('matches');
  const [loadingAuth, setLoadingAuth] = useState(true);
  // Ref to track selected match ID without creating fetchMatches dependency loop
  const selectedMatchIdRef = useRef<number | null>(null);

  // Keep ref in sync with selected match ID
  useEffect(() => {
    selectedMatchIdRef.current = selectedMatch?.id ?? null;
  }, [selectedMatch]);

  // Auth check
  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((data) => {
      if (!data.user) {
        router.push('/login');
      } else {
        setUser(data.user);
        setLoadingAuth(false);
      }
    });
  }, [router]);

  const fetchMatches = useCallback(async () => {
    const res = await fetch('/api/matches', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const list: MatchWithDetails[] = data.matches || [];
      setMatches(list);
      // Use ref to refresh selected match — no state dependency, no loop
      if (selectedMatchIdRef.current !== null) {
        const updated = list.find((m) => m.id === selectedMatchIdRef.current);
        if (updated) setSelectedMatch(updated);
      }
    }
  }, []); // stable — never recreated

  useEffect(() => {
    if (!loadingAuth) {
      fetchMatches();
      const interval = setInterval(fetchMatches, 3000);
      return () => clearInterval(interval);
    }
  }, [loadingAuth, fetchMatches]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  async function handleDeleteMatch(id: number) {
    if (!confirm('¿Eliminar este partido?')) return;
    await fetch(`/api/matches/${id}`, { method: 'DELETE' });
    if (selectedMatch?.id === id) setSelectedMatch(null);
    fetchMatches();
  }

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-gray-400">Verificando acceso...</div>
      </div>
    );
  }

  const activeMatches = matches.filter((m) => m.status !== 'finished');
  const finishedMatches = matches.filter((m) => m.status === 'finished');

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0f]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🏆</span>
            <span className="font-bold text-white text-sm">Copa SUD</span>
            <span className="text-xs bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500 hidden sm:block">{user?.username}</span>
            <a href="/" target="_blank" className="text-xs text-gray-500 hover:text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg transition-all">
              Ver público
            </a>
            <button onClick={handleLogout} className="text-xs text-red-400 hover:text-red-300 bg-red-500/10 px-3 py-1.5 rounded-lg transition-all">
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setTab('matches')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === 'matches'
                ? 'bg-green-600/20 border border-green-500/30 text-green-400'
                : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'
            }`}
          >
            ⚽ Partidos
          </button>
          {user?.role === 'admin' && (
            <button
              onClick={() => setTab('users')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === 'users'
                  ? 'bg-green-600/20 border border-green-500/30 text-green-400'
                  : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'
              }`}
            >
              👥 Usuarios
            </button>
          )}
          {tab === 'matches' && (
            <div className="ml-auto">
              <CreateMatchForm onCreated={fetchMatches} />
            </div>
          )}
        </div>

        {tab === 'users' ? (
          <div className="max-w-xl">
            <UserManagement />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            {/* Matches list */}
            <div className="space-y-6">
              {/* Active matches */}
              {activeMatches.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Partidos Activos</h2>
                  <div className="space-y-2">
                    {activeMatches.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => setSelectedMatch(m)}
                        className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                          selectedMatch?.id === m.id
                            ? 'bg-green-600/10 border-green-500/30'
                            : 'bg-[#13131a] border-white/8 hover:border-white/15'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <StatusDot status={m.status} />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {m.team_a} vs {m.team_b}
                            </div>
                            <div className="text-xs text-gray-500">
                              {m.sport === 'football' ? '⚽' : '🏐'} {m.status === 'scheduled' ? 'Programado' : m.status === 'halftime' ? 'Medio Tiempo' : m.status === 'live' || m.status === 'second_half' ? 'En Vivo' : 'Finalizado'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-2 flex-shrink-0">
                          <ScoreBadge match={m} />
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteMatch(m.id); }}
                            className="text-gray-600 hover:text-red-400 text-lg leading-none transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Finished matches */}
              {finishedMatches.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Finalizados</h2>
                  <div className="space-y-2">
                    {finishedMatches.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => setSelectedMatch(m)}
                        className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                          selectedMatch?.id === m.id
                            ? 'bg-white/5 border-white/20'
                            : 'bg-[#13131a] border-white/5 hover:border-white/10 opacity-60 hover:opacity-80'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <StatusDot status={m.status} />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">{m.team_a} vs {m.team_b}</div>
                            <div className="text-xs text-gray-500">{m.sport === 'football' ? '⚽' : '🏐'} Finalizado</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-2 flex-shrink-0">
                          <ScoreBadge match={m} />
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteMatch(m.id); }}
                            className="text-gray-600 hover:text-red-400 text-lg leading-none transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {matches.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                  <div className="text-4xl mb-3">🏟️</div>
                  <div>No hay partidos aún. Crea uno con el botón &quot;Nuevo Partido&quot;.</div>
                </div>
              )}
            </div>

            {/* Match control panel */}
            <div className="lg:sticky lg:top-20 lg:self-start">
              {selectedMatch ? (
                <div className="bg-[#13131a] border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-semibold text-white text-sm">{selectedMatch.team_a} vs {selectedMatch.team_b}</div>
                      <div className="text-xs text-gray-500">{selectedMatch.sport === 'football' ? '⚽ Fútbol' : '🏐 Vóley'}</div>
                    </div>
                    <button onClick={() => setSelectedMatch(null)} className="text-gray-500 hover:text-white text-lg transition-colors">✕</button>
                  </div>

                  {selectedMatch.sport === 'football' ? (
                    <FootballControl match={selectedMatch} onUpdate={fetchMatches} />
                  ) : (
                    <VolleyballControl match={selectedMatch} onUpdate={fetchMatches} />
                  )}
                </div>
              ) : (
                <div className="bg-[#13131a] border border-white/5 rounded-2xl p-8 text-center text-gray-600">
                  <div className="text-3xl mb-2">👆</div>
                  <div className="text-sm">Selecciona un partido para controlarlo</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
