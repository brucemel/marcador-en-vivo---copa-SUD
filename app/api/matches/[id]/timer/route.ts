import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthFromRequest, requireStaff } from '@/lib/auth';

// PATCH: pause/resume/halftime/second-half
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthFromRequest(req);
    if (!requireStaff(auth)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const { action } = await req.json(); // 'pause' | 'resume' | 'halftime' | 'second_half'

    const current = await sql`SELECT * FROM matches WHERE id = ${id}`;
    if (current.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const match = current[0];

    let result;

    if (action === 'pause') {
      // Save elapsed time
      let elapsed = 0;
      if (match.timer_running && match.timer_started_at) {
        elapsed = Math.floor((Date.now() - new Date(match.timer_started_at).getTime()) / 1000);
      }
      result = await sql`
        UPDATE matches
        SET timer_running = FALSE, timer_started_at = NULL, timer_seconds = ${match.timer_seconds + elapsed}
        WHERE id = ${id}
        RETURNING *
      `;
    } else if (action === 'resume') {
      result = await sql`
        UPDATE matches
        SET timer_running = TRUE, timer_started_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;
    } else if (action === 'halftime') {
      let elapsed = 0;
      if (match.timer_running && match.timer_started_at) {
        elapsed = Math.floor((Date.now() - new Date(match.timer_started_at).getTime()) / 1000);
      }
      const savedSeconds = match.timer_seconds + elapsed;
      result = await sql`
        UPDATE matches
        SET status = 'halftime', timer_running = FALSE, timer_started_at = NULL, timer_seconds = ${savedSeconds}, half = 1
        WHERE id = ${id}
        RETURNING *
      `;
    } else if (action === 'second_half') {
      result = await sql`
        UPDATE matches
        SET status = 'live', timer_running = TRUE, timer_started_at = NOW(), timer_seconds = 2700, half = 2, half_offset_seconds = 2700
        WHERE id = ${id}
        RETURNING *
      `;
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json({ match: result[0] });
  } catch (error) {
    console.error('PATCH /timer error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
