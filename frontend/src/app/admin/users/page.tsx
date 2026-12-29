'use client';

import React, { useEffect, useState } from 'react';
import { Users, Plus, Edit3, Trash2, Shield, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch } from '@/lib/api';

interface AdminRole {
  id: number;
  name: string;
  slug: string;
  description: string;
}

interface AdminStaff {
  id: number;
  role_id: number;
  role_name: string;
  role_slug: string;
  username: string;
  email: string;
  full_name: string;
  phone?: string | null;
  status: 'active' | 'inactive' | 'suspended';
  last_login_at?: string | null;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminStaff[]>([]);
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminStaff | null>(null);
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    phone: '',
    role_id: 2,
    status: 'active' as 'active' | 'inactive' | 'suspended',
    password: '',
  });

  const loadUsers = () => {
    apiFetch<{ users: AdminStaff[]; roles: AdminRole[] }>('/admin/users')
      .then((res) => {
        setUsers(res.users);
        setRoles(res.roles);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      full_name: '',
      username: '',
      email: '',
      phone: '',
      role_id: roles[1]?.id || 2,
      status: 'active',
      password: '',
    });
    setModalOpen(true);
  };

  const openEdit = (u: AdminStaff) => {
    setEditing(u);
    setForm({
      full_name: u.full_name,
      username: u.username,
      email: u.email,
      phone: u.phone || '',
      role_id: u.role_id,
      status: u.status,
      password: '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiFetch(`/admin/users/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch('/admin/users', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      loadUsers();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to save admin user');
    }
  };

  const handleDelete = async (u: AdminStaff) => {
    if (!confirm(`Delete admin user "${u.username}"?`)) return;
    try {
      await apiFetch(`/admin/users/${u.id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to delete admin user');
    }
  };

  return (
    <AdminShell title="Admin User & Role Management">
      {(currentAdmin) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#3B0505] flex items-center gap-2">
                <Users className="w-6 h-6 text-[#D9A52E]" />
                <span>Admin Users &amp; Permissions</span>
              </h1>
              <p className="text-xs text-[#6F4314]">
                Manage Super Admin, Admin, and Content Manager staff access.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Admin User</span>
            </button>
          </div>

          {/* Roles Reference Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roles.map((r) => (
              <div key={r.id} className="card-luxury-cream rounded-2xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-[#3B0505]">
                  <Shield className="w-4 h-4 text-[#D9A52E]" />
                  <span>{r.name}</span>
                </div>
                <p className="text-xs text-[#6F4314]">{r.description}</p>
              </div>
            ))}
          </div>

          {/* Users Table */}
          <div className="rounded-2xl overflow-hidden border border-[#D9A52E]/50 bg-[#FFFDF7] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#3B0505] text-[#F2CF77]">
                  <tr>
                    <th className="px-4 py-3">Staff Member</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Login</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9A52E]/25">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FFF0D2]/40">
                      <td className="px-4 py-3 font-bold text-[#3B0505]">{u.full_name}</td>
                      <td className="px-4 py-3 font-mono">{u.username}</td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0D2] border border-[#D9A52E]/50 text-[#3B0505] font-semibold">
                          {u.role_name}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold capitalize ${
                            u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#6F4314]">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleString('en-IN') : 'Never'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button type="button" onClick={() => openEdit(u)} className="p-1.5 rounded-lg bg-[#F2CF77]/55 text-[#3B0505] cursor-pointer">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {u.id !== currentAdmin.id && (
                            <button type="button" onClick={() => handleDelete(u)} className="p-1.5 rounded-lg bg-rose-100 text-rose-700 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {modalOpen && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <div className="bg-[#FFF8E9] w-full max-w-md rounded-3xl border-2 border-[#D9A52E] overflow-hidden shadow-2xl">
                <div className="px-6 py-4 bg-[#250303] text-[#F2CF77] flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">
                    {editing ? `Edit Admin: ${editing.username}` : 'Add Admin Staff'}
                  </h3>
                  <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSave} className="p-6 space-y-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Username"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={form.role_id}
                      onChange={(e) => setForm({ ...form, role_id: Number(e.target.value) })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' | 'suspended' })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                  <input
                    type="password"
                    required={!editing}
                    minLength={8}
                    placeholder={editing ? 'New Password (leave blank to keep)' : 'Password (min 8 chars)'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-full text-xs font-bold border border-[#3B0505]/30 cursor-pointer">
                      Cancel
                    </button>
                    <button type="submit" className="px-6 py-2 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer">
                      Save Staff Account
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
