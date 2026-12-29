'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Inbox,
  Clock,
  CheckCircle2,
  Sparkles,
  Search,
  Download,
  Eye,
  Trash2,
  MessageCircle,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch } from '@/lib/api';
import type { ContactEnquiry } from '@/types';
import { buildWhatsappUrl } from '@/lib/whatsapp';

interface EnquiriesApiData {
  items: ContactEnquiry[];
  stats: {
    total: number;
    new_count: number;
    in_progress_count: number;
    responded_count: number;
    closed_count: number;
  };
  pagination: {
    total: number;
    page: number;
    total_pages: number;
  };
}

const STATUS_PILL: Record<string, string> = {
  new: 'bg-amber-100 text-amber-800 border border-amber-300',
  in_progress: 'bg-sky-100 text-sky-800 border border-sky-300',
  responded: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
  closed: 'bg-stone-200 text-stone-700 border border-stone-300',
};

export default function AdminEnquiriesPage() {
  const [data, setData] = useState<EnquiriesApiData | null>(null);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<ContactEnquiry | null>(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadEnquiries = useCallback(() => {
    const params = new URLSearchParams();
    if (status !== 'all') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    params.set('page', String(page));
    params.set('limit', '10');

    apiFetch<EnquiriesApiData>(`/admin/enquiries?${params.toString()}`)
      .then(setData)
      .catch(() => {});
  }, [status, search, fromDate, toDate, page]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const openModal = (enq: ContactEnquiry) => {
    setSelected(enq);
    setEditStatus(enq.status);
    setEditNotes(enq.admin_notes || '');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await apiFetch(`/admin/enquiries/${selected.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: editStatus, admin_notes: editNotes }),
      });
      setSelected(null);
      loadEnquiries();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to update enquiry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this enquiry record?')) return;
    try {
      await apiFetch(`/admin/enquiries/${id}`, { method: 'DELETE' });
      loadEnquiries();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unable to delete enquiry');
    }
  };

  return (
    <AdminShell title="Manage Enquiries">
      {() => (
        <div className="space-y-5">
          {/* Banner (Matching Image 1/2 Aesthetic) */}
          <div className="relative rounded-2xl overflow-hidden bg-[#250303] text-[#FFF8E9] border border-[#D9A52E]/55 p-6 sm:p-7 shadow-lg">
            <img
              src="/images/hero-home-banner.jpg"
              alt="Manage Customer Enquiries"
              className="absolute inset-0 w-full h-full object-cover object-right opacity-75"
            />
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, rgba(37,3,3,0.96) 0%, rgba(59,5,5,0.84) 48%, rgba(37,3,3,0.2) 100%)',
              }}
            />
            <div className="relative z-10 max-w-lg">
              <h1 className="font-display italic text-2xl sm:text-3xl font-bold text-[#F2CF77]">
                Manage Enquiries
              </h1>
              <p className="text-xs sm:text-sm text-[#FFF0D2]/90 mt-1">
                Track Customer Inquiries &amp; Respond Directly via WhatsApp
              </p>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Inbox, label: 'Total Enquiries', val: data?.stats?.total ?? 0 },
              { icon: Sparkles, label: 'New Pending', val: data?.stats?.new_count ?? 0 },
              { icon: Clock, label: 'In Progress', val: data?.stats?.in_progress_count ?? 0 },
              { icon: CheckCircle2, label: 'Responded / Closed', val: Number(data?.stats?.responded_count ?? 0) + Number(data?.stats?.closed_count ?? 0) },
            ].map((kpi, i) => (
              <div key={i} className="card-luxury-cream rounded-2xl p-4 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#3B0505] text-[#F2CF77] flex items-center justify-center border border-[#D9A52E]">
                  <kpi.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#6F4314]">{kpi.label}</div>
                  <div className="font-display text-2xl font-extrabold text-[#3B0505]">{kpi.val}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filter Pills + Search + Date Range + CSV Export */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF7] border border-[#D9A52E]/45 rounded-2xl p-3.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: 'all', label: 'All Enquiries' },
                { key: 'new', label: 'New' },
                { key: 'in_progress', label: 'In Progress' },
                { key: 'responded', label: 'Responded' },
                { key: 'closed', label: 'Closed' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setStatus(tab.key);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    status === tab.key ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-[#FFF0D2] text-[#3B0505]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7A5117] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID, name, phone..."
                  className="pl-8 pr-3 py-1.5 rounded-full text-xs bg-[#FFF0D2]/70 border border-[#D9A52E]/50"
                />
              </div>

              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                aria-label="From date"
                className="px-2.5 py-1.5 rounded-full text-xs bg-[#FFF0D2]/70 border border-[#D9A52E]/50"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                aria-label="To date"
                className="px-2.5 py-1.5 rounded-full text-xs bg-[#FFF0D2]/70 border border-[#D9A52E]/50"
              />

              <a
                href="/api/admin/enquiries/export"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold btn-gold-luxury"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </a>
            </div>
          </div>

          {/* Dark Maroon Header Table (Matching Image 1/2) */}
          <div className="rounded-2xl overflow-hidden border border-[#D9A52E]/50 bg-[#FFFDF7] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#3B0505] text-[#F2CF77]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Enquiry ID</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Phone / Email</th>
                    <th className="px-4 py-3 font-semibold">Subject / Product</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9A52E]/25">
                  {(data?.items || []).map((enq, idx) => {
                    const waReplyUrl = buildWhatsappUrl(
                      enq.phone,
                      `Namaste ${enq.customer_name}! Thank you for contacting Maha Lakshmi Divine Fragrances regarding "${enq.subject}" (Ref: ${enq.enquiry_code}).`
                    );
                    return (
                      <tr key={enq.id} className="hover:bg-[#FFF0D2]/45">
                        <td className="px-4 py-3 font-semibold text-[#6F4314]">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono font-bold text-[#3B0505]">{enq.enquiry_code}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#3B0505]">{enq.customer_name}</div>
                          {enq.city && <div className="text-[11px] text-[#7A5117]">{enq.city}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{enq.phone}</div>
                          {enq.email && <div className="text-[11px] text-[#7A5117]">{enq.email}</div>}
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <div className="font-semibold text-[#3B0505] truncate">{enq.subject}</div>
                          {enq.product_name && (
                            <div className="text-[11px] text-[#7A5117]">Product: {enq.product_name}</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${STATUS_PILL[enq.status] || STATUS_PILL.new}`}>
                            {enq.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#6F4314]">
                          {new Date(enq.created_at).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openModal(enq)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F2CF77]/55 text-[#3B0505] font-bold hover:bg-[#F2CF77] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            <a
                              href={waReplyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Reply via WhatsApp"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B8A4B] text-white font-bold hover:bg-[#15723D]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDelete(enq.id)}
                              aria-label="Delete enquiry"
                              className="p-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-600 hover:text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {(!data?.items || data.items.length === 0) && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-[#6F4314]">
                        No enquiries match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {data && data.pagination.total_pages > 1 && (
              <div className="px-4 py-3 bg-[#FFF0D2]/50 border-t border-[#D9A52E]/30 flex items-center justify-between text-xs">
                <span>
                  Page {data.pagination.page} of {data.pagination.total_pages} ({data.pagination.total} total)
                </span>
                <div className="flex gap-1.5">
                  {Array.from({ length: data.pagination.total_pages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPage(i + 1)}
                      className={`w-7 h-7 rounded-lg font-bold cursor-pointer ${
                        page === i + 1 ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-white border border-[#D9A52E]/50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* VIEW / UPDATE ENQUIRY MODAL */}
          {selected && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <div className="bg-[#FFF8E9] w-full max-w-lg rounded-3xl border-2 border-[#D9A52E] overflow-hidden shadow-2xl">
                <div className="px-6 py-4 bg-[#250303] text-[#F2CF77] flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">
                    Enquiry {selected.enquiry_code} — {selected.customer_name}
                  </h3>
                  <button type="button" onClick={() => setSelected(null)} className="cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleUpdate} className="p-6 space-y-4 text-sm">
                  <div className="p-4 rounded-2xl bg-[#FFF0D2]/80 border border-[#D9A52E]/40 space-y-1.5 text-xs">
                    <div><strong>Phone:</strong> {selected.phone}</div>
                    {selected.email && <div><strong>Email:</strong> {selected.email}</div>}
                    {selected.city && <div><strong>City:</strong> {selected.city}</div>}
                    {selected.product_name && <div><strong>Product:</strong> {selected.product_name}</div>}
                    <div><strong>Subject:</strong> {selected.subject}</div>
                    <div className="pt-1"><strong>Message:</strong><p className="mt-0.5 text-[#3B0505]/90">{selected.message}</p></div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Enquiry Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="responded">Responded</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#570909] mb-1">Admin Follow-Up Notes</label>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Record WhatsApp response or quote details..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <a
                      href={buildWhatsappUrl(
                        selected.phone,
                        `Namaste ${selected.customer_name}! Thank you for your enquiry (${selected.enquiry_code}) with Maha Lakshmi Divine Fragrances.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#1B8A4B] text-white"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Reply on WhatsApp</span>
                    </a>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2 rounded-full text-xs font-bold btn-maroon-luxury cursor-pointer"
                    >
                      {saving ? 'Updating...' : 'Save Status & Notes'}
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
