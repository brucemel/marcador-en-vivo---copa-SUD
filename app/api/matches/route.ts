import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthFromRequest, requireStaff } from '@/lib/auth';

export async function GET() {
  try {
    const matches = await sql`
      SELECT * FROM matches ORDER BY created_at DESC
    `;

    const matchIds = matches.map((m) => m.id);

    if (matchIds.length === 0) {
      return NextResponse.json({ matches: [] });
    }

    const goals = await sql`
      SELECT * FROM goals WHERE match_id = ANY(${matchIds}) ORDER BY created_at ASC
    `;

    const sets = await sql`
      SELECT * FROM sets WHERE match_id = ANY(${matchIds}) ORDER BY set_number ASC
    `;

    const enriched = matches.map((match) => ({
      ...match,
      goals: goals.filter((g) => g.match_id === match.id),
      sets: sets.filter((s) => s.match_id === match.id),
    }));

    return NextResponse.json({ matches: enriched });
  } catch (error) {
    console.error('GET /api/matches error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthFromRequest(req);
    if (!requireStaff(auth)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      sport,
      team_a,
      team_b,
      color_a = '#ef4444',
      color_b = '#3b82f6',
      scheduled_at,
      points_to_win = 25,
      sets_to_win = 3,
      duration_minutes = 90,
    } = body;

    if (!sport || !team_a || !team_b) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO matches (sport, team_a, team_b, color_a, color_b, scheduled_at, points_to_win, sets_to_win, duration_minutes)
      VALUES (${sport}, ${team_a}, ${team_b}, ${color_a}, ${color_b}, ${scheduled_at || null}, ${points_to_win}, ${sets_to_win}, ${duration_minutes})
      RETURNING *
    `;

    return NextResponse.json({ match: result[0] }, { status: 201 });
  } catch (error) {
    console.error('POST /api/matches error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
