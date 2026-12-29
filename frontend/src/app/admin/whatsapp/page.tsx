'use client';

import React, { useEffect, useState } from 'react';
import { MessageCircle, Save, CheckCircle2, ExternalLink } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useBrand } from '@/context/BrandContext';
import { apiFetch } from '@/lib/api';
import type { WhatsappSettings } from '@/types';
import { buildWhatsappUrl } from '@/lib/whatsapp';

export default function AdminWhatsappPage() {
  const { refreshBootstrap } = useBrand();
  const [form, setForm] = useState<WhatsappSettings>({
    business_number: '919876543210',
    display_number: '+91 98765 43210',
    default_message: '',
    product_enquiry_template: '',
    contact_enquiry_template: '',
    floating_button_enabled: 1,
    cta_buttons_enabled: 1,
    show_qr_code: 1,
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    apiFetch<WhatsappSettings>('/admin/whatsapp-settings')
      .then((res) => setForm(res))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const updated = await apiFetch<WhatsappSettings>('/admin/whatsapp-settings', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          floating_button_enabled: Boolean(Number(form.floating_button_enabled)),
          cta_buttons_enabled: Boolean(Number(form.cta_buttons_enabled)),
          show_qr_code: Boolean(Number(form.show_qr_code)),
        }),
      });
      setForm(updated);
      await refreshBootstrap();
      setSavedMsg('WhatsApp Business configuration updated across the live website!');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to save WhatsApp settings');
    } finally {
      setSaving(false);
    }
  };

  const sampleProductMsg = (form.product_enquiry_template || '')
    .replace(/\{product_name\}/g, 'Sai Duwad')
    .replace(/\{product_name_hindi\}/g, 'साई दुवाद')
    .replace(/\{product_url\}/g, 'http://localhost:3000/products/sai-duwad');

  const testUrl = buildWhatsappUrl(form.business_number, sampleProductMsg);

  return (
    <AdminShell title="WhatsApp Integration Settings">
      {() => (
        <div className="max-w-4xl space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3B0505] flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-[#1B8A4B]" />
              <span>WhatsApp Business &amp; Enquiry Templates</span>
            </h1>
            <p className="text-xs text-[#6F4314] mt-1">
              Control the primary conversion channel for Maha Lakshmi Divine Fragrances without editing code.
            </p>
          </div>

          <form onSubmit={handleSave} className="card-luxury-cream rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#570909] mb-1">
                  WhatsApp Business Number (digits with country code) *
                </label>
                <input
                  type="text"
                  required
                  value={form.business_number}
                  onChange={(e) => setForm({ ...form, business_number: e.target.value })}
                  placeholder="919876543210"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#570909] mb-1">
                  Display Phone Number
                </label>
                <input
                  type="text"
                  value={form.display_number}
                  onChange={(e) => setForm({ ...form, display_number: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#570909] mb-1">
                General Website Enquiry Message (Hero, Floating Button, Footer)
              </label>
              <textarea
                rows={3}
                value={form.default_message}
                onChange={(e) => setForm({ ...form, default_message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#570909] mb-1">
                Product-Specific Enquiry Template
              </label>
              <p className="text-[11px] text-[#7A5117] mb-1.5">
                Supported variables: <code>{'{product_name}'}</code>, <code>{'{product_name_hindi}'}</code>, <code>{'{product_url}'}</code>, <code>{'{category}'}</code>
              </p>
              <textarea
                rows={4}
                value={form.product_enquiry_template}
                onChange={(e) => setForm({ ...form, product_enquiry_template: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#570909] mb-1">
                Contact Form Redirect Message Template
              </label>
              <p className="text-[11px] text-[#7A5117] mb-1.5">
                Supported variables: <code>{'{name}'}</code>, <code>{'{subject}'}</code>, <code>{'{message}'}</code>, <code>{'{phone}'}</code>
              </p>
              <textarea
                rows={3}
                value={form.contact_enquiry_template}
                onChange={(e) => setForm({ ...form, contact_enquiry_template: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#FFF0D2]/80 border border-[#D9A52E]/40">
              <label className="flex items-center gap-2.5 text-xs font-bold text-[#3B0505] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(Number(form.floating_button_enabled))}
                  onChange={(e) => setForm({ ...form, floating_button_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#3B0505]"
                />
                <span>Show Floating WhatsApp Button</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-bold text-[#3B0505] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(Number(form.cta_buttons_enabled))}
                  onChange={(e) => setForm({ ...form, cta_buttons_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#3B0505]"
                />
                <span>Show Product WhatsApp CTAs</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-bold text-[#3B0505] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(Number(form.show_qr_code))}
                  onChange={(e) => setForm({ ...form, show_qr_code: e.target.checked ? 1 : 0 })}
                  className="accent-[#3B0505]"
                />
                <span>Show Footer WhatsApp QR Code</span>
              </label>
            </div>

            {/* Live Preview */}
            <div className="p-4 rounded-2xl bg-[#250303] text-[#FFF0D2] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[#F2CF77]">Live Product WhatsApp Message Preview</span>
                <a
                  href={testUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#25D366] hover:underline"
                >
                  <span>Test Click-to-Chat</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <pre className="text-xs whitespace-pre-wrap font-sans text-[#FFF8E9]/90 bg-[#3B0505] p-3 rounded-xl border border-[#D9A52E]/35">
                {sampleProductMsg}
              </pre>
            </div>

            {savedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 flex items-center gap-2">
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
                <span>{saving ? 'Saving...' : 'Save WhatsApp Settings'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
