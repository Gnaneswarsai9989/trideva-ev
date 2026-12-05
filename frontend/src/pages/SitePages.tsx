import { useI18n } from "@/i18n";
import Hero from "@/components/sections/Hero";
import Products from "@/components/sections/Products";
import Technology from "@/components/sections/Technology";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import { Compare, Dealers, FaqList, Film, Gallery, Testimonials } from "@/components/sections/More";
import ScrollStory, { FeatureMarquee } from "@/components/sections/ScrollStory";
import { PageHero } from "@/components/sections/shared";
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
      <PageHero title={t("Find your ride.")} lead={t("Two electric scooters, six colours each. Pick a colour, compare the details and book a test ride.")} image={photo("frosted-royal-blue-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Frosted Royal Blue") })} tint="#16338f" />
      <Products />
      <Compare />
    </>
  );
}

export function TechnologyPage() {
  const { t } = useI18n();
  usePageTitle("Technology");
  return (
    <>
      <PageHero title={t("Smart where it counts.")} lead={t("The features that make every ride easier, safer and more comfortable.")} image={photo("matte-blue-green-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Matte Blue Green") })} tint="#0f6f69" />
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
      <PageHero title={t("Gallery")} lead={t("Every angle, every colour, every detail.")} image={photo("fiery-burgundy-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Fiery Burgundy") })} tint="#8a1f33" />
      <Gallery />
    </>
  );
}

export function AboutPage() {
  const { t } = useI18n();
  usePageTitle("About");
  return (
    <>
      <PageHero title={t("About Trideva")} lead={t("An electric mobility company from Nellore, Andhra Pradesh, with a global outlook.")} image={photo("coffee-brown-1")} imageAlt={t("Trideva scooter in {color}", { color: t("Coffee Brown") })} tint="#8a5a33" />
      <About />
      <Testimonials />
    </>
  );
}

export function DealersPage() {
  const { t } = useI18n();
  usePageTitle("Dealers");
  return (
    <>
      <PageHero title={t("Dealers")} lead={t("Find a Trideva dealer near you, or bring the brand to your own city.")} image={photo("haze-blue-2")} imageAlt={t("Trideva scooter in {color}", { color: t("Haze Blue") })} tint="#4f7fb5" />
      <Dealers />
    </>
  );
}

export function B2BPage() {
  const { t } = useI18n();
  usePageTitle("B2B");
  return (
    <>
      <PageHero title={t("Trideva for business.")} lead={t("Fleet orders, corporate mobility, distribution and battery supply, direct from the maker.")} image={photo("new-royal-blue-2")} imageAlt={t("Trideva scooter in {color}", { color: t("New Royal Blue") })} tint="#16338f" />
      <B2B />
    </>
  );
}

export function BatteriesPage() {
  const { t } = useI18n();
  usePageTitle("Batteries");
  return (
    <>
      <PageHero title={t("Lithium-ion batteries.")} lead={t("We manufacture lithium-ion battery packs from 1.2 kWh to 6 kWh, for our scooters and for your business.")} tint="#0f6f69" />
      <Batteries />
    </>
  );
}

export function ContactPage() {
  const { t } = useI18n();
  usePageTitle("Contact");
  return (
    <>
      <PageHero title={t("Let's talk.")} lead={t("Questions about a model, a dealership or service? Send us a message or call.")} />
      <Contact />
      <FaqList />
    </>
  );
}
