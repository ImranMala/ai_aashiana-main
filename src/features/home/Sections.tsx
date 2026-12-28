
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bot, Building2, Calculator, GitCompareArrows, MapPinned, Scale, Search, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TOOLS } from "@/data/site";
import { AREAS } from "@/data/areas";
import { OpenChatCard } from "./OpenChatCard";

import "./approach.css";

const TOOL_ICONS = {
  Scale,
  MapPinned,
  GitCompare: GitCompareArrows,
  TrendingUp,
  Calculator,
  MessageCircle: Bot,
  Building2,
  Search,
} as const;

export function Approach() {
  return (
    <section className="section approach-section">
      <div className="wrap approach-wrap">
        <div className="approach-content">
          <span className="approach-tag">THE AASHIANA APPROACH</span>

          <h2 className="approach-heading">
            We read Karachi’s streets,
            <span> not just its listings.</span>
          </h2>

          <p className="approach-description">
            Every verdict comes with its reasons, so you can
            negotiate with evidence and make smarter property
            decisions with confidence.
          </p>

          <div className="approach-button">
            <Button href="/price-check">
              Try a price check
            </Button>
          </div>
        </div>

        <div className="approach-image-card">
          <Image
            className="approach-image"
            src="/images/dha-modern-villa.webp"
            alt="Modern white villa with landscaped garden at dusk"
            width={800}
            height={600}
            loading="eager"
            sizes="(max-width: 900px) 100vw, 45vw"
          />

          <div className="approach-image-overlay">
            <span>SMARTER PROPERTY DECISIONS</span>
            <h3>Know the value. Understand the location.</h3>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Tools() {
  return (
    <section className="section tools-section">
      <div className="wrap">

        <div className="section-heading">
          <span className="approach-tag">INTELLIGENT PROPERTY TOOLS</span>

          <h2 className="approach-heading">
            Eight checks.
            <span> One explained view.</span>
          </h2>

          <p className="approach-description">
            Explore intelligent tools designed to help you
            evaluate properties, understand locations and
            make informed real estate decisions.
          </p>
        </div>

        <div className="plain-grid tools-grid">
          {TOOLS.map((t) =>
            (() => {
              const Icon = TOOL_ICONS[t.icon as keyof typeof TOOL_ICONS] ?? Building2;
              const content = <>
                <span className="tool-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.8} /></span>
                <div className="glass-card-content">
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <span className="tool-link">{t.href === "#chat" ? "Ask the assistant" : "Explore tool"}<ArrowUpRight size={15} aria-hidden="true" /></span>
                </div>
              </>;
              return t.href === "#chat" ? (
                <OpenChatCard key={t.title}>{content}</OpenChatCard>
              ) : (
                <Link key={t.href + t.title} href={t.href} className="plain-item glass-card">{content}</Link>
              );
            })()
          )}
        </div>

      </div>
    </section>
  );
}

export function Neighbourhoods() {
  return (
    <section className="section neighbourhood-section">
      <div className="wrap">

        <div className="section-heading">
          <span className="approach-tag">EXPLORE KARACHI</span>

          <h2 className="approach-heading">
            Karachi,
            <span> neighbourhood by neighbourhood.</span>
          </h2>

          <p className="approach-description">
            Discover different areas of Karachi and understand
            what makes each neighbourhood unique.
          </p>
        </div>

        <div className="hood-list">
          {AREAS.map((a) => (
            <Link
              key={a.name}
              href={`/location-score?area=${encodeURIComponent(a.name)}`}
              className="hood-item"
            >
              <span className="hood-mark" aria-hidden="true"><MapPinned size={19} strokeWidth={1.8} /></span>
              <span className="hood-name">{a.name}</span>
              <span className="hood-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="section how-section">
      <div className="wrap">

        <div className="how-card">
          <div className="how-content">
            <span className="approach-tag">SIMPLE. SMART. TRANSPARENT.</span>

            <h2 className="approach-heading">
              From listing
              <span> to verdict.</span>
            </h2>
          </div>

          <p className="approach-description">
            Enter the listing details, get a fair price range
            with clear explanations, then compare, forecast
            and decide with confidence.
          </p>
        </div>

      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="section section--tight cta-section">
      <div className="wrap">

        <div className="cta approach-cta">
          <span className="approach-tag">YOUR NEXT MOVE STARTS HERE</span>

          <h2 className="approach-heading">
            Ready to price a property
            <span> with confidence?</span>
          </h2>

          <p className="approach-description">
            Make your next real estate decision with
            intelligent insights and reliable analysis.
          </p>

          <Button href="/price-check" variant="light">
            Run a price check
          </Button>
        </div>

      </div>
    </section>
  );
}
