import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PriceCheckView } from "@/features/price-check/PriceCheckView";

export const metadata: Metadata = {
  title: "Listing Price Check",
};

export default function PriceCheckPage() {
  return (
    <>
      <PageHeader
        title="AI Property Price Check"
        intro="Estimate your property's market value using its location, property type, size, and features."
      />

      <PriceCheckView />
    </>
  );
}