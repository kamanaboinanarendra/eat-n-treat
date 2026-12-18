import type { Metadata } from "next";
import React from "react";
import { AdminDashboardClient } from "@/components/Admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/Admin/AdminLoginForm";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginForm authConfigured={isAdminAuthConfigured()} />;
  }

  return <AdminDashboardClient adminEmail={session.email} />;
}
