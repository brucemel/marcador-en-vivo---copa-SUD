import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthFromRequest, requireStaff } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const matches = await sql`SELECT * FROM matches WHERE id = ${id}`;
    if (matches.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const match = matches[0];

    const goals = await sql`SELECT * FROM goals WHERE match_id = ${id} ORDER BY created_at ASC`;
    const sets = await sql`SELECT * FROM sets WHERE match_id = ${id} ORDER BY set_number ASC`;

    return NextResponse.json({ match: { ...match, goals, sets } });
  } catch (error) {
    console.error('GET /api/matches/[id] error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthFromRequest(req);
    if (!requireStaff(auth)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    await sql`DELETE FROM matches WHERE id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/matches/[id] error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
