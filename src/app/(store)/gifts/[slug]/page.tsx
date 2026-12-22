import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/store/ProductDetail";
import { SITE } from "@/lib/brand";
import { getCatalogProduct, getRelatedCatalogProducts, listCatalog } from "@/lib/catalog";
import { getProductReviews } from "@/lib/review-service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = getCatalogProduct(slug);
  if (!product) return { title: "Gift not found" };
  const description = `${product.shortDescription} Hand-wrapped in Port Harcourt and delivered nationwide.`;
  return {
    title: { absolute: `${product.name} · Jové Atelier` },
    description,
    alternates: { canonical: `/gifts/${product.slug}` },
    openGraph: {
      title: `${product.name} · Jové Atelier`,
      description,
      type: "website",
      url: `${SITE.url}/gifts/${product.slug}`,
      images: [{ url: product.image, width: 819, height: 1024, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} · Jové Atelier`,
      description,
      images: [product.image],
    },
  };
}

export default async function GiftPage({ params }: Params) {
  const { slug } = await params;
  const product = getCatalogProduct(slug);
  if (!product) notFound();

  const catalog = listCatalog();
  const reviews = getProductReviews(product.slug);
  const related = getRelatedCatalogProducts(catalog, product, 4);
  const reviewProducts = catalog.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    image: item.image,
    price: item.price,
  }));

  const productUrl = `${SITE.url}/gifts/${product.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${productUrl}#product`,
        name: product.name,
        description: product.shortDescription,
        image: product.gallery.map((image) => `${SITE.url}${image}`),
        sku: product.id,
        category: product.category,
        brand: { "@type": "Brand", name: SITE.name },
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "NGN",
          price: product.price,
          availability: "https://schema.org/InStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: SITE.name },
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
          bestRating: 5,
          worstRating: 1,
        },
        review: reviews.slice(0, 6).map((review) => ({
          "@type": "Review",
          author: { "@type": "Person", name: review.author },
          datePublished: review.date.slice(0, 10),
          name: review.title,
          reviewBody: review.quote,
          reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "All gifts", item: `${SITE.url}/shop` },
          { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductDetail key={product.id} product={product} related={related} reviews={reviews} products={reviewProducts} />
    </>
  );
}
