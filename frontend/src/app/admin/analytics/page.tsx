'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, ShieldAlert, MessageCircle, Eye, Smartphone, Mail } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch } from '@/lib/api';

interface AnalyticsPayload {
  totals: Array<{ event_type: string; count: number }>;
  devices: Array<{ device_type: string; count: number }>;
  whatsapp_locations: Array<{ cta_location: string; count: number }>;
  top_products: Array<{
    id: number;
    name: string;
    name_hindi: string;
    slug: string;
    whatsapp_clicks: number;
    view_count: number;
    category_name: string;
  }>;
  newsletter_subscribers: Array<{ id: number; email: string; status: string; source_page: string; created_at: string }>;
}

interface AuditLogItem {
  id: number;
  username?: string | null;
  full_name?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  ip_address?: string | null;
  created_at: string;
}

export default function AdminAnalyticsPage() {
  const [tab, setTab] = useState<'analytics' | 'audit'>('analytics');
  const [days, setDays] = useState(30);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  useEffect(() => {
    apiFetch<AnalyticsPayload>(`/admin/analytics?days=${days}`)
      .then(setAnalytics)
      .catch(() => {});
  }, [days]);

  useEffect(() => {
    if (tab === 'audit') {
      apiFetch<{ items: AuditLogItem[] }>('/admin/audit-logs')
        .then((res) => setLogs(res.items))
        .catch(() => {});
    }
  }, [tab]);

  const eventCount = (type: string) =>
    Number(analytics?.totals.find((t) => t.event_type === type)?.count || 0);

  return (
    <AdminShell title="Showcase Analytics & Audit Logs">
      {(admin) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab('analytics')}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                  tab === 'analytics' ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-[#FFFDF7] border border-[#D9A52E]/50'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>WhatsApp &amp; Showcase Analytics</span>
              </button>
              {(admin.role_slug === 'super_admin' || admin.permissions.includes('audit.view')) && (
                <button
                  type="button"
                  onClick={() => setTab('audit')}
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                    tab === 'audit' ? 'bg-[#3B0505] text-[#F2CF77]' : 'bg-[#FFFDF7] border border-[#D9A52E]/50'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Security Audit Logs</span>
                </button>
              )}
            </div>

            {tab === 'analytics' && (
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="px-4 py-2 rounded-full text-xs font-bold bg-[#FFFDF7] border border-[#D9A52E]/60"
              >
                <option value={7}>Last 7 Days</option>
                <option value={30}>Last 30 Days</option>
                <option value={90}>Last 90 Days</option>
              </select>
            )}
          </div>

          {tab === 'analytics' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: MessageCircle, label: 'WhatsApp Clicks', val: eventCount('whatsapp_click') },
                  { icon: Eye, label: 'Page Views', val: eventCount('page_view') },
                  { icon: BarChart3, label: 'Product Detail Views', val: eventCount('product_view') },
                  { icon: Mail, label: 'Newsletter Subscribers', val: analytics?.newsletter_subscribers.length ?? 0 },
                ].map((k, i) => (
                  <div key={i} className="card-luxury-cream rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#3B0505] text-[#F2CF77] flex items-center justify-center border border-[#D9A52E]">
                      <k.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#6F4314]">{k.label}</div>
                      <div className="font-display text-2xl font-extrabold text-[#3B0505]">{k.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Top WhatsApp Products */}
                <div className="lg:col-span-7 card-luxury-cream rounded-2xl p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#3B0505]">Top Products by WhatsApp Enquiries</h2>
                  <div className="divide-y divide-[#D9A52E]/25 text-xs">
                    {(analytics?.top_products || []).map((p) => (
                      <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-bold text-[#3B0505]">{p.name}</span>{' '}
                          <span className="font-hindi text-[#7A5117]">({p.name_hindi})</span>
                          <div className="text-[11px] text-[#6F4314]">{p.category_name}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-emerald-700">{p.whatsapp_clicks} WhatsApp clicks</div>
                          <div className="text-[11px] text-[#6F4314]">{p.view_count} views</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Placements & Devices */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="card-luxury-cream rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#3B0505]">WhatsApp Clicks by Placement</h2>
                    <div className="space-y-2 text-xs">
                      {(analytics?.whatsapp_locations || []).map((loc) => (
                        <div key={loc.cta_location} className="flex justify-between items-center py-1 border-b border-[#D9A52E]/20">
                          <span className="font-mono text-[#570909]">{loc.cta_location}</span>
                          <span className="font-bold text-[#3B0505]">{loc.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card-luxury-cream rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#3B0505] flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#D9A52E]" />
                      <span>Visitor Devices (Anonymized)</span>
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {(analytics?.devices || []).map((d) => (
                        <span key={d.device_type} className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#FFF0D2] border border-[#D9A52E]/50 capitalize">
                          {d.device_type}: {d.count}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Newsletter Subscribers */}
              <div className="card-luxury-cream rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[#3B0505]">Newsletter Subscribers</h2>
                <div className="flex flex-wrap gap-2">
                  {(analytics?.newsletter_subscribers || []).map((sub) => (
                    <span key={sub.id} className="px-3 py-1 rounded-full text-xs bg-white border border-[#D9A52E]/50">
                      {sub.email}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-[#D9A52E]/50 bg-[#FFFDF7]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#3B0505] text-[#F2CF77]">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9A52E]/25">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 whitespace-nowrap">{new Date(l.created_at).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 font-semibold">{l.full_name || l.username || 'System'}</td>
                      <td className="px-4 py-3 font-mono text-[#570909]">{l.action}</td>
                      <td className="px-4 py-3">{l.entity_type} {l.entity_id ? `#${l.entity_id}` : ''}</td>
                      <td className="px-4 py-3 font-mono">{l.ip_address || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
