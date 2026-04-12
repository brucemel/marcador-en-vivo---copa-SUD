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

    const result = await sql`
      UPDATE matches
      SET status = 'live', started_at = NOW(), timer_running = TRUE, timer_started_at = NOW(), timer_seconds = 0, half = 1
      WHERE id = ${id} AND status = 'scheduled'
      RETURNING *
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: 'Match not found or already started' }, { status: 400 });
    }

    return NextResponse.json({ match: result[0] });
  } catch (error) {
    console.error('POST /start error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
