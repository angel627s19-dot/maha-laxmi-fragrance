'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Phone,
  Mail,
  Search,
  ChevronDown,
  Menu,
  X,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useBrand } from '@/context/BrandContext';
import { BrandLogo } from './ornaments/BrandLogo';
import { buildWhatsappUrl, formatGeneralWhatsappMessage, trackAnalyticsEvent } from '@/lib/whatsapp';

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { bootstrap } = useBrand();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);

  const settings = bootstrap.settings;
  const wa = bootstrap.whatsapp;
  const categories = bootstrap.categories || [];
  const announcement = bootstrap.homepage_sections?.announcement;
  const generalWaUrl = buildWhatsappUrl(wa?.business_number, formatGeneralWhatsappMessage(wa));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    trackAnalyticsEvent({
      event_type: 'search',
      page_path: pathname || '/',
      cta_location: 'header_search',
    });
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Our Products', href: '/products', hasDropdown: true },
    { label: 'Why Us', href: '/why-us' },
    { label: 'Testimonials', href: '/testimonials' },
    { label: 'Contact', href: '/contact' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-sm">
      {/* Top Announcement Bar (#250303) */}
      <div className="bg-[#250303] text-[#FFF0D2] border-b border-[#D9A52E]/35">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          {/* Left Phone & Email */}
          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href={`tel:${(settings.phone_number || '+919876543210').replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-[#F2CF77] transition-colors"
            >
              <Phone className="w-3 h-3 text-[#D9A52E]" />
              <span>{settings.phone_number || '+91 98765 43210'}</span>
            </a>
            <span className="hidden sm:inline text-[#D9A52E]/40">|</span>
            <a
              href={`mailto:${settings.email_address || 'support@mahalakshmi.in'}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#F2CF77] transition-colors"
            >
              <Mail className="w-3 h-3 text-[#D9A52E]" />
              <span>{settings.email_address || 'support@mahalakshmi.in'}</span>
            </a>
          </div>

          {/* Center Sacred Tagline */}
          <div className="hidden md:flex items-center gap-2 font-hindi font-semibold text-[#F2CF77] tracking-wider">
            <span>||</span>
            <span>{settings.brand_tagline || announcement?.hindi_title || 'शुद्धता • सुगंध • दिव्यता'}</span>
            <span>||</span>
          </div>

          {/* Right Socials + Direct WhatsApp Shortcut (Replaces e-commerce Track Order) */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-[#F2CF77]">
              {settings.instagram_url && (
                <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-white transition-colors">
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-white transition-colors">
                  <Facebook className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.youtube_url && (
                <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-white transition-colors">
                  <Youtube className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <span className="hidden sm:inline text-[#D9A52E]/40">|</span>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent({
                  event_type: 'whatsapp_click',
                  page_path: pathname || '/',
                  cta_location: 'top_announcement_bar',
                })
              }
              className="inline-flex items-center gap-1.5 text-[#F2CF77] hover:text-white font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>{announcement?.cta_text || 'WhatsApp Enquiry'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Ivory Navigation Bar (#FFF8E9) */}
      <div className="bg-[#FFF8E9]/95 backdrop-blur-md border-b border-[#D9A52E]/45">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-3">
          {/* Logo */}
          <BrandLogo
            variant="light"
            compact
            logoUrl={settings.logo_url}
            hindiName="महा लक्ष्मी"
            subHindi="दिवाइन फ्रेग्रन्स"
          />

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const active = isActive(item.href);
              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setProductsDropdownOpen(true)}
                    onMouseLeave={() => setProductsDropdownOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all ${
                        active
                          ? 'bg-[#E5BD67] text-[#250303] shadow-sm'
                          : 'text-[#3B0505] hover:bg-[#FFF0D2] hover:text-[#570909]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </Link>

                    {productsDropdownOpen && (
                      <div className="absolute left-0 top-full pt-2 w-60 z-50">
                        <div className="bg-[#FFF8E9] border border-[#D9A52E]/60 rounded-2xl shadow-xl p-2">
                          <Link
                            href="/products"
                            onClick={() => setProductsDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-[#3B0505] hover:bg-[#FFF0D2]"
                          >
                            <Sparkles className="w-4 h-4 text-[#D9A52E]" />
                            <span>All Fragrances</span>
                          </Link>
                          <div className="my-1 border-t border-[#D9A52E]/25" />
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/products?category=${cat.slug}`}
                              onClick={() => setProductsDropdownOpen(false)}
                              className="block px-3 py-2 rounded-xl text-sm text-[#3B0505] hover:bg-[#FFF0D2] hover:text-[#570909] transition-colors"
                            >
                              <span className="font-medium">{cat.name}</span>
                              {cat.name_hindi && (
                                <span className="block text-[11px] font-hindi text-[#7A5117]">{cat.name_hindi}</span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#E5BD67] text-[#250303] shadow-sm'
                      : 'text-[#3B0505] hover:bg-[#FFF0D2] hover:text-[#570909]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Search & Direct WhatsApp CTA (Strictly NO Cart / Checkout Icons) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-44 xl:w-52 pl-3.5 pr-9 py-1.5 rounded-full text-xs sm:text-sm bg-[#FFF0D2]/80 border border-[#D9A52E]/50 text-[#3B0505] placeholder:text-[#7A5117]/70 focus:outline-none focus:border-[#570909] focus:bg-white transition-all"
              />
              <button
                type="submit"
                aria-label="Submit product search"
                className="absolute right-2.5 text-[#570909] hover:text-[#D9A52E] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent({
                  event_type: 'whatsapp_click',
                  page_path: pathname || '/',
                  cta_location: 'header_cta',
                })
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold btn-maroon-luxury"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#F2CF77]" />
              <span>Enquire Now</span>
            </a>

            <Link
              href="/admin/login"
              title="Admin Panel Login"
              aria-label="Admin Panel Login"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full btn-gold-luxury shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[#250303]" />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-xl border border-[#D9A52E]/50 bg-[#FFF0D2] text-[#3B0505]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#D9A52E]/40 bg-[#FFF8E9] px-4 py-4 space-y-3 shadow-lg">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search fragrances..."
                className="w-full pl-4 pr-10 py-2.5 rounded-full text-sm bg-[#FFF0D2] border border-[#D9A52E]/55 text-[#3B0505] focus:outline-none"
              />
              <button type="submit" aria-label="Search" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#570909]">
                <Search className="w-4 h-4" />
              </button>
            </form>

            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive(item.href)
                      ? 'bg-[#E5BD67] text-[#250303]'
                      : 'text-[#3B0505] hover:bg-[#FFF0D2]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent({
                  event_type: 'whatsapp_click',
                  page_path: pathname || '/',
                  cta_location: 'mobile_drawer_cta',
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-bold btn-gold-luxury"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
