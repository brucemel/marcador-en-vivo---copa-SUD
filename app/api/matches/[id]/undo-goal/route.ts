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

    // Find last goal
    const lastGoals = await sql`
      SELECT * FROM goals WHERE match_id = ${id} ORDER BY created_at DESC LIMIT 1
    `;

    if (lastGoals.length === 0) {
      return NextResponse.json({ error: 'No goals to undo' }, { status: 400 });
    }

    const lastGoal = lastGoals[0];
    await sql`DELETE FROM goals WHERE id = ${lastGoal.id}`;

    let result;
    if (lastGoal.team === 'A') {
      result = await sql`
        UPDATE matches SET score_a = GREATEST(0, score_a - 1) WHERE id = ${id} RETURNING *
      `;
    } else {
      result = await sql`
        UPDATE matches SET score_b = GREATEST(0, score_b - 1) WHERE id = ${id} RETURNING *
      `;
    }

    const goals = await sql`SELECT * FROM goals WHERE match_id = ${id} ORDER BY created_at ASC`;
    return NextResponse.json({ match: { ...result[0], goals } });
  } catch (error) {
    console.error('POST /undo-goal error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
