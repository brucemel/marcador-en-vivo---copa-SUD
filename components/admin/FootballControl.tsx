'use client';

import { useState, useEffect } from 'react';
import type { MatchWithDetails } from '@/lib/types';
import { computeTimer, formatTimer } from '@/lib/types';

interface Props {
  match: MatchWithDetails;
  onUpdate: () => void;
}

export default function FootballControl({ match, onUpdate }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [playerA, setPlayerA] = useState('');
  const [playerB, setPlayerB] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(computeTimer(match));

  useEffect(() => {
    setTimerSeconds(computeTimer(match));
    if (!match.timer_running) return;
    const interval = setInterval(() => setTimerSeconds(computeTimer(match)), 1000);
    return () => clearInterval(interval);
  }, [match]);

  async function callApi(path: string, body?: object) {
    setLoading(path);
    try {
      const res = await fetch(`/api/matches/${match.id}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.ok) onUpdate();
    } finally {
      setLoading(null);
    }
  }

  async function callTimer(action: string) {
    setLoading(`timer-${action}`);
    try {
      const res = await fetch(`/api/matches/${match.id}/timer`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (res.ok) onUpdate();
    } finally {
      setLoading(null);
    }
  }

  const isLive = match.status === 'live' || match.status === 'second_half';
  const isHalftime = match.status === 'halftime';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  return (
    <div className="space-y-4">
      {/* Timer display */}
      <div className="bg-[#0a0a0f] rounded-2xl p-4 text-center border border-white/5">
        <div className="font-scoreboard text-6xl text-yellow-400 mb-1">{formatTimer(timerSeconds)}</div>
        <div className="text-xs text-gray-500">
          {match.status === 'halftime' ? 'MEDIO TIEMPO' :
           match.half === 2 ? '2DO TIEMPO' :
           match.status === 'live' ? '1ER TIEMPO' : match.status.toUpperCase()}
        </div>
      </div>

      {/* Match controls */}
      <div className="grid grid-cols-2 gap-2">
        {isScheduled && (
          <button
            onClick={() => callApi('start')}
            disabled={!!loading}
            className="col-span-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all text-sm"
          >
            {loading === 'start' ? '...' : '▶ Iniciar Partido'}
          </button>
        )}

        {isLive && (
          <>
            {match.timer_running ? (
              <button
                onClick={() => callTimer('pause')}
                disabled={!!loading}
                className="bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-600/30 text-yellow-400 font-medium py-2.5 rounded-xl transition-all text-sm"
              >
                ⏸ Pausar
              </button>
            ) : (
              <button
                onClick={() => callTimer('resume')}
                disabled={!!loading}
                className="bg-green-600/20 hover:bg-green-600/30 border border-green-600/30 text-green-400 font-medium py-2.5 rounded-xl transition-all text-sm"
              >
                ▶ Reanudar
              </button>
            )}

            {match.half === 1 && (
              <button
                onClick={() => callTimer('halftime')}
                disabled={!!loading}
                className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-600/30 text-blue-400 font-medium py-2.5 rounded-xl transition-all text-sm"
              >
                ⏱ Medio Tiempo
              </button>
            )}

            <button
              onClick={() => callApi('finish')}
              disabled={!!loading}
              className="col-span-2 bg-red-600/20 hover:bg-red-600/30 border border-red-600/30 text-red-400 font-medium py-2.5 rounded-xl transition-all text-sm"
            >
              ⏹ Finalizar Partido
            </button>
          </>
        )}

        {isHalftime && (
          <>
            <button
              onClick={() => callTimer('second_half')}
              disabled={!!loading}
              className="col-span-2 bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-all text-sm"
            >
              ▶ Iniciar 2do Tiempo
            </button>
            <button
              onClick={() => callApi('finish')}
              disabled={!!loading}
              className="col-span-2 bg-red-600/20 hover:bg-red-600/30 border border-red-600/30 text-red-400 font-medium py-2.5 rounded-xl transition-all text-sm"
            >
              ⏹ Finalizar Partido
            </button>
          </>
        )}
      </div>

      {/* Goal controls */}
      {(isLive || isHalftime) && (
        <div className="space-y-3">
          <h3 className="text-xs text-gray-400 uppercase tracking-wider font-medium">Registrar Gol</h3>

          {/* Team A goal */}
          <div className="flex gap-2">
            <input
              type="text"
              value={playerA}
              onChange={(e) => setPlayerA(e.target.value)}
              placeholder="Jugador (opcional)"
              className="flex-1 bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500/30 transition-all"
            />
            <button
              onClick={() => { callApi('goal', { team: 'A', player_name: playerA }); setPlayerA(''); }}
              disabled={!!loading}
              className="px-4 py-2 rounded-xl text-white font-bold text-sm transition-all disabled:opacity-50"
              style={{ backgroundColor: match.color_a + 'cc', border: `1px solid ${match.color_a}44` }}
            >
              GOL {match.team_a.split(' ')[0]}
            </button>
          </div>

          {/* Team B goal */}
          <div className="flex gap-2">
            <input
              type="text"
              value={playerB}
              onChange={(e) => setPlayerB(e.target.value)}
              placeholder="Jugador (opcional)"
              className="flex-1 bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500/30 transition-all"
            />
            <button
              onClick={() => { callApi('goal', { team: 'B', player_name: playerB }); setPlayerB(''); }}
              disabled={!!loading}
              className="px-4 py-2 rounded-xl text-white font-bold text-sm transition-all disabled:opacity-50"
              style={{ backgroundColor: match.color_b + 'cc', border: `1px solid ${match.color_b}44` }}
            >
              GOL {match.team_b.split(' ')[0]}
            </button>
          </div>

          {/* Undo */}
          {match.goals && match.goals.length > 0 && (
            <button
              onClick={() => callApi('undo-goal')}
              disabled={!!loading}
              className="w-full bg-orange-600/10 hover:bg-orange-600/20 border border-orange-600/20 text-orange-400 text-sm font-medium py-2 rounded-xl transition-all"
            >
              ↩ Deshacer último gol
            </button>
          )}
        </div>
      )}

      {/* Goals list */}
      {match.goals && match.goals.length > 0 && (
        <div className="bg-[#0a0a0f] rounded-xl p-3 border border-white/5">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Goles</h4>
          <div className="space-y-1">
            {match.goals.map((g) => (
              <div key={g.id} className="flex items-center gap-2 text-sm">
                <span className="font-mono text-yellow-500 w-8 text-right">{g.minute}&apos;</span>
                <span className="text-gray-300">⚽</span>
                <span className="text-gray-200">{g.team === 'A' ? match.team_a : match.team_b}</span>
                {g.player_name && <span className="text-gray-500 text-xs">({g.player_name})</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {isFinished && (
        <div className="text-center text-gray-500 text-sm py-2">Partido finalizado</div>
      )}
    </div>
  );
}
