'use client';

import { useState, FormEvent } from 'react';

interface Props {
  onCreated: () => void;
}

export default function CreateMatchForm({ onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sport, setSport] = useState<'football' | 'volleyball'>('football');
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [colorA, setColorA] = useState('#ef4444');
  const [colorB, setColorB] = useState('#3b82f6');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [pointsToWin, setPointsToWin] = useState(25);
  const [setsToWin, setSetsToWin] = useState(3);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sport,
          team_a: teamA,
          team_b: teamB,
          color_a: colorA,
          color_b: colorB,
          scheduled_at: scheduledDate && scheduledTime ? `${scheduledDate}T${scheduledTime}` : undefined,
          duration_minutes: durationMinutes,
          points_to_win: pointsToWin,
          sets_to_win: setsToWin,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al crear partido');
        return;
      }

      setTeamA('');
      setTeamB('');
      setScheduledDate('');
      setScheduledTime('');
      setOpen(false);
      onCreated();
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200"
      >
        <span className="text-lg">+</span> Nuevo Partido
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">Nuevo Partido</h2>
          <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white transition-colors text-xl">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2.5 text-red-400 text-sm">{error}</div>
          )}

          {/* Sport selector */}
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Deporte</label>
            <div className="grid grid-cols-2 gap-2">
              {(['football', 'volleyball'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSport(s)}
                  className={`py-2.5 rounded-xl font-medium text-sm transition-all border ${
                    sport === s
                      ? 'bg-green-600/20 border-green-500/50 text-green-400'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {s === 'football' ? '⚽ Fútbol' : '🏐 Vóley'}
                </button>
              ))}
            </div>
          </div>

          {/* Teams */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Equipo Local</label>
              <input
                type="text"
                value={teamA}
                onChange={(e) => setTeamA(e.target.value)}
                required
                className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 transition-all"
                placeholder="Real Madrid"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Equipo Visitante</label>
              <input
                type="text"
                value={teamB}
                onChange={(e) => setTeamB(e.target.value)}
                required
                className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 transition-all"
                placeholder="Barcelona"
              />
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Color Local</label>
              <div className="flex items-center gap-2">
                <input type="color" value={colorA} onChange={(e) => setColorA(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
                <span className="text-sm text-gray-400">{colorA}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Color Visitante</label>
              <div className="flex items-center gap-2">
                <input type="color" value={colorB} onChange={(e) => setColorB(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
                <span className="text-sm text-gray-400">{colorB}</span>
              </div>
            </div>
          </div>

          {/* Scheduled date + time */}
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">
              Fecha y Hora del Partido
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Fecha</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Hora</label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 transition-all"
                />
              </div>
            </div>
            {scheduledDate && scheduledTime && (
              <p className="text-xs text-green-400/70 mt-1.5">
                ✓ {new Date(`${scheduledDate}T${scheduledTime}`).toLocaleString('es-PE', {
                  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
                })}
              </p>
            )}
          </div>

          {/* Football duration */}
          {sport === 'football' && (
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">
                Duración del Partido
              </label>
              <div className="flex gap-2">
                {[60, 80, 90].map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setDurationMinutes(min)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                      durationMinutes === min
                        ? 'bg-green-600/20 border-green-500/50 text-green-400'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    {min} min
                  </button>
                ))}
                <div className="flex items-center gap-1.5 bg-[#0a0a0f] border border-white/10 rounded-xl px-3">
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-14 bg-transparent text-white text-sm text-center focus:outline-none"
                  />
                  <span className="text-gray-600 text-xs">min</span>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-1.5">
                Cada tiempo: {Math.floor(durationMinutes / 2)} min
              </p>
            </div>
          )}

          {/* Volleyball settings */}
          {sport === 'volleyball' && (
            <div className="grid grid-cols-2 gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Puntos por Set</label>
                <select
                  value={pointsToWin}
                  onChange={(e) => setPointsToWin(Number(e.target.value))}
                  className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
                >
                  <option value={15}>15</option>
                  <option value={21}>21</option>
                  <option value={25}>25</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">Sets para Ganar</label>
                <select
                  value={setsToWin}
                  onChange={(e) => setSetsToWin(Number(e.target.value))}
                  className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
                >
                  <option value={2}>Mejor de 3 (2)</option>
                  <option value={3}>Mejor de 5 (3)</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-medium py-2.5 rounded-xl transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all"
            >
              {loading ? 'Creando...' : 'Crear Partido'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
