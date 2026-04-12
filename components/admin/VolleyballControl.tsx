'use client';

import { useState } from 'react';
import type { MatchWithDetails } from '@/lib/types';

interface Props {
  match: MatchWithDetails;
  onUpdate: () => void;
}

export default function VolleyballControl({ match, onUpdate }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [undoTeam, setUndoTeam] = useState<'A' | 'B'>('A');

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

  const isScheduled = match.status === 'scheduled';
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const currentSetNum = (match.sets?.length ?? 0) + 1;

  const setsNeeded = match.sets_to_win;
  const bestOf = setsNeeded * 2 - 1;

  return (
    <div className="space-y-4">
      {/* Sets display */}
      <div className="bg-[#0a0a0f] rounded-2xl p-4 border border-white/5">
        <div className="text-center mb-3">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Sets ganados</div>
          <div className="flex items-center justify-center gap-3">
            <span className="font-scoreboard text-4xl text-white">{match.sets_a}</span>
            <span className="text-gray-600">-</span>
            <span className="font-scoreboard text-4xl text-white">{match.sets_b}</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">Mejor de {bestOf} (primero en ganar {setsNeeded})</div>
        </div>

        {/* Completed sets */}
        {match.sets && match.sets.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center mt-2 pt-2 border-t border-white/5">
            {match.sets.map((s) => (
              <div key={s.id} className="text-xs bg-white/5 rounded-lg px-2 py-1 text-gray-400">
                <span className="text-gray-500 mr-1">S{s.set_number}:</span>
                <span className={s.winner === 'A' ? 'text-white font-bold' : ''}>{s.score_a}</span>
                <span className="text-gray-600">-</span>
                <span className={s.winner === 'B' ? 'text-white font-bold' : ''}>{s.score_b}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Current set score */}
      {isLive && (
        <div className="bg-[#0a0a0f] rounded-2xl p-4 border border-green-500/10 text-center">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Set {currentSetNum} - puntos</div>
          <div className="flex items-center justify-center gap-3">
            <div className="text-center">
              <div className="font-scoreboard text-5xl text-yellow-400">{match.current_set_a}</div>
              <div className="text-xs text-gray-500 mt-1 truncate max-w-[80px]">{match.team_a}</div>
            </div>
            <span className="font-scoreboard text-3xl text-gray-600">-</span>
            <div className="text-center">
              <div className="font-scoreboard text-5xl text-yellow-400">{match.current_set_b}</div>
              <div className="text-xs text-gray-500 mt-1 truncate max-w-[80px]">{match.team_b}</div>
            </div>
          </div>
          <div className="text-xs text-gray-600 mt-2">
            Ganar set: {match.points_to_win} puntos con diferencia de 2
          </div>
        </div>
      )}

      {/* Match controls */}
      {isScheduled && (
        <button
          onClick={() => callApi('start')}
          disabled={!!loading}
          className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all"
        >
          {loading === 'start' ? '...' : '▶ Iniciar Partido'}
        </button>
      )}

      {/* Point buttons */}
      {isLive && (
        <div className="space-y-3">
          <h3 className="text-xs text-gray-400 uppercase tracking-wider font-medium">Marcar Punto</h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => callApi('point', { team: 'A' })}
              disabled={!!loading}
              className="py-6 rounded-2xl text-white font-bold text-lg transition-all disabled:opacity-50 active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${match.color_a}22, ${match.color_a}44)`,
                border: `2px solid ${match.color_a}66`,
              }}
            >
              <div className="text-2xl mb-1">+1</div>
              <div className="text-xs font-normal opacity-80 truncate px-2">{match.team_a}</div>
            </button>

            <button
              onClick={() => callApi('point', { team: 'B' })}
              disabled={!!loading}
              className="py-6 rounded-2xl text-white font-bold text-lg transition-all disabled:opacity-50 active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${match.color_b}22, ${match.color_b}44)`,
                border: `2px solid ${match.color_b}66`,
              }}
            >
              <div className="text-2xl mb-1">+1</div>
              <div className="text-xs font-normal opacity-80 truncate px-2">{match.team_b}</div>
            </button>
          </div>

          {/* Undo */}
          <div className="flex gap-2">
            <select
              value={undoTeam}
              onChange={(e) => setUndoTeam(e.target.value as 'A' | 'B')}
              className="bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2 text-sm text-gray-300 focus:outline-none"
            >
              <option value="A">{match.team_a}</option>
              <option value="B">{match.team_b}</option>
            </select>
            <button
              onClick={() => callApi('undo-point', { team: undoTeam })}
              disabled={!!loading}
              className="flex-1 bg-orange-600/10 hover:bg-orange-600/20 border border-orange-600/20 text-orange-400 text-sm font-medium py-2 rounded-xl transition-all"
            >
              ↩ Deshacer punto
            </button>
          </div>

          <button
            onClick={() => callApi('finish')}
            disabled={!!loading}
            className="w-full bg-red-600/10 hover:bg-red-600/20 border border-red-600/20 text-red-400 text-sm font-medium py-2.5 rounded-xl transition-all"
          >
            ⏹ Finalizar Partido
          </button>
        </div>
      )}

      {isFinished && (
        <div className="text-center text-gray-500 text-sm py-2">Partido finalizado</div>
      )}
    </div>
  );
}
