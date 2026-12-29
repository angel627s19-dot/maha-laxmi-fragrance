'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  MessageSquareHeart,
  Inbox,
  MessageCircle,
  LayoutTemplate,
  BarChart3,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  Bell,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import type { AdminUser } from '@/types';
import { apiFetch, setCsrfToken } from '@/lib/api';
import { BrandLogo } from '@/components/ornaments/BrandLogo';
import { LotusGlyph } from '@/components/ornaments/LotusDivider';

interface AuthMeResponse {
  authenticated: boolean;
  admin: AdminUser | null;
  csrf_token: string;
}

export function AdminShell({
  children,
  title = 'Admin Panel',
}: {
  children: (admin: AdminUser) => React.ReactNode;
  title?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(true);
  const [badges, setBadges] = useState({ newEnquiries: 0, pendingTestimonials: 0 });
  const [profileOpen, setProfileOpen] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const me = await apiFetch<AuthMeResponse>('/admin/auth/me');
      setCsrfToken(me.csrf_token);
      if (!me.authenticated || !me.admin) {
        router.replace('/admin/login');
        return;
      }
      setAdmin(me.admin);

      // Fetch live notification badges
      apiFetch<{ kpis: { new_enquiries: number; pending_testimonials: number } }>('/admin/dashboard?days=7')
        .then((dash) => {
          setBadges({
            newEnquiries: dash.kpis?.new_enquiries || 0,
            pendingTestimonials: dash.kpis?.pending_testimonials || 0,
          });
        })
        .catch(() => {});
    } catch {
      router.replace('/admin/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const handleLogout = async () => {
    try {
      await apiFetch('/admin/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setCsrfToken(null);
    router.replace('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#250303] flex flex-col items-center justify-center text-[#F2CF77] gap-3">
        <LotusGlyph className="w-14 h-9 animate-pulse" color="#F2CF77" />
        <p className="font-display text-lg">Loading Maha Lakshmi Admin CMS...</p>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  const hasPerm = (perm: string) =>
    admin.role_slug === 'super_admin' || admin.permissions.includes(perm);

  const totalNotifications = badges.newEnquiries + badges.pendingTestimonials;

  const navLinkClass = (active: boolean) =>
    `flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      active
        ? 'bg-gradient-to-r from-[#F2CF77] via-[#E5BC5B] to-[#D9A52E] text-[#250303] shadow-md'
        : 'text-[#FFF0D2]/85 hover:bg-[#570909]/60 hover:text-[#F2CF77]'
    }`;

  return (
    <div className="min-h-screen flex bg-[#FFF8E9] text-[#250303]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* DARK MAROON ADMIN SIDEBAR (#3B0505 -> #250303) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-gradient-to-b from-[#3B0505] via-[#2D0404] to-[#200202] text-[#FFF0D2] border-r border-[#D9A52E]/35 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-[#D9A52E]/25 flex items-center justify-between">
          <BrandLogo variant="dark" href="/admin/dashboard" compact />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close Sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#F2CF77] hover:bg-[#570909]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <Link href="/admin/dashboard" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname === '/admin/dashboard')}>
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </span>
          </Link>

          {/* Products Group */}
          <div>
            <button
              type="button"
              onClick={() => setProductsMenuOpen((v) => !v)}
              className={`w-full ${navLinkClass(pathname.startsWith('/admin/products') || pathname.startsWith('/admin/categories'))} cursor-pointer`}
            >
              <span className="flex items-center gap-2.5">
                <Package className="w-4 h-4" />
                <span>Products</span>
              </span>
              {productsMenuOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            {productsMenuOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-[#D9A52E]/30 space-y-1">
                <Link
                  href="/admin/products"
                  onClick={() => setSidebarOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-xs font-semibold ${
                    pathname === '/admin/products'
                      ? 'text-[#F2CF77] bg-[#570909]/70'
                      : 'text-[#FFF0D2]/75 hover:text-[#F2CF77]'
                  }`}
                >
                  Manage Products
                </Link>
                {hasPerm('categories.manage') && (
                  <Link
                    href="/admin/categories"
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold ${
                      pathname === '/admin/categories'
                        ? 'text-[#F2CF77] bg-[#570909]/70'
                        : 'text-[#FFF0D2]/75 hover:text-[#F2CF77]'
                    }`}
                  >
                    <FolderTree className="w-3.5 h-3.5" />
                    <span>Categories</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {hasPerm('enquiries.view') && (
            <Link href="/admin/enquiries" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/enquiries'))}>
              <span className="flex items-center gap-2.5">
                <Inbox className="w-4 h-4" />
                <span>Enquiries</span>
              </span>
              {badges.newEnquiries > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D9A52E] text-[#250303]">
                  {badges.newEnquiries}
                </span>
              )}
            </Link>
          )}

          {hasPerm('testimonials.manage') && (
            <Link href="/admin/testimonials" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/testimonials'))}>
              <span className="flex items-center gap-2.5">
                <MessageSquareHeart className="w-4 h-4" />
                <span>Testimonials</span>
              </span>
              {badges.pendingTestimonials > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-300 text-[#250303]">
                  {badges.pendingTestimonials}
                </span>
              )}
            </Link>
          )}

          {hasPerm('whatsapp.manage') && (
            <Link href="/admin/whatsapp" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/whatsapp'))}>
              <span className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Settings</span>
              </span>
            </Link>
          )}

          {(hasPerm('homepage.manage') || hasPerm('banners.manage')) && (
            <Link href="/admin/homepage" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/homepage'))}>
              <span className="flex items-center gap-2.5">
                <LayoutTemplate className="w-4 h-4" />
                <span>Homepage &amp; Banners</span>
              </span>
            </Link>
          )}

          {hasPerm('analytics.view') && (
            <Link href="/admin/analytics" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/analytics'))}>
              <span className="flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4" />
                <span>Analytics &amp; Logs</span>
              </span>
            </Link>
          )}

          {hasPerm('settings.manage') && (
            <Link href="/admin/settings" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/settings'))}>
              <span className="flex items-center gap-2.5">
                <Settings className="w-4 h-4" />
                <span>Website Settings</span>
              </span>
            </Link>
          )}

          {hasPerm('users.manage') && (
            <Link href="/admin/users" onClick={() => setSidebarOpen(false)} className={navLinkClass(pathname.startsWith('/admin/users'))}>
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                <span>Admin Users</span>
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-200 hover:bg-rose-950/60 hover:text-white transition-colors cursor-pointer mt-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </nav>

        {/* Bottom Sidebar Lotus Quote Motif (Matching Reference Images) */}
        <div className="p-4 border-t border-[#D9A52E]/20 text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="h-[1px] w-8 bg-[#D9A52E]/50" />
            <LotusGlyph className="w-7 h-4" color="#F2CF77" />
            <span className="h-[1px] w-8 bg-[#D9A52E]/50" />
          </div>
          <p className="font-display italic text-xs text-[#F2CF77]">
            &ldquo;Get in Touch with Us&rdquo;
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header (#250303) */}
        <header className="sticky top-0 z-30 bg-[#250303] text-[#FFF8E9] border-b border-[#D9A52E]/40 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Navigation"
              className="lg:hidden p-2 rounded-lg text-[#F2CF77] hover:bg-[#3B0505]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold text-[#F2CF77] truncate">
                {title}
              </div>
              <div className="text-[11px] text-[#FFF0D2]/70 truncate">
                Maha Lakshmi Divine Fragrances • Showcase CMS
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#D9A52E]/50 text-[#F2CF77] hover:bg-[#D9A52E] hover:text-[#250303] transition-colors"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3 h-3" />
            </Link>

            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Online
            </span>

            <Link
              href="/admin/enquiries"
              aria-label="Notifications"
              className="relative p-2 rounded-full bg-[#3B0505] border border-[#D9A52E]/40 text-[#F2CF77] hover:border-[#F2CF77]"
            >
              <Bell className="w-4 h-4" />
              {totalNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center">
                  {totalNotifications}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-[#3B0505] border border-[#D9A52E]/45 hover:border-[#F2CF77] cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F2CF77] to-[#D9A52E] text-[#250303] font-bold text-xs flex items-center justify-center">
                  {admin.full_name.slice(0, 1).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <span className="block text-xs font-bold text-[#FFF8E9]">{admin.full_name}</span>
                  <span className="block text-[10px] text-[#F2CF77]">{admin.role_name}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#F2CF77]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#FFF8E9] text-[#250303] border border-[#D9A52E] shadow-xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-[#D9A52E]/30">
                    <div className="text-xs font-bold">{admin.full_name}</div>
                    <div className="text-[11px] text-[#7A5117] flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{admin.role_name}</span>
                    </div>
                  </div>
                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold hover:bg-[#FFF0D2]"
                  >
                    Website Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 bg-parchment-cream">
          {admin.using_default_password && (
            <div className="mb-5 rounded-2xl border-2 border-rose-500/70 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-950 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>
                  <strong>Security Alert:</strong> Your admin account is still using a default password. Update your password immediately to keep your CMS secure.
                </span>
              </div>
              {hasPerm('users.manage') && (
                <Link
                  href="/admin/users"
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-rose-700 text-white hover:bg-rose-800 transition-colors"
                >
                  Change Password Now
                </Link>
              )}
            </div>
          )}
          {children(admin)}
        </main>

        {/* Admin Footer (#250303) */}
        <footer className="bg-[#250303] text-[#FFF0D2]/80 border-t border-[#D9A52E]/35 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span>© 2026 Maha Lakshmi Divine Fragrances. All Rights Reserved.</span>
          <LotusGlyph className="w-7 h-4 hidden sm:block" color="#D9A52E" />
          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" className="hover:text-[#F2CF77]">Public Website</Link>
            <span className="text-[#D9A52E]/40">|</span>
            <Link href="/admin/analytics" className="hover:text-[#F2CF77]">Analytics</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
