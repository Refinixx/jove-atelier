import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import Logo from "@/components/Logo";

export default function RootNotFound() {
  return (
    <main className="hero-wine grain relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 text-center text-cream">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/10" />
      <div className="bg-dots pointer-events-none absolute left-0 top-0 h-56 w-64 opacity-35" />
      <div className="relative z-10 flex max-w-xl flex-col items-center">
        <Logo variant="light" className="text-[42px]" />
        <p className="mt-9 font-display text-[84px] font-bold leading-none tracking-[-0.06em] text-sun">404</p>
        <h1 className="mt-4 font-display text-[34px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-[44px]">
          This bow came untied.{" "}
          <span className="font-serif-accent font-normal text-sun">Let&apos;s find your way back.</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75">
          The page you&apos;re looking for may have moved or never existed. The good gifts are still right this way.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-sun !px-6 !py-4">
            Back to home <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/shop" className="btn btn-glass !px-6 !py-4">
            <Gift className="h-4 w-4" /> Shop all gifts
          </Link>
        </div>
      </div>
    </main>
  );
}
