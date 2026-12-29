'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  CheckCircle2,
  Sparkles,
  FolderTree,
  Search,
  Plus,
  Edit3,
  Eye,
  Trash2,
  X,
  Upload,
  Star,
  MessageCircle,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch, getCsrfToken } from '@/lib/api';
import type { Category, Product } from '@/types';

interface AdminProductsResponse {
  items: Product[];
  stats: {
    total_products: number;
    active_products: number;
    inactive_products: number;
    featured_products: number;
    total_categories: number;
  };
  pagination: {
    total: number;
    page: number;
    total_pages: number;
  };
}

const EMPTY_FORM = {
  name: '',
  name_hindi: '',
  slug: '',
  tagline: '',
  category_id: 1,
  short_description: '',
  full_description: '',
  usage_instructions: '',
  notes_top: '',
  notes_heart: '',
  notes_base: '',
  notes_family: '',
  notes_longevity: '8–12 Hours',
  sizes_text: '50 ml Travel Mist, 100 ml Classic Bottle, 200 ml Family Pack',
  specs_text: 'Type: Fabric Spray & Air Freshener\nBottle Material: Fine-Mist Gold Atomizer\nOrigin: Sangli, Maharashtra, India',
  display_price: '',
  compare_price: '',
  show_price: true,
  is_featured: false,
  status: 'published' as 'published' | 'draft' | 'archived',
  meta_title: '',
  meta_description: '',
  display_order: 0,
};

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState({
    total_products: 0,
    active_products: 0,
    inactive_products: 0,
    featured_products: 0,
    total_categories: 0,
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [toast, setToast] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter === 'featured') {
        params.set('featured', '1');
      } else if (statusFilter !== 'all') {
        params.set('status', statusFilter);
      }
      if (categoryFilter !== 'all') params.set('category_id', categoryFilter);
      if (search.trim()) params.set('search', search.trim());
      params.set('page', String(page));
      params.set('limit', '12');

      const [prodRes, catRes] = await Promise.all([
        apiFetch<AdminProductsResponse>(`/admin/products?${params.toString()}`),
        apiFetch<{ items: Category[] }>('/admin/categories'),
      ]);

      setItems(prodRes.items);
      setStats(prodRes.stats);
      setTotalPages(prodRes.pagination.total_pages);
      setCategories(catRes.items);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreateModal();
    }
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || 1 });
    setModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setForm({
      name: prod.name,
      name_hindi: prod.name_hindi || '',
      slug: prod.slug,
      tagline: prod.tagline || '',
      category_id: prod.category_id,
      short_description: prod.short_description,
      full_description: prod.full_description,
      usage_instructions: prod.usage_instructions || '',
      notes_top: prod.fragrance_notes?.top || '',
      notes_heart: prod.fragrance_notes?.heart || '',
      notes_base: prod.fragrance_notes?.base || '',
      notes_family: prod.fragrance_notes?.family || '',
      notes_longevity: prod.fragrance_notes?.longevity || '8–12 Hours',
      sizes_text: (prod.available_sizes || []).join(', '),
      specs_text: (prod.specifications || []).map((s) => `${s.label}: ${s.value}`).join('\n'),
      display_price: prod.display_price !== null ? String(prod.display_price) : '',
      compare_price: prod.compare_price !== null ? String(prod.compare_price) : '',
      show_price: Boolean(prod.show_price),
      is_featured: Boolean(prod.is_featured),
      status: prod.status,
      meta_title: prod.meta_title || '',
      meta_description: prod.meta_description || '',
      display_order: prod.display_order || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const specs = form.specs_text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, ...rest] = line.split(':');
          return { label: label.trim(), value: rest.join(':').trim() };
        });

      const sizes = form.sizes_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        name: form.name,
        name_hindi: form.name_hindi,
        slug: form.slug || undefined,
        tagline: form.tagline,
        category_id: Number(form.category_id),
        short_description: form.short_description,
        full_description: form.full_description,
        usage_instructions: form.usage_instructions,
        fragrance_notes: {
          top: form.notes_top,
          heart: form.notes_heart,
          base: form.notes_base,
          family: form.notes_family,
          longevity: form.notes_longevity,
        },
        specifications: specs,
        available_sizes: sizes,
        display_price: form.display_price !== '' ? Number(form.display_price) : null,
        compare_price: form.compare_price !== '' ? Number(form.compare_price) : null,
        show_price: form.show_price,
        is_featured: form.is_featured,
        status: form.status,
        meta_title: form.meta_title,
        meta_description: form.meta_description,
        display_order: Number(form.display_order) || 0,
      };

      if (editingProduct) {
        await apiFetch(`/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated successfully!');
      } else {
        const created = await apiFetch<{ id: number; slug: string }>('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product created! You can now upload gallery photos.');
        // Keep modal open for image upload if newly created
        const refreshed = await apiFetch<AdminProductsResponse>(`/admin/products?search=${encodeURIComponent(form.name)}`);
        const found = refreshed.items.find((p) => p.id === created.id);
        if (found) setEditingProduct(found);
      }
      await loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadGallery = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editingProduct) return;
    setUploadingImages(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('images[]', f));
      const csrf = getCsrfToken();
      const res = await fetch(`/api/admin/products/${editingProduct.id}/images`, {
        method: 'POST',
        headers: csrf ? { 'X-CSRF-Token': csrf } : {},
        credentials: 'include',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Image upload failed');
      }
      showToast('Images uploaded!');
      await loadData();
      // Refresh editing product images
      const updated = await apiFetch<AdminProductsResponse>(`/admin/products?search=${encodeURIComponent(editingProduct.name)}`);
      const match = updated.items.find((i) => i.id === editingProduct.id);
      if (match) setEditingProduct(match);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!editingProduct) return;
    try {
      await apiFetch(`/admin/products/${editingProduct.id}/images/${imageId}`, { method: 'DELETE' });
      const updated = await apiFetch<AdminProductsResponse>(`/admin/products?search=${encodeURIComponent(editingProduct.name)}`);
      const match = updated.items.find((i) => i.id === editingProduct.id);
      if (match) setEditingProduct(match);
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to delete image');
    }
  };

  const handleSetPrimaryImage = async (imageId: number) => {
    if (!editingProduct) return;
    try {
      await apiFetch(`/admin/products/${editingProduct.id}/images/${imageId}/primary`, { method: 'PATCH' });
      const updated = await apiFetch<AdminProductsResponse>(`/admin/products?search=${encodeURIComponent(editingProduct.name)}`);
      const match = updated.items.find((i) => i.id === editingProduct.id);
      if (match) setEditingProduct(match);
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to set primary image');
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    if (!confirm(`Delete "${prod.name}" (${prod.name_hindi})? This cannot be undone.`)) return;
    try {
      await apiFetch(`/admin/products/${prod.id}`, { method: 'DELETE' });
      showToast('Product removed.');
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to delete product');
    }
  };

  return (
    <AdminShell title="Manage Your Products">
      {() => (
        <div className="space-y-5">
          {toast && (
            <div className="fixed bottom-5 right-5 z-50 px-5 py-3 rounded-full bg-[#250303] text-[#F2CF77] border border-[#D9A52E] shadow-xl text-sm font-semibold">
              {toast}
            </div>
          )}

          {/* Banner (Matching Image 3) */}
          <div className="relative rounded-2xl overflow-hidden bg-[#250303] text-[#FFF8E9] border border-[#D9A52E]/55 p-6 sm:p-7 shadow-lg">
            <img
              src="/images/hero-home-banner.jpg"
              alt="Manage Products Banner"
              className="absolute inset-0 w-full h-full object-cover object-right opacity-80"
            />
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, rgba(37,3,3,0.96) 0%, rgba(59,5,5,0.82) 48%, rgba(37,3,3,0.18) 100%)',
              }}
            />
            <div className="relative z-10 max-w-lg">
              <h1 className="font-display italic text-2xl sm:text-3xl font-bold text-[#F2CF77]">
                Manage Your Products
              </h1>
              <p className="text-xs sm:text-sm text-[#FFF0D2]/90 mt-1">
                Grow Your Brand Showcase with Divine Fragrances
              </p>
            </div>
          </div>

          {/* 4 KPI Cards (NO Out-of-Stock / Inventory) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Package, label: 'Total Products', val: stats.total_products },
              { icon: CheckCircle2, label: 'Published Active', val: stats.active_products },
              { icon: Sparkles, label: 'Featured Showcase', val: stats.featured_products },
              { icon: FolderTree, label: 'Total Categories', val: stats.total_categories },
            ].map((kpi, idx) => (
              <div key={idx} className="card-luxury-cream rounded-2xl p-4 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#3B0505] text-[#F2CF77] flex items-center justify-center shrink-0 border border-[#D9A52E]">
                  <kpi.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#6F4314]">{kpi.label}</div>
                  <div className="font-display text-2xl font-extrabold text-[#3B0505]">{kpi.val}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF7] border border-[#D9A52E]/45 rounded-2xl p-3.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'All Products' },
                { key: 'published', label: 'Published' },
                { key: 'draft', label: 'Drafts' },
                { key: 'featured', label: 'Featured' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.key);
                    setPage(1);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    statusFilter === tab.key
                      ? 'bg-[#3B0505] text-[#F2CF77]'
                      : 'bg-[#FFF0D2] text-[#3B0505] hover:bg-[#F2CF77]/45'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FFF0D2] border border-[#D9A52E]/50 text-[#3B0505]"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-[#7A5117] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-full text-xs bg-[#FFF0D2]/70 border border-[#D9A52E]/50 focus:outline-none focus:border-[#3B0505]"
                />
              </div>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {/* 6-Col / Responsive Product Grid (Matching Image 3) */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-[#FFF0D2] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {items.map((prod) => (
                <div
                  key={prod.id}
                  className="card-luxury-cream rounded-2xl overflow-hidden flex flex-col justify-between relative"
                >
                  <div className="relative aspect-square bg-[#FFF0D2]">
                    <img
                      src={prod.primary_image || '/images/products/sai-duwad.jpg'}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                        prod.status === 'published'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-600 text-white'
                      }`}
                    >
                      {prod.status === 'published' ? 'Active' : prod.status}
                    </span>
                    {prod.is_featured && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#250303]/85 text-[#F2CF77] flex items-center justify-center" title="Featured">
                        <Star className="w-3.5 h-3.5 fill-[#F2CF77]" />
                      </span>
                    )}
                  </div>

                  <div className="p-3 text-center space-y-1.5 flex-1 flex flex-col">
                    <h3 className="font-hindi font-bold text-base text-[#3B0505] leading-tight">
                      {prod.name_hindi || prod.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-[#6F4314] truncate">
                      {prod.name} • {prod.category_name}
                    </p>

                    <div className="flex items-center justify-center gap-2 text-xs pt-0.5">
                      {prod.show_price && prod.display_price !== null ? (
                        <span className="font-bold text-[#3B0505]">₹{Number(prod.display_price).toFixed(0)}</span>
                      ) : (
                        <span className="text-[10px] text-[#7A5117]">Price Hidden</span>
                      )}
                      <span className="text-[#D9A52E]">•</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700">
                        <MessageCircle className="w-3 h-3" />
                        {prod.whatsapp_clicks}
                      </span>
                    </div>

                    <div className="mt-auto pt-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(prod)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold bg-[#3B0505] text-[#F2CF77] hover:bg-[#570909] cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <Link
                        href={`/products/${prod.slug}`}
                        target="_blank"
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold bg-[#F2CF77]/50 text-[#3B0505] hover:bg-[#F2CF77]"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod)}
                        aria-label="Delete product"
                        className="p-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-600 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                    page === i + 1 ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-[#FFFDF7] border border-[#D9A52E]/50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}

          {/* ADD / EDIT PRODUCT MODAL */}
          {modalOpen && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-[#FFF8E9] text-[#250303] w-full max-w-4xl max-h-[90vh] rounded-3xl border-2 border-[#D9A52E] shadow-2xl flex flex-col overflow-hidden">
                <div className="px-6 py-4 bg-[#250303] text-[#F2CF77] flex items-center justify-between border-b border-[#D9A52E]/40">
                  <h2 className="font-display text-xl font-bold">
                    {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Fragrance Product'}
                  </h2>
                  <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full hover:bg-[#3B0505] cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">English Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g., Sai Duwad"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Hindi Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name_hindi}
                        onChange={(e) => setForm({ ...form, name_hindi: e.target.value })}
                        placeholder="e.g., साई दुवाद"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-hindi"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Category *</label>
                      <select
                        value={form.category_id}
                        onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.name_hindi})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">URL Slug</label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        placeholder="auto-generated-if-blank"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Tagline</label>
                      <input
                        type="text"
                        value={form.tagline}
                        onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                        placeholder="Spiritual • Serenity & Temple Grace"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Short Description *</label>
                    <input
                      type="text"
                      required
                      value={form.short_description}
                      onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Full Description</label>
                    <textarea
                      rows={3}
                      value={form.full_description}
                      onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                  </div>

                  {/* Fragrance Notes */}
                  <div className="p-4 rounded-2xl bg-[#FFF0D2]/70 border border-[#D9A52E]/40 space-y-3">
                    <span className="text-xs font-bold uppercase text-[#570909] block">Fragrance Notes &amp; Usage</span>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={form.notes_top}
                        onChange={(e) => setForm({ ...form, notes_top: e.target.value })}
                        placeholder="Top Notes"
                        className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                      />
                      <input
                        type="text"
                        value={form.notes_heart}
                        onChange={(e) => setForm({ ...form, notes_heart: e.target.value })}
                        placeholder="Heart Notes"
                        className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                      />
                      <input
                        type="text"
                        value={form.notes_base}
                        onChange={(e) => setForm({ ...form, notes_base: e.target.value })}
                        placeholder="Base Notes"
                        className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                      />
                      <input
                        type="text"
                        value={form.notes_longevity}
                        onChange={(e) => setForm({ ...form, notes_longevity: e.target.value })}
                        placeholder="Longevity (e.g. 8-12h)"
                        className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={form.usage_instructions}
                      onChange={(e) => setForm({ ...form, usage_instructions: e.target.value })}
                      placeholder="Usage instructions..."
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                    />
                  </div>

                  {/* Sizes, Specs, Optional Pricing & Publishing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Available Sizes (comma separated)</label>
                      <input
                        type="text"
                        value={form.sizes_text}
                        onChange={(e) => setForm({ ...form, sizes_text: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Specifications (Label: Value per line)</label>
                      <textarea
                        rows={2}
                        value={form.specs_text}
                        onChange={(e) => setForm({ ...form, specs_text: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center p-4 rounded-2xl bg-[#FFF0D2]/70 border border-[#D9A52E]/40">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#570909] mb-1">Optional Price (₹)</label>
                      <input
                        type="number"
                        step="1"
                        value={form.display_price}
                        onChange={(e) => setForm({ ...form, display_price: e.target.value })}
                        placeholder="249"
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#D9A52E]/50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#570909] mb-1">Status</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value as 'published' | 'draft' | 'archived' })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#D9A52E]/50 text-sm"
                      >
                        <option value="published">Published (Live)</option>
                        <option value="draft">Draft (Hidden)</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold text-[#3B0505] cursor-pointer pt-4">
                      <input
                        type="checkbox"
                        checked={form.show_price}
                        onChange={(e) => setForm({ ...form, show_price: e.target.checked })}
                        className="accent-[#3B0505]"
                      />
                      <span>Show Price Publicly</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-[#3B0505] cursor-pointer pt-4">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                        className="accent-[#3B0505]"
                      />
                      <span>Featured on Home</span>
                    </label>
                  </div>

                  {/* SEO Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">SEO Meta Title</label>
                      <input
                        type="text"
                        value={form.meta_title}
                        onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#570909] mb-1">SEO Meta Description</label>
                      <input
                        type="text"
                        value={form.meta_description}
                        onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                      />
                    </div>
                  </div>

                  {/* Multi-Image Gallery Manager (Available after product record exists) */}
                  {editingProduct && (
                    <div className="p-4 rounded-2xl bg-white border border-[#D9A52E]/55 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-[#3B0505]">Product Gallery Images</span>
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingImages ? 'Uploading...' : 'Upload Multiple Images'}</span>
                          <input
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleUploadGallery(e.target.files)}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {(editingProduct.images || []).map((img) => (
                          <div key={img.id} className="relative w-24 h-24 rounded-xl overflow-hidden border border-[#D9A52E]">
                            <img src={img.image_url} alt={editingProduct.name} className="w-full h-full object-cover" />
                            <div className="absolute inset-x-0 bottom-0 bg-black/70 px-1 py-1 flex items-center justify-between text-[10px]">
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(img.id)}
                                className={`font-bold cursor-pointer ${img.is_primary ? 'text-[#F2CF77]' : 'text-white/80'}`}
                              >
                                {img.is_primary ? 'Primary' : 'Set Main'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteImage(img.id)}
                                className="text-rose-300 hover:text-rose-100 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#D9A52E]/30">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-5 py-2 rounded-full text-xs font-bold border border-[#3B0505]/30 cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer disabled:opacity-60"
                    >
                      {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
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

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading Products Manager...</div>}>
      <AdminProductsContent />
    </Suspense>
  );
}
