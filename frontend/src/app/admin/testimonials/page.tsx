'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  MessageSquareHeart,
  Star,
  Plus,
  Check,
  XCircle,
  Edit3,
  Trash2,
  X,
  Upload,
  Sparkles,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch, getCsrfToken } from '@/lib/api';
import type { Product, Testimonial } from '@/types';

interface AdminTestimonialsRes {
  items: Testimonial[];
  stats: {
    total: number;
    approved: number;
    pending: number;
    featured: number;
  };
}

const EMPTY_TEST = {
  customer_name: '',
  customer_city: '',
  customer_photo_url: '/images/testimonials/rahul-sharma.jpg',
  rating: 5,
  review_text: '',
  product_id: '',
  status: 'approved' as 'approved' | 'pending' | 'rejected',
  is_featured: true,
  display_order: 0,
};

export default function AdminTestimonialsPage() {
  const [data, setData] = useState<AdminTestimonialsRes | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState(EMPTY_TEST);

  const loadData = useCallback(() => {
    const qs = filter !== 'all' ? `?status=${filter}` : '';
    apiFetch<AdminTestimonialsRes>(`/admin/testimonials${qs}`)
      .then(setData)
      .catch(() => {});
  }, [filter]);

  useEffect(() => {
    loadData();
    apiFetch<{ items: Product[] }>('/admin/products?limit=48')
      .then((res) => setProducts(res.items))
      .catch(() => {});
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_TEST);
    setModalOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({
      customer_name: t.customer_name,
      customer_city: t.customer_city,
      customer_photo_url: t.customer_photo_url || '/images/testimonials/rahul-sharma.jpg',
      rating: t.rating,
      review_text: t.review_text,
      product_id: t.product_id ? String(t.product_id) : '',
      status: t.status,
      is_featured: Boolean(t.is_featured),
      display_order: t.display_order || 0,
    });
    setModalOpen(true);
  };

  const quickUpdateStatus = async (t: Testimonial, status: 'approved' | 'rejected') => {
    await apiFetch(`/admin/testimonials/${t.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        customer_name: t.customer_name,
        customer_city: t.customer_city,
        customer_photo_url: t.customer_photo_url,
        rating: t.rating,
        review_text: t.review_text,
        product_id: t.product_id,
        status,
        is_featured: Boolean(t.is_featured),
        display_order: t.display_order,
      }),
    });
    loadData();
  };

  const toggleFeatured = async (t: Testimonial) => {
    await apiFetch(`/admin/testimonials/${t.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        customer_name: t.customer_name,
        customer_city: t.customer_city,
        customer_photo_url: t.customer_photo_url,
        rating: t.rating,
        review_text: t.review_text,
        product_id: t.product_id,
        status: t.status,
        is_featured: !Boolean(t.is_featured),
        display_order: t.display_order,
      }),
    });
    loadData();
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'testimonials');
    const csrf = getCsrfToken();
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: csrf ? { 'X-CSRF-Token': csrf } : {},
      credentials: 'include',
      body: fd,
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setForm((prev) => ({ ...prev, customer_photo_url: json.data.url }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      product_id: form.product_id ? Number(form.product_id) : null,
    };
    if (editing) {
      await apiFetch(`/admin/testimonials/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiFetch('/admin/testimonials', { method: 'POST', body: JSON.stringify(payload) });
    }
    setModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this testimonial?')) return;
    await apiFetch(`/admin/testimonials/${id}`, { method: 'DELETE' });
    loadData();
  };

  return (
    <AdminShell title="Testimonial Management">
      {() => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#3B0505] flex items-center gap-2">
                <MessageSquareHeart className="w-6 h-6 text-[#D9A52E]" />
                <span>Customer Testimonials</span>
              </h1>
              <p className="text-xs text-[#6F4314]">
                Approve customer reviews, feature stories on the homepage carousel, or add new testimonials.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Testimonial</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: `All (${data?.stats?.total ?? 0})` },
              { key: 'approved', label: `Approved (${data?.stats?.approved ?? 0})` },
              { key: 'pending', label: `Pending Approval (${data?.stats?.pending ?? 0})` },
              { key: 'featured', label: `Featured (${data?.stats?.featured ?? 0})` },
              { key: 'rejected', label: 'Rejected' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  filter === t.key ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-[#FFFDF7] border border-[#D9A52E]/50 text-[#3B0505]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(data?.items || []).map((t) => (
              <div key={t.id} className="card-luxury-cream rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={t.customer_photo_url || '/images/testimonials/rahul-sharma.jpg'}
                        alt={t.customer_name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#D9A52E]"
                      />
                      <div>
                        <div className="font-bold text-sm text-[#3B0505]">{t.customer_name}</div>
                        <div className="text-xs text-[#7A5117]">{t.customer_city}</div>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        t.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-[#D9A52E]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < t.rating ? 'fill-[#D9A52E]' : 'opacity-25'}`} />
                      ))}
                    </div>
                    {t.product_name && (
                      <span className="text-[11px] font-semibold text-[#570909] bg-[#FFF0D2] px-2.5 py-0.5 rounded-full">
                        {t.product_name}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#3B0505]/90 italic leading-relaxed">
                    &ldquo;{t.review_text}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D9A52E]/30 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {t.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => quickUpdateStatus(t, 'approved')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Approve</span>
                      </button>
                    )}
                    {t.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => quickUpdateStatus(t, 'rejected')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200 text-stone-800 text-[11px] font-bold cursor-pointer"
                      >
                        <XCircle className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFeatured(t)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        t.is_featured ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-[#FFF0D2] text-[#3B0505]'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{t.is_featured ? 'Featured' : 'Feature'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-[#F2CF77]/50 text-[#3B0505] cursor-pointer">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg bg-rose-100 text-rose-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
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
                    {editing ? 'Edit Testimonial' : 'Add Testimonial'}
                  </h3>
                  <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSave} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Customer Name"
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={form.customer_city}
                      onChange={(e) => setForm({ ...form, customer_city: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={form.rating}
                      onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>{r} Stars</option>
                      ))}
                    </select>
                    <select
                      value={form.product_id}
                      onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    >
                      <option value="">General Brand</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Customer Review Text"
                    value={form.review_text}
                    onChange={(e) => setForm({ ...form, review_text: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={form.customer_photo_url}
                      onChange={(e) => setForm({ ...form, customer_photo_url: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF0D2] border border-[#D9A52E] text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Photo</span>
                      <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files?.[0])} className="hidden" />
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as 'approved' | 'pending' | 'rejected' })}
                      className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs font-bold"
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                      />
                      <span>Feature on Homepage</span>
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-full text-xs font-bold border border-[#3B0505]/30 cursor-pointer">
                      Cancel
                    </button>
                    <button type="submit" className="px-6 py-2 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer">
                      Save Testimonial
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
