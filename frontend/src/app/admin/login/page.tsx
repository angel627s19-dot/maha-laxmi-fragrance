'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Home,
  ShieldCheck,
  TrendingUp,
  Settings,
  X,
  CheckCircle2,
} from 'lucide-react';
import { apiFetch, setCsrfToken } from '@/lib/api';
import type { AdminUser } from '@/types';
import { LotusGlyph, CornerMandalaOverlay } from '@/components/ornaments/LotusDivider';

export default function AdminLoginPage() {
  const router = useRouter();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot / Reset Password Modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStage, setResetStage] = useState<'request' | 'reset' | 'done'>('request');
  const [resetMsg, setResetMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiFetch<{ admin: AdminUser; csrf_token: string }>('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identity: identity.trim(), password, remember }),
      });
      setCsrfToken(data.csrf_token);
      router.push('/admin/dashboard');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMsg('');
    try {
      const res = await apiFetch<{ sent: boolean; dev_reset_token?: string }>(
        '/admin/auth/forgot-password',
        { method: 'POST', body: JSON.stringify({ email: resetEmail.trim() }) }
      );
      if (res.dev_reset_token) {
        setResetToken(res.dev_reset_token);
      }
      setResetStage('reset');
      setResetMsg('Reset token prepared. Enter your new password below.');
    } catch (err: unknown) {
      setResetMsg(err instanceof Error ? err.message : 'Could not prepare reset token.');
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMsg('');
    try {
      await apiFetch('/admin/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken.trim(), password: newPassword }),
      });
      setResetStage('done');
      setResetMsg('Password updated! You can now log in.');
    } catch (err: unknown) {
      setResetMsg(err instanceof Error ? err.message : 'Password reset failed.');
    }
  };

  return (
    <div className="min-h-screen relative bg-mandala-maroon text-[#FFF8E9] flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="/images/hero-home-banner.jpg"
          alt="Temple Fragrances Backdrop"
          className="w-full h-full object-cover opacity-20"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 28% 45%, rgba(87,9,9,0.55) 0%, rgba(37,3,3,0.92) 70%, rgba(25,2,2,0.98) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* LEFT BRAND SHOWCASE (Matching Reference Image 8 + Official Brand Logo) */}
          <div className="lg:col-span-6 text-center space-y-5">
            <div className="flex justify-center">
              <div className="px-5 py-3 rounded-3xl border-2 border-[#D9A52E] bg-gradient-to-b from-[#FFFDF7] to-[#FFF0D2] shadow-[0_0_35px_rgba(217,165,46,0.38)]">
                <img src="/images/brand-logo-official.png" alt="Maha Lakshmi Official Logo" className="h-28 w-auto object-contain mx-auto" />
              </div>
            </div>

            <div>
              <p className="font-display italic text-base sm:text-lg text-[#FFF0D2]/95">
                Premium Fragrances for a Fresher &amp; Happier Life
              </p>
              <div className="flex items-center justify-center gap-3 mt-2">
                <span className="h-[1px] w-12 bg-[#D9A52E]/60" />
                <LotusGlyph className="w-8 h-5" color="#F2CF77" />
                <span className="h-[1px] w-12 bg-[#D9A52E]/60" />
              </div>
            </div>

            <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-[#D9A52E]/45 shadow-2xl">
              <img
                src="/images/showcase/garden-6-bottles.jpg"
                alt="Maha Lakshmi Swamitva Sugandh Bottles"
                className="w-full h-44 object-cover object-center"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2 text-left text-xs text-[#FFF0D2]/85">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#F2CF77] shrink-0" />
                <span>Secure Access For Admins</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#F2CF77] shrink-0" />
                <span>Manage Products &amp; Enquiries</span>
              </div>
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#F2CF77] shrink-0" />
                <span>Control Your Brand CMS</span>
              </div>
            </div>
          </div>

          {/* RIGHT CREAM ORNAMENTED LOGIN CARD */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-md bg-gradient-to-b from-[#FFFDF7] to-[#FFF0D2] text-[#250303] rounded-3xl border-2 border-[#D9A52E] p-7 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
              <CornerMandalaOverlay variant="light" />

              {/* Top Golden Padlock Shield Badge */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F2CF77] via-[#D9A52E] to-[#9B6B11] border-2 border-[#FFF8E9] shadow-xl flex items-center justify-center text-[#250303]">
                <Lock className="w-7 h-7" />
              </div>

              <div className="relative z-10 pt-6">
                <div className="text-center mb-6">
                  <h2 className="font-display text-3xl font-bold text-[#3B0505]">Admin Login</h2>
                  <p className="text-xs sm:text-sm text-[#6F4314] mt-1">
                    Welcome Back! Please login to continue
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="relative">
                    <User className="w-4 h-4 text-[#570909] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={identity}
                      onChange={(e) => setIdentity(e.target.value)}
                      placeholder="Username or Email Address"
                      aria-label="Username or Email Address"
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-[#D9A52E]/60 text-sm text-[#250303] placeholder:text-[#7A5117]/60 focus:outline-none focus:border-[#3B0505]"
                    />
                  </div>

                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#570909] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      aria-label="Password"
                      className="w-full pl-11 pr-11 py-3 rounded-xl bg-white border border-[#D9A52E]/60 text-sm text-[#250303] placeholder:text-[#7A5117]/60 focus:outline-none focus:border-[#3B0505]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#570909] hover:text-[#3B0505] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <label className="inline-flex items-center gap-2 text-[#3B0505] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="rounded border-[#D9A52E] accent-[#3B0505]"
                      />
                      <span>Remember Me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotOpen(true);
                        setResetStage('request');
                        setResetMsg('');
                      }}
                      className="font-semibold text-[#8C6112] hover:text-[#3B0505] cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-900">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl text-sm font-bold btn-maroon-luxury flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4 text-[#F2CF77]" />
                    <span>{loading ? 'Signing In...' : 'Login'}</span>
                  </button>
                </form>

                <div className="my-4 flex items-center gap-3 text-xs text-[#7A5117]">
                  <span className="flex-1 h-[1px] bg-[#D9A52E]/40" />
                  <span>or</span>
                  <span className="flex-1 h-[1px] bg-[#D9A52E]/40" />
                </div>

                <Link
                  href="/"
                  className="w-full py-2.5 rounded-xl text-sm font-semibold border border-[#D9A52E]/65 bg-[#FFFDF7] text-[#3B0505] hover:bg-[#FFF0D2] flex items-center justify-center gap-2 transition-colors"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Website</span>
                </Link>

                <div className="mt-5 p-3 rounded-xl bg-[#FFF0D2]/80 border border-[#D9A52E]/40 text-[11px] text-[#570909] text-center">
                  Default Dev Login: <strong>superadmin@mahalakshmi.in</strong> / <strong>Admin@123</strong>
                </div>

                <p className="mt-4 text-center text-[11px] text-[#6F4314]">
                  © 2026 Maha Lakshmi Divine Fragrances. All Rights Reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFF8E9] text-[#250303] max-w-md w-full rounded-2xl border-2 border-[#D9A52E] p-6 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#FFF0D2] text-[#3B0505]"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-bold text-[#3B0505] mb-2">Admin Password Reset</h3>

            {resetStage === 'request' && (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs text-[#6F4314]">
                  Enter your registered admin email to generate a secure password reset token.
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="superadmin@mahalakshmi.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold btn-maroon-luxury cursor-pointer">
                  Request Reset Token
                </button>
              </form>
            )}

            {resetStage === 'reset' && (
              <form onSubmit={handleCompleteReset} className="space-y-3">
                <p className="text-xs text-[#6F4314]">{resetMsg}</p>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Reset token"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-xs font-mono"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9A52E]/60 text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold btn-maroon-luxury cursor-pointer">
                  Save New Password
                </button>
              </form>
            )}

            {resetStage === 'done' && (
              <div className="space-y-3 text-center py-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <p className="text-sm font-semibold text-emerald-900">{resetMsg}</p>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="px-6 py-2 rounded-full text-xs font-bold btn-gold-luxury cursor-pointer"
                >
                  Return to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
