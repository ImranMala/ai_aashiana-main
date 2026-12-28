"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import logo from "@/app/icon.png";

/** Uses src/app/logo.png. If your file lives elsewhere, change the import path above. */

/** Logo shown inside the chat circles. Falls back to a sparkle icon if the image can't load. */
export function BrandMark({ size = 20 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Sparkles size={size} aria-hidden="true" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="cw-logo" src={logo.src} alt="" draggable={false} onError={() => setFailed(true)} />;
}