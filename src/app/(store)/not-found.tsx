import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import Logo from "@/components/Logo";

export default function StoreNotFound() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 xl:px-10">
      <div className="hero-wine grain relative isolate overflow-hidden rounded-[32px] px-6 py-16 text-center text-cream shadow-soft sm:rounded-[40px] sm:px-10 sm:py-24">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="bg-dots pointer-events-none absolute left-0 top-0 h-48 w-56 opacity-35" />
        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center">
          <Logo variant="light" className="text-[38px]" />
          <p className="mt-8 font-display text-[72px] font-bold leading-none tracking-[-0.06em] text-sun sm:text-[96px]">404</p>
          <h1 className="mt-4 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-[42px]">
            This bow came untied.{" "}
            <span className="font-serif-accent font-normal text-sun">Let&apos;s find your way back.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75">
            The page you&apos;re looking for may have moved or never existed. The good gifts are still right this way.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-sun !px-6 !py-4">
              Back to home <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/shop" className="btn btn-glass !px-6 !py-4">
              <Gift className="h-4 w-4" /> Shop all gifts
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
