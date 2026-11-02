import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, ChevronRight } from "lucide-react";
import { CtaBand } from "@/components/site/pages/cta-band";
import { ServiceArt } from "@/components/site/pages/service-art";
import { Reveal } from "@/components/site/reveal";
import { company, projects, services } from "@/content/company";

type Params = { slug: string };

/** Which project category belongs to which service, where the content has one. */
const PROJECT_CATEGORY: Record<string, string> = {
  "load-testing-services": "load-test",
  "spooling-works": "spooling-works",
};

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return { title: "Service not found" };
  return { title: service.title, description: service.summary };
}

export default async function ServiceDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const category = PROJECT_CATEGORY[service.slug];
  const related = category ? projects.filter((p) => p.category === category) : [];
  const others = services.filter((s) => s.slug !== service.slug);
  const phone = company.phones[0];

  return (
    <>
      <header className="px-4 pb-16 pt-32 sm:px-6 lg:px-10 lg:pb-20 lg:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-sm text-mist">
                <li>
                  <Link href="/services" className="transition-colors hover:text-sea focus-visible:text-sea">
                    Services
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="size-3.5" />
                </li>
                <li aria-current="page" className="text-foam/80">
                  {service.title}
                </li>
              </ol>
            </nav>
            <h1 className="mt-8 text-4xl leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
              {service.title}
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-mist sm:text-xl">{service.summary}</p>
          </div>
          <div
            aria-hidden="true"
            className="blueprint-grid relative mx-auto aspect-square w-full max-w-[22rem] overflow-hidden rounded-[2.5rem] border border-white/[0.08] bg-hull/60 p-8 lg:max-w-none"
          >
            <ServiceArt slug={service.slug} className="size-full" />
          </div>
        </div>
      </header>

      <section className="px-4 pb-20 sm:px-6 lg:px-10">
        <Reveal className="mx-auto grid max-w-7xl gap-8 border-t border-white/[0.08] pt-14 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">About this service</h2>
          <p className="max-w-3xl text-lg leading-[1.75] text-foam/80 sm:text-xl">{service.description}</p>
        </Reveal>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">What is covered</h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
            {service.capabilities.map((c) => (
              <li key={c} className="flex gap-4 bg-abyss p-6 transition-colors hover:bg-hull/70">
                <Check className="mt-1 size-4 shrink-0 text-sea" aria-hidden="true" />
                <span className="leading-relaxed text-foam/90">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="px-4 pb-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">Recent work</h2>
            <ul className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {related.map((p) => (
                <li key={p.title}>
                  {"url" in p ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-6 py-5 text-lg text-foam transition-colors hover:text-sea focus-visible:text-sea"
                    >
                      <span>{p.title}</span>
                      <span className="flex items-center gap-2 text-sm text-mist group-hover:text-sea">
                        <span className="hidden sm:inline">View on vigahs.com.sg</span>
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </span>
                    </a>
                  ) : (
                    <div className="py-5 text-lg text-foam/85">{p.title}</div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="px-4 pb-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">Other services</h2>
          <nav aria-label="Other services" className="mt-10">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-hull/40 p-5 transition-colors hover:border-sea/40 hover:bg-hull/80 focus-visible:border-sea/60"
                  >
                    <span className="font-medium text-foam">{s.title}</span>
                    <ArrowUpRight
                      className="mt-0.5 size-4 shrink-0 text-mist transition-colors group-hover:text-sea"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <CtaBand
        title="Ready to book this service?"
        body="Send us the equipment, the vessel or the lift. We reply with a free quote."
        href={`/contact?service=${service.slug}`}
        phone={{ label: "Call the yard", href: `tel:${phone.replace(/\s/g, "")}` }}
      />
    </>
  );
}
