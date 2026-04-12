import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST() {
  try {
    // Create tables
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'viewer' NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS matches (
        id SERIAL PRIMARY KEY,
        sport VARCHAR(20) NOT NULL,
        team_a VARCHAR(100) NOT NULL,
        team_b VARCHAR(100) NOT NULL,
        color_a VARCHAR(20) DEFAULT '#ef4444' NOT NULL,
        color_b VARCHAR(20) DEFAULT '#3b82f6' NOT NULL,
        status VARCHAR(20) DEFAULT 'scheduled' NOT NULL,
        scheduled_at TIMESTAMPTZ,
        started_at TIMESTAMPTZ,
        score_a INTEGER DEFAULT 0 NOT NULL,
        score_b INTEGER DEFAULT 0 NOT NULL,
        timer_seconds INTEGER DEFAULT 0 NOT NULL,
        timer_running BOOLEAN DEFAULT FALSE NOT NULL,
        timer_started_at TIMESTAMPTZ,
        half INTEGER DEFAULT 1 NOT NULL,
        half_offset_seconds INTEGER DEFAULT 0 NOT NULL,
        sets_a INTEGER DEFAULT 0 NOT NULL,
        sets_b INTEGER DEFAULT 0 NOT NULL,
        current_set_a INTEGER DEFAULT 0 NOT NULL,
        current_set_b INTEGER DEFAULT 0 NOT NULL,
        points_to_win INTEGER DEFAULT 25 NOT NULL,
        sets_to_win INTEGER DEFAULT 3 NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS goals (
        id SERIAL PRIMARY KEY,
        match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
        team VARCHAR(5) NOT NULL,
        minute INTEGER NOT NULL DEFAULT 0,
        player_name VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS sets (
        id SERIAL PRIMARY KEY,
        match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
        set_number INTEGER NOT NULL,
        score_a INTEGER NOT NULL DEFAULT 0,
        score_b INTEGER NOT NULL DEFAULT 0,
        winner VARCHAR(5) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // Seed admin user if not exists
    const existing = await sql`SELECT id FROM users WHERE username = 'admin'`;
    if (existing.length === 0) {
      const hash = await bcrypt.hash('admin123', 10);
      await sql`
        INSERT INTO users (username, password_hash, role)
        VALUES ('admin', ${hash}, 'admin')
      `;
    }

    return NextResponse.json({ ok: true, message: 'Database initialized' });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
