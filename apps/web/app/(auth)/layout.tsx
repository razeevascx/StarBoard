import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoginSplit } from "@/components/hangry-ui/blocks/login-split";
import { BrandMark } from "@/components/Brand";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="min-h-dvh bg-ctp-base text-ctp-text">
      <LoginSplit
        asideBackground={
          <>
            <div className="absolute inset-0 bg-black" />
            <Image src="/auth-flower.webp" alt="" fill unoptimized sizes="50vw" className="scale-90 object-cover blur-[2px]" />
            <div className="absolute inset-0 bg-linear-to-b from-black/30 via-transparent to-black/65" />
          </>
        }
        asideFooter={
          <nav aria-label="Site links" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-ctp-subtext0">
            {[
              { label: "Home", href: "/" },
              { label: "Features", href: "/#features" },
              { label: "MCP", href: "/#mcp" },
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Terms of Service", href: "/terms" },
            ].map((link, index) => (
              <span key={link.href} className="inline-flex items-center gap-3">
                {index > 0 && <span aria-hidden="true" className="text-ctp-surface1">|</span>}
                <Link href={link.href} className="hover:text-ctp-text hover:underline underline-offset-4">{link.label}</Link>
              </span>
            ))}
          </nav>
        }
        brandTagline="A calm, customizable command center for your browser."
        brand={<BrandMark size={40} />}
        title=""
        description=""
        authContent={
          <div className="mx-auto w-full min-w-0 max-w-md">{children}</div>
        }
      />
    </main>
  );
}
