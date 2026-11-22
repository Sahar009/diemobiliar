import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  Hero, CategoryGrid, FeaturedProducts, WhyChooseUs,
  ClaimsCta, Services, ArticlesSection, FaqSection,
} from "@/components/homepage-sections";
import { OnlineServices } from "@/components/online-services";
import { DiscoverOffers } from "@/components/discover-offers";
import { GuideSection } from "@/components/guide-section";
import { TopicsCarousel } from "@/components/topics-carousel";
import { NearYou } from "@/components/near-you";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <OnlineServices />
        <DiscoverOffers />
        <GuideSection />
        <TopicsCarousel />
        <NearYou />
        {/* <CategoryGrid />
        <FeaturedProducts />
        <WhyChooseUs />
        <ClaimsCta />
        <Services />
        <ArticlesSection />
        <FaqSection /> */}
      </main>
      <SiteFooter />
    </>
  );
}
