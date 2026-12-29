'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  FolderTree,
  Inbox,
  MessageCircle,
  Plus,
  BarChart3,
  MessageSquareHeart,
  Star,
  ArrowRight,
  Zap,
  Trophy,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiFetch } from '@/lib/api';
import type { ContactEnquiry, Product, Testimonial } from '@/types';

interface DashboardData {
  kpis: {
    total_products: number;
    active_products: number;
    featured_products: number;
    total_categories: number;
    active_categories: number;
    total_testimonials: number;
    approved_testimonials: number;
    pending_testimonials: number;
    total_enquiries: number;
    new_enquiries: number;
    whatsapp_clicks: number;
    whatsapp_clicks_delta: number;
    total_views: number;
    newsletter_subscribers: number;
  };
  activity_series: Array<{
    date: string;
    label: string;
    whatsapp_clicks: number;
    showcase_views: number;
    enquiries: number;
  }>;
  recent_enquiries: ContactEnquiry[];
  popular_products: Product[];
  recent_products: Product[];
  customer_feedback: Testimonial[];
}

function KpiSparkCard({
  icon: Icon,
  label,
  value,
  subtext,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  subtext: string;
  accent?: string;
}) {
  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#FFFDF7] to-[#FFF0D2] border border-[#D9A52E]/55 p-4 shadow-sm overflow-hidden flex items-center gap-3.5">
      <div className="w-12 h-12 rounded-2xl bg-[#3B0505] text-[#F2CF77] flex items-center justify-center shrink-0 border border-[#D9A52E]">
        <Icon className="w-6 h-6" />
      </div>
      <div className="relative z-10 min-w-0">
        <div className="text-xs font-semibold text-[#6F4314]">{label}</div>
        <div className="flex items-baseline gap-2 mt-0.5">
          <span className="font-display text-2xl font-extrabold text-[#3B0505]">{value}</span>
          <span className={`text-[11px] font-bold ${accent || 'text-emerald-700'}`}>{subtext}</span>
        </div>
      </div>
      {/* Subtle Golden Sparkline Curve Matching Reference Cards */}
      <svg
        viewBox="0 0 120 40"
        preserveAspectRatio="none"
        className="absolute right-0 bottom-0 w-24 h-12 opacity-35 pointer-events-none"
      >
        <path
          d="M0,36 Q20,18 40,28 T80,14 T120,6 L120,40 L0,40 Z"
          fill="url(#sparkGold)"
        />
        <path
          d="M0,36 Q20,18 40,28 T80,14 T120,6"
          fill="none"
          stroke="#D9A52E"
          strokeWidth="2"
        />
        <defs>
          <linearGradient id="sparkGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9A52E" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFF0D2" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function ActivityAreaChart({
  series,
}: {
  series: DashboardData['activity_series'];
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (!series || series.length === 0) {
    return <div className="h-48 flex items-center justify-center text-xs text-[#FFF0D2]/60">No activity recorded yet.</div>;
  }

  const width = 560;
  const height = 190;
  const padX = 20;
  const padY = 20;
  const maxVal = Math.max(
    5,
    ...series.map((s) => s.whatsapp_clicks + s.showcase_views)
  );

  const points = series.map((s, idx) => {
    const x = padX + (idx / Math.max(1, series.length - 1)) * (width - padX * 2);
    const val = s.whatsapp_clicks + s.showcase_views;
    const y = height - padY - (val / maxVal) * (height - padY * 2);
    return { x, y, val, item: s };
  });

  const lineD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`;

  const activePoint = hoverIdx !== null ? points[hoverIdx] : points[Math.floor(points.length * 0.7)];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        <defs>
          <linearGradient id="waAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2CF77" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#3B0505" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0.25, 0.5, 0.75, 1].map((t, i) => {
          const gy = height - padY - t * (height - padY * 2);
          return (
            <line
              key={i}
              x1={padX}
              y1={gy}
              x2={width - padX}
              y2={gy}
              stroke="#D9A52E"
              strokeOpacity="0.16"
              strokeDasharray="3 4"
            />
          );
        })}

        <path d={areaD} fill="url(#waAreaGrad)" />
        <path d={lineD} fill="none" stroke="#F2CF77" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIdx === idx ? 5.5 : 3}
              fill={hoverIdx === idx ? '#FFF8E9' : '#F2CF77'}
              stroke="#3B0505"
              strokeWidth="1.5"
            />
            <rect
              x={p.x - 8}
              y={0}
              width={16}
              height={height}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            />
          </g>
        ))}
      </svg>

      {/* Interactive Tooltip Pill */}
      {activePoint && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-[#FFF0D2]/80 px-2">
          <span>{series[0]?.label}</span>
          <span className="px-3 py-1 rounded-full bg-[#250303] border border-[#D9A52E]/50 text-[#F2CF77] font-semibold">
            {activePoint.item.label}: {activePoint.item.whatsapp_clicks} WhatsApp clicks • {activePoint.item.showcase_views} views
          </span>
          <span>{series[series.length - 1]?.label}</span>
        </div>
      )}
    </div>
  );
}

const STATUS_BADGE: Record<string, string> = {
  new: 'bg-amber-400/20 text-amber-200 border border-amber-400/50',
  in_progress: 'bg-sky-400/20 text-sky-200 border border-sky-400/50',
  responded: 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/50',
  closed: 'bg-stone-400/20 text-stone-200 border border-stone-400/40',
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [days, setDays] = useState(30);
  const [feedbackIdx, setFeedbackIdx] = useState(0);

  useEffect(() => {
    apiFetch<DashboardData>(`/admin/dashboard?days=${days}`)
      .then(setData)
      .catch(() => {});
  }, [days]);

  return (
    <AdminShell title="Welcome Back, Admin 👋">
      {() => {
        const kpis = data?.kpis;
        const feedbackList = data?.customer_feedback || [];
        const activeFeedback = feedbackList[feedbackIdx % Math.max(1, feedbackList.length)];

        return (
          <div className="space-y-6">
            {/* 1. LUXURY HERO BANNER (Matching Image 9) */}
            <div className="relative rounded-3xl overflow-hidden bg-[#250303] text-[#FFF8E9] border-2 border-[#D9A52E]/55 shadow-xl">
              <img
                src="/images/hero-home-banner.jpg"
                alt="Spread the Fragrance of Positivity"
                className="absolute inset-0 w-full h-full object-cover object-right opacity-85"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(37,3,3,0.96) 0%, rgba(59,5,5,0.86) 45%, rgba(37,3,3,0.18) 100%)',
                }}
              />
              <div className="relative z-10 p-6 sm:p-8 max-w-xl space-y-2.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#F2CF77]">
                  Maha Lakshmi Divine Fragrances
                </p>
                <h1 className="font-display italic text-2xl sm:text-4xl font-bold text-[#F2CF77] leading-tight">
                  Spread the Fragrance<br />of Positivity
                </h1>
                <p className="text-xs sm:text-sm text-[#FFF0D2]/90">
                  Premium • Spiritual • Long Lasting • Direct WhatsApp Enquiries
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold border border-[#D9A52E] bg-[#250303]/80 text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
                  >
                    <span>Manage Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/admin/enquiries"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold btn-gold-luxury"
                  >
                    <span>View Enquiries</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* 2. DYNAMIC KPI SPARKLINE CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <KpiSparkCard
                icon={Package}
                label="Total Products"
                value={kpis?.total_products ?? '—'}
                subtext={`${kpis?.active_products ?? 0} Active`}
              />
              <KpiSparkCard
                icon={FolderTree}
                label="Categories & Reviews"
                value={kpis?.total_categories ?? '—'}
                subtext={`${kpis?.total_testimonials ?? 0} Testimonials`}
              />
              <KpiSparkCard
                icon={Inbox}
                label="Total Enquiries"
                value={kpis?.total_enquiries ?? '—'}
                subtext={`${kpis?.new_enquiries ?? 0} New`}
                accent="text-amber-700"
              />
              <KpiSparkCard
                icon={MessageCircle}
                label="WhatsApp Clicks"
                value={kpis?.whatsapp_clicks ?? '—'}
                subtext={`↑ ${kpis?.whatsapp_clicks_delta ?? 0}%`}
              />
            </div>

            {/* 3. MIDDLE ROW: ACTIVITY CHART + RECENT ENQUIRIES + QUICK ACTIONS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Website & WhatsApp Activity Overview */}
              <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#3B0505] to-[#250303] text-[#FFF8E9] border border-[#D9A52E]/45 p-5 shadow-lg">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#F2CF77]" />
                    <h2 className="font-display text-base font-bold text-[#F2CF77]">
                      Website &amp; WhatsApp Activity
                    </h2>
                  </div>
                  <select
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    aria-label="Analytics timeframe"
                    className="px-2.5 py-1 rounded-lg text-xs bg-[#250303] border border-[#D9A52E]/50 text-[#FFF0D2] cursor-pointer"
                  >
                    <option value={7}>Last 7 Days</option>
                    <option value={30}>Last 30 Days</option>
                    <option value={90}>Last 90 Days</option>
                  </select>
                </div>
                <ActivityAreaChart series={data?.activity_series || []} />
              </div>

              {/* Recent Enquiries */}
              <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#3B0505] to-[#250303] text-[#FFF8E9] border border-[#D9A52E]/45 p-5 shadow-lg flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Inbox className="w-4 h-4 text-[#F2CF77]" />
                    <h2 className="font-display text-base font-bold text-[#F2CF77]">Recent Enquiries</h2>
                  </div>
                  <Link href="/admin/enquiries" className="text-xs text-[#F2CF77] hover:underline flex items-center gap-1">
                    <span>View All</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="space-y-2.5 flex-1">
                  {(data?.recent_enquiries || []).slice(0, 4).map((enq) => (
                    <div
                      key={enq.id}
                      className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#4A0808]/60 border border-[#D9A52E]/20 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={enq.product_image || '/images/products/sai-duwad.jpg'}
                          alt={enq.customer_name}
                          className="w-8 h-8 rounded-lg object-cover border border-[#D9A52E]/40 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#FFF8E9] truncate">
                            #{enq.enquiry_code} • {enq.customer_name}
                          </div>
                          <div className="text-[11px] text-[#FFF0D2]/70 truncate">{enq.subject}</div>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize shrink-0 ${STATUS_BADGE[enq.status] || STATUS_BADGE.new}`}>
                        {enq.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                  {(!data?.recent_enquiries || data.recent_enquiries.length === 0) && (
                    <p className="text-xs text-[#FFF0D2]/60 py-6 text-center">No enquiries submitted yet.</p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-[#3B0505] to-[#250303] text-[#FFF8E9] border border-[#D9A52E]/45 p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-[#F2CF77]" />
                  <h2 className="font-display text-base font-bold text-[#F2CF77]">Quick Actions</h2>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { icon: Plus, label: 'Add Product', href: '/admin/products?new=1' },
                    { icon: Inbox, label: 'View Enquiries', href: '/admin/enquiries' },
                    { icon: MessageCircle, label: 'WhatsApp Config', href: '/admin/whatsapp' },
                    { icon: MessageSquareHeart, label: 'Testimonials', href: '/admin/testimonials' },
                  ].map((act, idx) => (
                    <Link
                      key={idx}
                      href={act.href}
                      className="p-3.5 rounded-xl bg-[#4A0808]/75 border border-[#D9A52E]/35 hover:border-[#F2CF77] hover:bg-[#570909] flex flex-col items-center justify-center text-center gap-2 transition-all"
                    >
                      <act.icon className="w-5 h-5 text-[#F2CF77]" />
                      <span className="text-xs font-semibold text-[#FFF0D2]">{act.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. BOTTOM ROW: POPULAR PRODUCTS + CUSTOMER FEEDBACK + HERITAGE CARD */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Popular Products by WhatsApp Clicks */}
              <div className="lg:col-span-5 card-luxury-cream rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-[#D9A52E]" />
                    <h2 className="font-display text-base font-bold text-[#3B0505]">
                      Popular Products (WhatsApp)
                    </h2>
                  </div>
                  <Link href="/admin/products" className="text-xs font-semibold text-[#570909] hover:underline flex items-center gap-1">
                    <span>View All</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(data?.popular_products || []).map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/products/${prod.slug}`}
                      target="_blank"
                      className="rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/40 p-2 text-center hover:border-[#3B0505] transition-colors"
                    >
                      <img
                        src={prod.primary_image || '/images/products/sai-duwad.jpg'}
                        alt={prod.name}
                        className="w-full aspect-square object-cover rounded-lg mb-1.5"
                      />
                      <div className="font-hindi text-xs font-bold text-[#3B0505] truncate">
                        {prod.name_hindi || prod.name}
                      </div>
                      <div className="text-[10px] font-semibold text-[#1B8A4B]">
                        {prod.whatsapp_clicks} Enquiries
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Customer Feedback Widget */}
              <div className="lg:col-span-4 card-luxury-cream rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#D9A52E] fill-[#D9A52E]" />
                    <h2 className="font-display text-base font-bold text-[#3B0505]">Customer Feedback</h2>
                  </div>
                  <Link href="/admin/testimonials" className="text-xs font-semibold text-[#570909] hover:underline flex items-center gap-1">
                    <span>View All</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {activeFeedback ? (
                  <div className="flex items-center gap-3.5 py-2">
                    <img
                      src={activeFeedback.customer_photo_url || '/images/testimonials/priya-deshmukh.jpg'}
                      alt={activeFeedback.customer_name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#D9A52E] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex gap-0.5 text-[#D9A52E] mb-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < activeFeedback.rating ? 'fill-[#D9A52E]' : 'opacity-30'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-[#3B0505]/90 italic line-clamp-2">
                        &ldquo;{activeFeedback.review_text}&rdquo;
                      </p>
                      <p className="text-[11px] font-bold text-[#570909] mt-1">
                        &ndash; {activeFeedback.customer_name} ({activeFeedback.customer_city})
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#6F4314] py-4">No approved feedback yet.</p>
                )}

                {feedbackList.length > 1 && (
                  <div className="flex justify-center gap-1.5 pt-2">
                    {feedbackList.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFeedbackIdx(idx)}
                        aria-label={`View review ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === feedbackIdx % feedbackList.length
                            ? 'w-5 bg-[#3B0505]'
                            : 'w-2 bg-[#D9A52E]/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Tradition & Heritage Promo Card */}
              <div className="lg:col-span-3 relative rounded-2xl overflow-hidden bg-[#250303] text-[#FFF8E9] border border-[#D9A52E]/55 p-5 flex flex-col justify-between shadow-lg">
                <img
                  src="/images/temple-silhouette.svg"
                  alt="Heritage Temple"
                  className="absolute right-1 bottom-1 w-28 h-24 opacity-45 pointer-events-none"
                />
                <div className="relative z-10 space-y-2">
                  <p className="font-display italic text-lg font-bold text-[#F2CF77] leading-snug">
                    Tradition in Our Heart,<br />Innovation in Our Products.
                  </p>
                  <p className="text-[11px] text-[#FFF0D2]/75">
                    {kpis?.newsletter_subscribers ?? 0} newsletter subscribers • {kpis?.total_views ?? 0} showcase views
                  </p>
                </div>
                <Link
                  href="/products"
                  target="_blank"
                  className="relative z-10 mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold btn-gold-luxury self-start"
                >
                  <span>Explore Showcase</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 5. RECENTLY ADDED PRODUCTS STRIP */}
            <div className="card-luxury-cream rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#D9A52E]" />
                  <h2 className="font-display text-base font-bold text-[#3B0505]">
                    Recently Added Products
                  </h2>
                </div>
                <Link href="/admin/products" className="text-xs font-semibold text-[#570909] hover:underline">
                  Manage Catalog →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {(data?.recent_products || []).map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FFFDF7] border border-[#D9A52E]/35"
                  >
                    <img
                      src={prod.primary_image || '/images/products/sai-duwad.jpg'}
                      alt={prod.name}
                      className="w-11 h-11 rounded-lg object-cover border border-[#D9A52E]/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#3B0505] truncate">{prod.name}</div>
                      <div className="font-hindi text-[11px] text-[#7A5117] truncate">{prod.name_hindi}</div>
                      <div className="text-[10px] text-emerald-700 font-semibold capitalize">{prod.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </AdminShell>
  );
}
