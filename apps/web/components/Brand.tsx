import Image from "next/image";
import Link from "next/link";

export function BrandMark({ size = 32, showWordmark = true }: { size?: number; showWordmark?: boolean }) {
  return (
    <>
      <Image src="/icon.svg" alt="" width={size} height={size} className="shrink-0" />
      {showWordmark && <span className="text-base font-semibold tracking-tight text-ctp-text">StartBoard</span>}
    </>
  );
}

export function Brand({ href = "/", showWordmark = true }: { href?: string; showWordmark?: boolean }) {
  return (
    <Link href={href} aria-label="StartBoard home" className="inline-flex shrink-0 items-center gap-2.5">
      <BrandMark showWordmark={showWordmark} />
    </Link>
  );
}
