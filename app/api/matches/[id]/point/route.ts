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
    const { team } = await req.json();

    if (team !== 'A' && team !== 'B') {
      return NextResponse.json({ error: 'Invalid team' }, { status: 400 });
    }

    const current = await sql`SELECT * FROM matches WHERE id = ${id}`;
    if (current.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const match = current[0];

    let newA = match.current_set_a;
    let newB = match.current_set_b;
    if (team === 'A') newA++;
    else newB++;

    const ptw = match.points_to_win;
    const stw = match.sets_to_win;

    // Check if set is won
    const setWinner =
      (newA >= ptw && newA - newB >= 2) ? 'A' :
      (newB >= ptw && newB - newA >= 2) ? 'B' : null;

    let updatedMatch;

    if (setWinner) {
      const newSetsA = match.sets_a + (setWinner === 'A' ? 1 : 0);
      const newSetsB = match.sets_b + (setWinner === 'B' ? 1 : 0);
      const setNumber = (await sql`SELECT COUNT(*) as cnt FROM sets WHERE match_id = ${id}`)[0].cnt;

      // Save set result
      await sql`
        INSERT INTO sets (match_id, set_number, score_a, score_b, winner)
        VALUES (${id}, ${Number(setNumber) + 1}, ${newA}, ${newB}, ${setWinner})
      `;

      // Check if match is won
      const matchWinner = newSetsA >= stw ? 'A' : newSetsB >= stw ? 'B' : null;

      if (matchWinner) {
        updatedMatch = await sql`
          UPDATE matches
          SET sets_a = ${newSetsA}, sets_b = ${newSetsB},
              current_set_a = ${newA}, current_set_b = ${newB},
              status = 'finished'
          WHERE id = ${id}
          RETURNING *
        `;
      } else {
        updatedMatch = await sql`
          UPDATE matches
          SET sets_a = ${newSetsA}, sets_b = ${newSetsB},
              current_set_a = 0, current_set_b = 0
          WHERE id = ${id}
          RETURNING *
        `;
      }
    } else {
      updatedMatch = await sql`
        UPDATE matches
        SET current_set_a = ${newA}, current_set_b = ${newB}
        WHERE id = ${id}
        RETURNING *
      `;
    }

    const sets = await sql`SELECT * FROM sets WHERE match_id = ${id} ORDER BY set_number ASC`;
    return NextResponse.json({ match: { ...updatedMatch[0], sets } });
  } catch (error) {
    console.error('POST /point error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
