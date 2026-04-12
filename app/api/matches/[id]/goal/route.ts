import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthFromRequest, requireStaff } from '@/lib/auth';
import { computeTimer } from '@/lib/types';
import type { Match } from '@/lib/types';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthFromRequest(req);
    if (!requireStaff(auth)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const { team, player_name } = await req.json();

    if (team !== 'A' && team !== 'B') {
      return NextResponse.json({ error: 'Invalid team' }, { status: 400 });
    }

    const current = await sql`SELECT * FROM matches WHERE id = ${id}`;
    if (current.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const match = current[0] as Match;

    const minute = Math.floor(computeTimer(match) / 60);

    await sql`
      INSERT INTO goals (match_id, team, minute, player_name)
      VALUES (${id}, ${team}, ${minute}, ${player_name || null})
    `;

    let result;
    if (team === 'A') {
      result = await sql`UPDATE matches SET score_a = score_a + 1 WHERE id = ${id} RETURNING *`;
    } else {
      result = await sql`UPDATE matches SET score_b = score_b + 1 WHERE id = ${id} RETURNING *`;
    }

    const goals = await sql`SELECT * FROM goals WHERE match_id = ${id} ORDER BY created_at ASC`;
    return NextResponse.json({ match: { ...result[0], goals } });
  } catch (error) {
    console.error('POST /goal error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
