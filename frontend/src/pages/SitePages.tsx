import { useI18n } from "@/i18n";
import Hero from "@/components/sections/Hero";
import Products from "@/components/sections/Products";
import Technology from "@/components/sections/Technology";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import { Compare, Dealers, FaqList, Film, Gallery, Testimonials } from "@/components/sections/More";
import ScrollStory, { FeatureMarquee } from "@/components/sections/ScrollStory";
import { PageHero } from "@/components/sections/shared";
import ShowroomHero from "@/components/sections/Showroom";
import Events from "@/components/sections/Events";
import Signature from "@/components/sections/Signature";
import { B2B, Batteries } from "@/components/sections/Business";
import { usePageTitle } from "@/hooks/use-site";
import { assetUrl, cdnImage } from "@/lib/api";

const photo = (n: string) => assetUrl(cdnImage(`catalog/${n}.webp`));

export function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <FeatureMarquee />
      <Products home />
      <ScrollStory />
      <Technology home />
      <Film />
      <Gallery home />
      <About home />
      <Testimonials />
      <Dealers home />
      <FaqList />
      <Contact home />
    </>
  );
}

export function ModelsPage() {
  const { t } = useI18n();
  usePageTitle("Models");
  return (
    <>
      <PageHero variant="split" eyebrow={t("StormX and Gravix")} chips={[t("Six colours each"), t("Top speed 25 km/h"), t("48 V to 72 V")]} title={t("Find your ride.")} lead={t("Two electric scooters, six colours each. Pick a colour and compare the details.")} image={photo("frosted-royal-blue-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Frosted Royal Blue") })} tint="#16338f" />
      <Products />
      <Compare />
      <Signature />
    </>
  );
}

export function TechnologyPage() {
  const { t } = useI18n();
  usePageTitle("Technology");
  return (
    <>
      <PageHero variant="split" title={t("Smart where it counts.")} lead={t("The features that make every ride easier, safer and more comfortable.")} image={photo("matte-blue-green-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Matte Blue Green") })} tint="#0f6f69" />
      <Technology />
      <Film />
    </>
  );
}

export function GalleryPage() {
  const { t } = useI18n();
  usePageTitle("Gallery");
  return (
    <>
      <ShowroomHero
        eyebrow={t("StormX and Gravix")}
        title={t("Gallery")}
        lead={t("Every angle, every colour, every detail.")}
        items={[
          { src: photo("coffee-brown-2"), name: "Coffee Brown", hex: "#5b3a22" },
          { src: photo("haze-blue-2"), name: "Haze Blue", hex: "#6f93bd" },
          { src: photo("fiery-burgundy-2"), name: "Fiery Burgundy", hex: "#5c1420" },
          { src: photo("matte-blue-green-2"), name: "Matte Blue Green", hex: "#0f4f4b" },
          { src: photo("frosted-royal-blue-2"), name: "Frosted Royal Blue", hex: "#16338f" },
          { src: photo("new-royal-blue-2"), name: "New Royal Blue", hex: "#1436c4" },
        ]}
      />
      <Gallery />
    </>
  );
}

export function AboutPage() {
  const { t } = useI18n();
  usePageTitle("About");
  return (
    <>
      <PageHero variant="card" eyebrow={t("Nellore, Andhra Pradesh")} title={t("About Trideva")} lead={t("An electric mobility company from Nellore, Andhra Pradesh, with a global outlook.")} image={photo("coffee-brown-1")} imageAlt={t("Trideva scooter in {color}", { color: t("Coffee Brown") })} tint="#8a5a33" tint2="#d08a3c" />
      <About />
      <Signature />
      <Testimonials />
    </>
  );
}

export function DealersPage() {
  const { t } = useI18n();
  usePageTitle("Dealers");
  return (
    <>
      <PageHero variant="center" eyebrow={t("Dealerships")} title={t("Dealers")} lead={t("Find a Trideva dealer near you, or bring the brand to your own city.")} image={photo("haze-blue-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Haze Blue") })} tint="#4f7fb5" />
      <Dealers />
    </>
  );
}

export function B2BPage() {
  const { t } = useI18n();
  usePageTitle("B2B");
  return (
    <>
      <PageHero variant="card" eyebrow="B2B" chips={[t("10+ years"), t("Private label"), t("Fleets"), t("Export")]} title={t("Trideva for business.")} lead={t("Private-label electric vehicles, fleet orders, export and battery supply, from an Indian EV maker with over 10 years of experience.")} image={photo("new-royal-blue-2")} imageAlt={t("Trideva scooter in {color}", { color: t("New Royal Blue") })} tint="#16338f" />
      <B2B />
    </>
  );
}

export function BatteriesPage() {
  const { t } = useI18n();
  usePageTitle("Batteries");
  return (
    <>
      <PageHero variant="center" eyebrow={t("Made by Trideva")} chips={["1.2 – 6 kWh", t("Lithium-ion"), t("Bulk orders")]} title={t("Lithium-ion batteries.")} lead={t("We manufacture lithium-ion battery packs from 1.2 kWh to 6 kWh, for our scooters and for your business.")} tint="#0f9f6e" tint2="#19a7c4" />
      <Batteries />
    </>
  );
}

export function EventsPage() {
  const { t } = useI18n();
  usePageTitle("Events");
  return (
    <>
      <PageHero variant="center" eyebrow={t("Moments with Trideva")} title={t("Events")} lead={t("Launches, rides and celebrations from Trideva, on video.")} tint="#d6249f" tint2="#285AEB" />
      <Events />
    </>
  );
}

export function ContactPage() {
  const { t } = useI18n();
  usePageTitle("Contact");
  return (
    <>
      <PageHero variant="center" eyebrow={t("We reply within one business day")} title={t("Let's talk.")} lead={t("Questions about a model, a dealership or service? Send us a message or call.")} />
      <Contact />
      <FaqList />
    </>
  );
}
