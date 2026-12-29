'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, Upload, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch, getCsrfToken } from '@/lib/api';
import type { SiteSettingsMap } from '@/types';

export default function AdminSettingsPage() {
  const { refreshBootstrap } = useBrand();
  const [form, setForm] = useState<SiteSettingsMap>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    apiFetch<SiteSettingsMap>('/admin/settings')
      .then(setForm)
      .catch(() => {});
  }, []);

  const uploadBrandingFile = async (key: 'logo_url' | 'favicon_url' | 'seo_og_image', file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'settings');
    const csrf = getCsrfToken();
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: csrf ? { 'X-CSRF-Token': csrf } : {},
      credentials: 'include',
      body: fd,
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setForm((prev) => ({ ...prev, [key]: json.data.url }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const updated = await apiFetch<SiteSettingsMap>('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setForm(updated);
      await refreshBootstrap();
      setSavedMsg('Website settings saved and synced with public pages!');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Website Settings">
      {() => (
        <div className="max-w-5xl space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3B0505] flex items-center gap-2">
              <Settings className="w-6 h-6 text-[#D9A52E]" />
              <span>Website Identity, Contact &amp; SEO Settings</span>
            </h1>
            <p className="text-xs text-[#6F4314] mt-1">
              Manage brand name, logo, phone, address, Google Maps, social handles, footer, and SEO defaults.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* Brand & Visual Identity */}
            <div className="card-luxury-cream rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#3B0505]">Brand Identity &amp; Logos</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Business Name</label>
                  <input
                    type="text"
                    value={form.brand_name || ''}
                    onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Business Name (Hindi)</label>
                  <input
                    type="text"
                    value={form.brand_name_hindi || ''}
                    onChange={(e) => setForm({ ...form, brand_name_hindi: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-hindi"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Top Bar Tagline</label>
                  <input
                    type="text"
                    value={form.brand_tagline || ''}
                    onChange={(e) => setForm({ ...form, brand_tagline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-hindi"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Brand Logo URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.logo_url || ''}
                      onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFF0D2] border border-[#D9A52E] text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Logo</span>
                      <input type="file" accept="image/*" onChange={(e) => uploadBrandingFile('logo_url', e.target.files?.[0])} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact & Maps */}
            <div className="card-luxury-cream rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#3B0505]">Contact, Address &amp; Google Maps</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={form.phone_number || ''}
                    onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Support Email</label>
                  <input
                    type="email"
                    value={form.email_address || ''}
                    onChange={(e) => setForm({ ...form, email_address: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Short Location Line</label>
                  <input
                    type="text"
                    value={form.address_line || ''}
                    onChange={(e) => setForm({ ...form, address_line: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Business Hours</label>
                  <input
                    type="text"
                    value={form.business_hours || ''}
                    onChange={(e) => setForm({ ...form, business_hours: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#570909] mb-1">Full Address</label>
                <input
                  type="text"
                  value={form.full_address || ''}
                  onChange={(e) => setForm({ ...form, full_address: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Google Maps Embed URL</label>
                  <input
                    type="text"
                    value={form.google_maps_embed_url || ''}
                    onChange={(e) => setForm({ ...form, google_maps_embed_url: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Google Maps External Link</label>
                  <input
                    type="text"
                    value={form.google_maps_link || ''}
                    onChange={(e) => setForm({ ...form, google_maps_link: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Socials, Showcase Flags, Footer & SEO */}
            <div className="card-luxury-cream rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#3B0505]">Social Media, Showcase &amp; SEO</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={form.instagram_url || ''}
                    onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Facebook URL</label>
                  <input
                    type="url"
                    value={form.facebook_url || ''}
                    onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">YouTube URL</label>
                  <input
                    type="url"
                    value={form.youtube_url || ''}
                    onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FFF0D2]/80 border border-[#D9A52E]/40">
                <label className="flex items-center gap-2.5 text-xs font-bold text-[#3B0505] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.global_show_prices !== '0'}
                    onChange={(e) => setForm({ ...form, global_show_prices: e.target.checked ? '1' : '0' })}
                    className="accent-[#3B0505]"
                  />
                  <span>Display Optional Reference Prices Across Showcase</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs font-bold text-[#3B0505] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.auto_approve_testimonials === '1'}
                    onChange={(e) => setForm({ ...form, auto_approve_testimonials: e.target.checked ? '1' : '0' })}
                    className="accent-[#3B0505]"
                  />
                  <span>Auto-Approve Public Testimonial Submissions</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Default SEO Title</label>
                  <input
                    type="text"
                    value={form.seo_default_title || ''}
                    onChange={(e) => setForm({ ...form, seo_default_title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#570909] mb-1">Footer Copyright</label>
                  <input
                    type="text"
                    value={form.footer_copyright || ''}
                    onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#570909] mb-1">Default SEO Meta Description</label>
                <textarea
                  rows={2}
                  value={form.seo_default_description || ''}
                  onChange={(e) => setForm({ ...form, seo_default_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-xs"
                />
              </div>
            </div>

            {savedMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-sm font-bold btn-maroon-luxury cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#F2CF77]" />
                <span>{saving ? 'Saving...' : 'Save Website Settings'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
