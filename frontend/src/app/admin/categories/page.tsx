'use client';

import React, { useEffect, useState } from 'react';
import { FolderTree, Plus, Edit3, Trash2, X, Upload } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch, getCsrfToken } from '@/lib/api';
import type { Category } from '@/types';

const EMPTY_CAT = {
  name: '',
  name_hindi: '',
  slug: '',
  description: '',
  image_url: '',
  icon_name: 'Sparkles',
  display_order: 0,
  status: 'active' as 'active' | 'inactive',
};

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY_CAT);
  const [saving, setSaving] = useState(false);

  const loadCategories = () => {
    apiFetch<{ items: Category[] }>('/admin/categories')
      .then((res) => setItems(res.items))
      .catch(() => {});
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_CAT, display_order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      name_hindi: cat.name_hindi || '',
      slug: cat.slug,
      description: cat.description || '',
      image_url: cat.image_url || '',
      icon_name: cat.icon_name || 'Sparkles',
      display_order: cat.display_order || 0,
      status: cat.status,
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'categories');
    const csrf = getCsrfToken();
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: csrf ? { 'X-CSRF-Token': csrf } : {},
      credentials: 'include',
      body: fd,
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setForm((prev) => ({ ...prev, image_url: json.data.url }));
    } else {
      alert(json.message || 'Upload failed');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/admin/categories/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch('/admin/categories', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      loadCategories();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiFetch(`/admin/categories/${cat.id}`, { method: 'DELETE' });
      loadCategories();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to delete category');
    }
  };

  return (
    <AdminShell title="Category Management">
      {() => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#3B0505] flex items-center gap-2">
                <FolderTree className="w-6 h-6 text-[#D9A52E]" />
                <span>Fragrance Categories</span>
              </h1>
              <p className="text-xs text-[#6F4314]">Organize showcase categories, display order, and category images.</p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((cat) => (
              <div key={cat.id} className="card-luxury-cream rounded-2xl overflow-hidden flex flex-col">
                <div className="h-40 bg-[#FFF0D2] relative">
                  <img
                    src={cat.image_url || '/images/products/sai-duwad.jpg'}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      cat.status === 'active' ? 'bg-emerald-600 text-white' : 'bg-stone-600 text-white'
                    }`}
                  >
                    {cat.status}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#250303]/85 text-[#F2CF77]">
                    Order #{cat.display_order}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#3B0505]">{cat.name}</h3>
                      <p className="font-hindi text-xs font-semibold text-[#7A5117]">{cat.name_hindi}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF0D2] text-[#3B0505] border border-[#D9A52E]/50">
                      {cat.product_count ?? 0} Products
                    </span>
                  </div>
                  <p className="text-xs text-[#3B0505]/80 line-clamp-2 flex-1">{cat.description}</p>
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold btn-maroon-luxury cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="p-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {modalOpen && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <div className="bg-[#FFF8E9] w-full max-w-lg rounded-3xl border-2 border-[#D9A52E] overflow-hidden shadow-2xl">
                <div className="px-6 py-4 bg-[#250303] text-[#F2CF77] flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">
                    {editing ? `Edit Category: ${editing.name}` : 'Add New Category'}
                  </h3>
                  <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSave} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#570909] mb-1">Category Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#570909] mb-1">Hindi Name</label>
                      <input
                        type="text"
                        value={form.name_hindi}
                        onChange={(e) => setForm({ ...form, name_hindi: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-hindi"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#570909] mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#570909] mb-1">Display Order</label>
                      <input
                        type="number"
                        value={form.display_order}
                        onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#570909] mb-1">Status</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#570909] mb-1">Category Image</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={form.image_url}
                        onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                        placeholder="/images/products/sai-duwad.jpg"
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF0D2] border border-[#D9A52E] text-xs font-bold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input type="file" accept="image/*" onChange={(e) => handleUploadImage(e.target.files?.[0])} className="hidden" />
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-full text-xs font-bold border border-[#3B0505]/30 cursor-pointer">
                      Cancel
                    </button>
                    <button type="submit" disabled={saving} className="px-6 py-2 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer">
                      {saving ? 'Saving...' : 'Save Category'}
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
