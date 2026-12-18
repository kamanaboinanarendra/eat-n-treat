"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface AdminLoginFormProps {
  authConfigured: boolean;
}

export function AdminLoginForm({ authConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Invalid credentials");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111111] p-7 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <span className="inline-flex items-center gap-1 rounded-full border border-[#FFD400]/30 bg-[#FFD400]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFD400]">
            <Lock className="h-3 w-3" />
            Admin
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-extrabold text-white">
          Kitchen & Store Admin
        </h1>
        <p className="mt-1 text-sm text-[#BDBDBD]">
          Sign in with your configured administrator credentials.
        </p>

        {!authConfigured && (
          <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
            Admin authentication is not yet configured in environment variables.
            Set <code className="font-mono text-[#FFD400]">AUTH_SECRET</code>,{" "}
            <code className="font-mono text-[#FFD400]">ADMIN_EMAIL</code>, and{" "}
            <code className="font-mono text-[#FFD400]">ADMIN_PASSWORD_HASH</code>{" "}
            in <code className="font-mono">.env</code>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@eatntreat.example"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#050505] px-4 text-sm text-white placeholder-[#BDBDBD]/40 focus:border-[#FFD400] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#050505] px-4 text-sm text-white placeholder-[#BDBDBD]/40 focus:border-[#FFD400] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !authConfigured}
            data-testid="admin-login-submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFD400] text-sm font-extrabold text-[#050505] transition-colors hover:bg-[#FFC000] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BDBDBD] hover:text-[#FFD400]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
