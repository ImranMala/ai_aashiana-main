
import type { Metadata } from "next";
import { AccessGate } from "@/components/layout/AccessGate";
import { DashboardView } from "@/features/dashboard/DashboardView";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; notice?: string }>;
}) {
  const { tab, notice } = await searchParams;

  return (
    <AccessGate
      nextPath="/dashboard"
      what="Your dashboard is personal to your account."
    >
      <DashboardView initialTab={tab} notice={notice} />
    </AccessGate>
  );
}
