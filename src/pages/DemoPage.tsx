import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { Navigate, useParams } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { DemoShell } from "@/demos/shared";
import { demoBySlug, inquiryForIndustry } from "@/data/demos";
import { industryBySlug } from "@/data/pages";

const demoComponents: Record<string, LazyExoticComponent<ComponentType>> = {
  remeslnici: lazy(() => import("@/demos/Remeslnici")),
  gastro: lazy(() => import("@/demos/Gastro")),
  "e-shopy": lazy(() => import("@/demos/Eshop")),
  "prezentacni-weby": lazy(() => import("@/demos/Prezentacni")),
  "realitni-makleri": lazy(() => import("@/demos/Reality")),
  autoservisy: lazy(() => import("@/demos/Autoservis")),
  "doprava-a-kuryri": lazy(() => import("@/demos/Doprava")),
  "salony-krasy": lazy(() => import("@/demos/Salon")),
  ubytovani: lazy(() => import("@/demos/Ubytovani")),
};

export function DemoPage() {
  const { slug } = useParams();
  const demo = demoBySlug(slug);
  const ind = industryBySlug(slug);
  const Demo = slug ? demoComponents[slug] : undefined;
  if (!demo || !ind || !Demo) return <Navigate to="/ukazky" replace />;

  return (
    <>
      <SEO
        rawTitle
        title={`Ukázka: ${demo.kind} | Lowkey Studio`}
        description={`Klikací ukázka webu pro obor ${ind.name}. ${demo.business} je smyšlená firma, ukázka slouží jen jako představa výsledku.`}
        ogImage={`/og/obory-${ind.slug}.png`}
        noindex
      />
      <DemoShell industry={ind.name.toLowerCase()} business={demo.business} backTo={`/obory/${ind.slug}`} inquiry={inquiryForIndustry(ind.slug)}>
        <Suspense fallback={<div className="min-h-screen" />}>
          <Demo />
        </Suspense>
      </DemoShell>
    </>
  );
}
