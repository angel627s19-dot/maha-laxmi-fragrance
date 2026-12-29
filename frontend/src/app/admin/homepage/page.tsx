'use client';

import React, { useEffect, useState } from 'react';
import { LayoutTemplate, Save, Upload, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch, getCsrfToken } from '@/lib/api';
import type { Banner, HomepageSection } from '@/types';

export default function AdminHomepagePage() {
  const { refreshBootstrap } = useBrand();
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [savedToast, setSavedToast] = useState('');

  const loadCms = () => {
    apiFetch<{ sections: HomepageSection[]; banners: Banner[] }>('/admin/homepage')
      .then((res) => {
        setSections(res.sections);
        setBanners(res.banners);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadCms();
  }, []);

  const flash = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 3000);
  };

  const uploadAsset = async (file: File | undefined, folder: string, onUrl: (url: string) => void) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    const csrf = getCsrfToken();
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: csrf ? { 'X-CSRF-Token': csrf } : {},
      credentials: 'include',
      body: fd,
    });
    const json = await res.json();
    if (res.ok && json.success) {
      onUrl(json.data.url);
    }
  };

  const saveSection = async (sec: HomepageSection) => {
    await apiFetch(`/admin/homepage/sections/${sec.section_key}`, {
      method: 'PUT',
      body: JSON.stringify(sec),
    });
    flash(`Updated "${sec.section_key}" homepage section!`);
    await refreshBootstrap();
    loadCms();
  };

  const saveBanner = async (banner: Banner) => {
    await apiFetch(`/admin/banners/${banner.id}`, {
      method: 'PUT',
      body: JSON.stringify(banner),
    });
    flash(`Updated "${banner.page_key}" banner!`);
    await refreshBootstrap();
    loadCms();
  };

  const createPromoBanner = async () => {
    await apiFetch('/admin/banners', {
      method: 'POST',
      body: JSON.stringify({
        page_key: 'promo',
        title: 'New Divine Fragrance Highlight',
        subtitle: 'Enquire Directly on WhatsApp',
        image_url: '/images/banner-dhoop-plumeria.jpg',
        cta_text: 'Enquire on WhatsApp',
        cta_link: 'whatsapp',
        is_active: true,
        display_order: banners.length + 1,
      }),
    });
    flash('Added new banner!');
    loadCms();
  };

  const deleteBanner = async (id: number) => {
    if (!confirm('Delete this banner?')) return;
    await apiFetch(`/admin/banners/${id}`, { method: 'DELETE' });
    loadCms();
  };

  return (
    <AdminShell title="Homepage & Banners Management">
      {() => (
        <div className="space-y-8">
          {savedToast && (
            <div className="fixed bottom-5 right-5 z-50 px-5 py-3 rounded-full bg-[#250303] text-[#F2CF77] border border-[#D9A52E] shadow-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{savedToast}</span>
            </div>
          )}

          {/* Homepage Sections */}
          <div className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#3B0505] flex items-center gap-2">
                <LayoutTemplate className="w-6 h-6 text-[#D9A52E]" />
                <span>Homepage Sections CMS</span>
              </h1>
              <p className="text-xs text-[#6F4314]">
                Edit hero headings, descriptions, background imagery, About section, and Why Us callouts.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {sections.map((sec, idx) => (
                <div key={sec.section_key} className="card-luxury-cream rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-[#3B0505] text-[#F2CF77]">
                      {sec.section_key}
                    </span>
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(Number(sec.is_active))}
                        onChange={(e) => {
                          const next = [...sections];
                          next[idx] = { ...sec, is_active: e.target.checked ? 1 : 0 };
                          setSections(next);
                        }}
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#570909] mb-1">Heading</label>
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => {
                          const next = [...sections];
                          next[idx] = { ...sec, title: e.target.value };
                          setSections(next);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#570909] mb-1">Subtitle / Hindi</label>
                      <input
                        type="text"
                        value={sec.subtitle || ''}
                        onChange={(e) => {
                          const next = [...sections];
                          next[idx] = { ...sec, subtitle: e.target.value };
                          setSections(next);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#570909] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={sec.description || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx] = { ...sec, description: e.target.value };
                        setSections(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sec.image_url || ''}
                      placeholder="Optional section image path"
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx] = { ...sec, image_url: e.target.value };
                        setSections(next);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFF0D2] border border-[#D9A52E] text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          uploadAsset(e.target.files?.[0], 'banners', (url) => {
                            const next = [...sections];
                            next[idx] = { ...sec, image_url: url };
                            setSections(next);
                          })
                        }
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => saveSection(sec)}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 text-[#F2CF77]" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Page & Promotional Banners */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#3B0505]">Page Hero &amp; Promotional Banners</h2>
              <button
                type="button"
                onClick={createPromoBanner}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Promotional Banner</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {banners.map((b, idx) => (
                <div key={b.id} className="card-luxury-cream rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-[#570909]">
                      Page: {b.page_key}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteBanner(b.id)}
                      className="p-1.5 rounded-lg bg-rose-100 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={b.title}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx] = { ...b, title: e.target.value };
                        setBanners(next);
                      }}
                      placeholder="Banner Title"
                      className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                    />
                    <input
                      type="text"
                      value={b.subtitle || ''}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx] = { ...b, subtitle: e.target.value };
                        setBanners(next);
                      }}
                      placeholder="Subtitle"
                      className="px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={b.image_url || ''}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx] = { ...b, image_url: e.target.value };
                        setBanners(next);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#D9A52E]/50 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFF0D2] border border-[#D9A52E] text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          uploadAsset(e.target.files?.[0], 'banners', (url) => {
                            const next = [...banners];
                            next[idx] = { ...b, image_url: url };
                            setBanners(next);
                          })
                        }
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => saveBanner(b)}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 text-[#F2CF77]" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
