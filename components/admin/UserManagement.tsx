'use client';

import { useState, useEffect, FormEvent } from 'react';
import type { User } from '@/lib/types';

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'viewer'>('admin');

  async function fetchUsers() {
    const res = await fetch('/api/users');
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al crear usuario');
        return;
      }
      setSuccess(`Usuario "${username}" creado con rol "${role}"`);
      setUsername('');
      setPassword('');
      fetchUsers();
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`¿Eliminar usuario "${name}"?`)) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      {/* Create user form */}
      <div className="bg-[#13131a] border border-white/10 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Crear Nuevo Usuario</h3>

        <form onSubmit={handleCreate} className="space-y-3">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 text-red-400 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2 text-green-400 text-sm">
              {success}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">
                Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 transition-all"
                placeholder="usuario123"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={4}
                className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 transition-all"
                placeholder="••••"
              />
            </div>
          </div>

          {/* Role selector */}
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1.5">
              Rol
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  role === 'admin'
                    ? 'bg-yellow-500/15 border-yellow-500/40 text-yellow-400'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                }`}
              >
                ⚙️ Admin
              </button>
              <button
                type="button"
                onClick={() => setRole('viewer')}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  role === 'viewer'
                    ? 'bg-blue-500/15 border-blue-500/40 text-blue-400'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                }`}
              >
                👁 Espectador
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-1.5">
              {role === 'admin'
                ? 'Puede crear, controlar y finalizar partidos.'
                : 'Solo puede ver el marcador público.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm"
          >
            {loading ? 'Creando...' : '+ Crear Usuario'}
          </button>
        </form>
      </div>

      {/* User list */}
      <div className="bg-[#13131a] border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white">Usuarios ({users.length})</h3>
        </div>
        <div className="divide-y divide-white/5">
          {users.map((user) => (
            <div key={user.id} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-white font-medium">{user.username}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                    user.role === 'admin'
                      ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  }`}
                >
                  {user.role === 'admin' ? '⚙️ Admin' : '👁 Espectador'}
                </span>
              </div>
              <button
                onClick={() => handleDelete(user.id, user.username)}
                className="text-red-400 hover:text-red-300 text-xs hover:bg-red-500/10 px-3 py-1 rounded-lg transition-all"
              >
                Eliminar
              </button>
            </div>
          ))}
          {users.length === 0 && (
            <div className="px-5 py-4 text-sm text-gray-500">No hay usuarios</div>
          )}
        </div>
      </div>
    </div>
  );
}
