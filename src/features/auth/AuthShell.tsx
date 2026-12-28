import Image from "next/image";
import type { ReactNode } from "react";
/** Shared layout for Login, Sign up and Forgot password. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth__visual">
        <Image src="/images/karachi-skyline-hero.webp" alt="" fill priority sizes="(max-width: 900px) 100vw, 50vw" />
        <div className="auth__veil" />
      </div>
      <div className="auth__panel">{children}</div>
    </div>
  );
}
