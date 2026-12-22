"use client";

import Link from "next/link";
import { ArrowRight, Gift, Heart } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import { useStore } from "@/components/providers/StoreProvider";
import { PRODUCTS } from "@/lib/products";

export default function WishlistView() {
  const { wishlist, hydrated } = useStore();
  const saved = PRODUCTS.filter((product) => wishlist.includes(product.slug));

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 md:pb-24 xl:px-10">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-brand">Saved with love</p>
          <h1 className="mt-2 font-display text-[36px] font-bold leading-[0.98] tracking-[-0.05em] text-ink sm:text-[46px]">
            Your wishlist,{" "}
            <span className="font-serif-accent font-normal tracking-[-0.02em] text-brand">ready when you are.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            {saved.length > 0
              ? `${saved.length} ${saved.length === 1 ? "gift" : "gifts"} saved on this device. Tap the heart on any gift to add or remove it.`
              : "Tap the heart on any gift to keep it here for later — a little shortlist of lovely things."}
          </p>
        </div>
        <Link href="/shop" className="btn btn-light !px-5 !py-3.5 text-xs">
          Browse all gifts <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {!hydrated ? (
        <div className="mt-8 flex items-center justify-center rounded-[30px] border border-line bg-white px-6 py-20 text-sm text-muted">
          <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" /> Opening your wishlist…
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-[32px] border border-dashed border-line bg-white px-6 py-16 text-center sm:py-20">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand">
            <Heart className="h-8 w-8" />
          </span>
          <h2 className="mt-5 max-w-lg font-display text-[30px] font-bold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[36px]">
            Nothing saved{" "}
            <span className="font-serif-accent font-normal text-brand">just yet.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            Browse the collection and tap the heart on anything you&apos;d love to send (or receive). We&apos;ll keep it here on this device.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/shop" className="btn btn-primary !px-6 !py-4">
              Shop all gifts <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/build-a-box" className="btn btn-light !px-6 !py-4">
              <Gift className="h-4 w-4" /> Build your own box
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
          {saved.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 2} />
          ))}
        </div>
      )}
    </section>
  );
}
