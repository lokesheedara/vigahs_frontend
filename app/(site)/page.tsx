import { ClientsBand } from "@/components/site/home/clients-band";
import { ClosingCta } from "@/components/site/home/closing-cta";
import { Hero } from "@/components/site/home/hero";
import { LoadTestProcess } from "@/components/site/home/load-test-process";
import { ServicesBento } from "@/components/site/home/services-bento";
import { YardPreview } from "@/components/site/yard/yard-preview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <YardPreview />
      <ServicesBento />
      <LoadTestProcess />
      <ClientsBand />
      <ClosingCta />
    </>
  );
}
