import type { Metadata } from "next";
import FaqExplorer from "@/components/store/FaqExplorer";
import { FAQS } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Answers to common questions about ordering from Jové Atelier: same-day delivery in Port Harcourt, nationwide shipping, gift notes, personalisation, corporate gifting, payment and returns.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <FaqExplorer faqs={FAQS} />
    </>
  );
}
