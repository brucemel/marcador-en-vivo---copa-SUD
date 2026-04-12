import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthFromRequest, requireStaff } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthFromRequest(req);
    if (!requireStaff(auth)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;

    const current = await sql`SELECT * FROM matches WHERE id = ${id}`;
    if (current.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const match = current[0];

    // If both at 0, check if we can undo from last set
    if (match.current_set_a === 0 && match.current_set_b === 0) {
      const lastSet = await sql`
        SELECT * FROM sets WHERE match_id = ${id} ORDER BY set_number DESC LIMIT 1
      `;
      if (lastSet.length === 0) {
        return NextResponse.json({ error: 'Nothing to undo' }, { status: 400 });
      }
      const ls = lastSet[0];
      const newSetsA = match.sets_a - (ls.winner === 'A' ? 1 : 0);
      const newSetsB = match.sets_b - (ls.winner === 'B' ? 1 : 0);

      await sql`DELETE FROM sets WHERE id = ${ls.id}`;

      // Restore last point (subtract one from the set-winning team)
      const restoredA = ls.winner === 'A' ? ls.score_a - 1 : ls.score_a;
      const restoredB = ls.winner === 'B' ? ls.score_b - 1 : ls.score_b;

      const result = await sql`
        UPDATE matches
        SET sets_a = ${newSetsA}, sets_b = ${newSetsB},
            current_set_a = ${restoredA}, current_set_b = ${restoredB},
            status = 'live'
        WHERE id = ${id}
        RETURNING *
      `;
      const sets = await sql`SELECT * FROM sets WHERE match_id = ${id} ORDER BY set_number ASC`;
      return NextResponse.json({ match: { ...result[0], sets } });
    }

    // Otherwise just subtract one point from the last team that scored
    // We can't know which team without tracking, so we allow the admin to pass the team
    const { team } = await req.json().catch(() => ({ team: null }));

    let result;
    if (team === 'A') {
      result = await sql`
        UPDATE matches SET current_set_a = GREATEST(0, current_set_a - 1) WHERE id = ${id} RETURNING *
      `;
    } else if (team === 'B') {
      result = await sql`
        UPDATE matches SET current_set_b = GREATEST(0, current_set_b - 1) WHERE id = ${id} RETURNING *
      `;
    } else {
      // Default: undo last point (subtract from whoever has more, or A)
      if (match.current_set_a >= match.current_set_b && match.current_set_a > 0) {
        result = await sql`
          UPDATE matches SET current_set_a = current_set_a - 1 WHERE id = ${id} RETURNING *
        `;
      } else if (match.current_set_b > 0) {
        result = await sql`
          UPDATE matches SET current_set_b = current_set_b - 1 WHERE id = ${id} RETURNING *
        `;
      } else {
        return NextResponse.json({ error: 'Nothing to undo' }, { status: 400 });
      }
    }

    const sets = await sql`SELECT * FROM sets WHERE match_id = ${id} ORDER BY set_number ASC`;
    return NextResponse.json({ match: { ...result[0], sets } });
  } catch (error) {
    console.error('POST /undo-point error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
