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

    // Capture current timer value before stopping
    const current = await sql`SELECT * FROM matches WHERE id = ${id}`;
    if (current.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const match = current[0];
    let finalSeconds = match.timer_seconds;
    if (match.timer_running && match.timer_started_at) {
      const elapsed = Math.floor((Date.now() - new Date(match.timer_started_at).getTime()) / 1000);
      finalSeconds = match.timer_seconds + elapsed;
    }

    const result = await sql`
      UPDATE matches
      SET status = 'finished', timer_running = FALSE, timer_started_at = NULL, timer_seconds = ${finalSeconds}
      WHERE id = ${id}
      RETURNING *
    `;

    return NextResponse.json({ match: result[0] });
  } catch (error) {
    console.error('POST /finish error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
