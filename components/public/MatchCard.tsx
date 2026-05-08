'use client';

import { useEffect, useState, useRef } from 'react';
import type { MatchWithDetails } from '@/lib/types';
import { computeTimer, formatTimer } from '@/lib/types';

interface Props {
  match: MatchWithDetails;
  large?: boolean;
}

export default function MatchCard({ match }: Props) {
  const isLive = match.status === 'live' || match.status === 'second_half' || match.status === 'halftime';
  const [timerSeconds, setTimerSeconds] = useState(computeTimer(match));
  const [flashScore, setFlashScore] = useState(false);
  const prevScoreRef = useRef(`${match.score_a}-${match.score_b}`);
  const prevSetRef = useRef(`${match.current_set_a}-${match.current_set_b}`);

  useEffect(() => {
    if (match.sport !== 'football' || match.status === 'finished' || match.status === 'halftime') {
      setTimerSeconds(computeTimer(match));
      return;
    }
    if (!match.timer_running) { setTimerSeconds(computeTimer(match)); return; }
    const interval = setInterval(() => setTimerSeconds(computeTimer(match)), 1000);
    return () => clearInterval(interval);
  }, [match]);

  useEffect(() => {
    const current = `${match.score_a}-${match.score_b}`;
    const currentSet = `${match.current_set_a}-${match.current_set_b}`;
    if (current !== prevScoreRef.current || currentSet !== prevSetRef.current) {
      setFlashScore(true);
      prevScoreRef.current = current;
      prevSetRef.current = currentSet;
      setTimeout(() => setFlashScore(false), 700);
    }
  }, [match.score_a, match.score_b, match.current_set_a, match.current_set_b]);

  const completedSets = match.sets?.length ?? 0;
  const currentSetNum = completedSets + 1;
  const initA = match.team_a.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
  const initB = match.team_b.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

  const bgImage = match.sport === 'football' ? '/football-bg.jpg' : '/volleyball-bg.jpg';

  return (
    <div
      className={`w-full h-full flex flex-col border rounded-2xl overflow-hidden transition-all duration-300 relative ${
        isLive ? 'border-green-500/30 card-live-glow' : 'border-white/10'
      }`}
    >
      {/* Sport-specific background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[#0a0a0f]/60 backdrop-blur-[2px]" />
      {/* ── TOP BAR ── */}
      <div className="relative z-10 shrink-0 flex items-center justify-between px-5 py-3 border-b border-white/8">
        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="text-base">{match.sport === 'football' ? '⚽' : '🏐'}</span>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {match.sport === 'football' ? 'Fútbol' : 'Vóley'}
          </span>
          {isLive && match.status !== 'halftime' && (
            <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/30 rounded-full px-3 py-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-live-pulse inline-block" />
              <span className="text-green-400 text-xs font-bold uppercase tracking-widest">En Vivo</span>
            </div>
          )}
          {match.status === 'halftime' && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-full px-3 py-1">
              <span className="text-yellow-400 text-xs font-bold uppercase tracking-widest">Medio Tiempo</span>
            </div>
          )}
          {match.status === 'scheduled' && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-full px-3 py-1">
              <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">Próximamente</span>
            </div>
          )}
          {match.status === 'finished' && (
            <div className="bg-white/5 border border-white/10 rounded-full px-3 py-1">
              <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Finalizado</span>
            </div>
          )}
        </div>

        {/* Timer / Set info */}
        <div className="flex items-center gap-4">
          {match.sport === 'volleyball' && (
            <span className="text-sm text-gray-400 font-medium">
              Set {currentSetNum} &nbsp;·&nbsp; {match.sets_a} – {match.sets_b} sets
            </span>
          )}
          {match.sport === 'football' && isLive && (
            <span className="font-scoreboard text-yellow-400 text-2xl tabular-nums">
              {match.status === 'halftime' ? 'HT' : formatTimer(timerSeconds)}
            </span>
          )}
          {match.sport === 'football' && match.half === 2 && isLive && (
            <span className="text-xs text-gray-500">2° Tiempo</span>
          )}
        </div>
      </div>

      {/* ── CENTER: TEAMS + SCORE (fills all remaining space) ── */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-4 sm:px-8 py-4">
        <div className="w-full flex items-center justify-between gap-4 sm:gap-8">

          {/* Team A */}
          <div className="flex flex-col items-center gap-3 flex-1 min-w-0">
            <div
              className="rounded-2xl flex items-center justify-center font-black shadow-xl
                         w-16 h-16 text-2xl
                         sm:w-24 sm:h-24 sm:text-4xl
                         md:w-32 md:h-32 md:text-5xl
                         lg:w-40 lg:h-40 lg:text-6xl"
              style={{ backgroundColor: match.color_a + '28', border: `3px solid ${match.color_a}60` }}
            >
              <span style={{ color: match.color_a }}>{initA}</span>
            </div>
            <span
              className="font-bold text-white text-center leading-tight
                         text-base sm:text-xl md:text-2xl lg:text-3xl
                         max-w-[120px] sm:max-w-[180px] md:max-w-[220px]"
            >
              {match.team_a}
            </span>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div
              className={`flex items-center gap-2 sm:gap-4 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl ${
                flashScore ? 'animate-score-flash' : ''
              }`}
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              {match.sport === 'football' ? (
                <>
                  <span className="font-scoreboard text-white tabular-nums
                                   text-6xl sm:text-8xl md:text-9xl lg:text-[10rem]">
                    {match.score_a}
                  </span>
                  <span className="font-scoreboard text-gray-600
                                   text-4xl sm:text-6xl md:text-7xl">
                    –
                  </span>
                  <span className="font-scoreboard text-white tabular-nums
                                   text-6xl sm:text-8xl md:text-9xl lg:text-[10rem]">
                    {match.score_b}
                  </span>
                </>
              ) : (
                <div className="text-center">
                  <div className="flex items-center gap-2 sm:gap-4">
                    <span className="font-scoreboard text-yellow-400 tabular-nums
                                     text-6xl sm:text-8xl md:text-9xl lg:text-[10rem]">
                      {match.current_set_a}
                    </span>
                    <span className="font-scoreboard text-gray-600
                                     text-4xl sm:text-6xl md:text-7xl">
                      –
                    </span>
                    <span className="font-scoreboard text-yellow-400 tabular-nums
                                     text-6xl sm:text-8xl md:text-9xl lg:text-[10rem]">
                      {match.current_set_b}
                    </span>
                  </div>
                  <div className="text-gray-500 text-sm sm:text-base mt-1">puntos</div>
                </div>
              )}
            </div>

            {/* Scheduled time */}
            {match.status === 'scheduled' && match.scheduled_at && (
              <span className="text-gray-500 text-sm mt-1">
                {new Date(match.scheduled_at).toLocaleString('es-PE', {
                  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                })}
              </span>
            )}
          </div>

          {/* Team B */}
          <div className="flex flex-col items-center gap-3 flex-1 min-w-0">
            <div
              className="rounded-2xl flex items-center justify-center font-black shadow-xl
                         w-16 h-16 text-2xl
                         sm:w-24 sm:h-24 sm:text-4xl
                         md:w-32 md:h-32 md:text-5xl
                         lg:w-40 lg:h-40 lg:text-6xl"
              style={{ backgroundColor: match.color_b + '28', border: `3px solid ${match.color_b}60` }}
            >
              <span style={{ color: match.color_b }}>{initB}</span>
            </div>
            <span
              className="font-bold text-white text-center leading-tight
                         text-base sm:text-xl md:text-2xl lg:text-3xl
                         max-w-[120px] sm:max-w-[180px] md:max-w-[220px]"
            >
              {match.team_b}
            </span>
          </div>

        </div>
      </div>

      {/* ── BOTTOM: details ── */}
      <div className="relative z-10 shrink-0 border-t border-white/8 px-5 py-3 min-h-[48px] flex items-center">
        {match.sport === 'football' && match.goals && match.goals.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {match.goals.map((goal) => (
              <span key={goal.id} className="text-sm text-gray-400">
                <span className="text-yellow-500 font-mono font-semibold">{goal.minute}&apos;</span>
                {' '}<span className="text-gray-300">{goal.team === 'A' ? match.team_a : match.team_b}</span>
                {goal.player_name && <span className="text-gray-600"> · {goal.player_name}</span>}
              </span>
            ))}
          </div>
        )}

        {match.sport === 'volleyball' && match.sets && match.sets.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-600 uppercase tracking-wider mr-1">Sets:</span>
            {match.sets.map((s) => (
              <div key={s.id} className="text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-gray-300">
                <span className="text-gray-500 mr-1 text-xs">S{s.set_number}</span>
                <span className={s.winner === 'A' ? 'text-white font-bold' : ''}>{s.score_a}</span>
                <span className="text-gray-600 mx-0.5">–</span>
                <span className={s.winner === 'B' ? 'text-white font-bold' : ''}>{s.score_b}</span>
              </div>
            ))}
            {match.status === 'live' && (
              <div className="text-sm bg-green-500/10 border border-green-500/25 rounded-lg px-3 py-1 text-green-400">
                <span className="text-gray-500 mr-1 text-xs">S{currentSetNum}</span>
                {match.current_set_a}–{match.current_set_b}
              </div>
            )}
          </div>
        )}

        {match.sport === 'football' && (!match.goals || match.goals.length === 0) && (
          <span className="text-sm text-gray-600">
            {match.status === 'scheduled' ? 'Partido por comenzar' : 'Sin goles aún'}
          </span>
        )}

        {match.sport === 'volleyball' && (!match.sets || match.sets.length === 0) && (
          <span className="text-sm text-gray-600">
            {match.status === 'scheduled' ? 'Partido por comenzar' : `Set ${currentSetNum} en juego · ${match.current_set_a}–${match.current_set_b}`}
          </span>
        )}
      </div>
    </div>
  );
}
