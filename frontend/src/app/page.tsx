import Hero             from "@/components/Hero";
import Categories       from "@/components/Categories";
import FeaturedProducts from "@/components/FeaturedProducts";
import CollectionBanner from "@/components/CollectionBanner";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Categories />
      <FeaturedProducts />
      <CollectionBanner />
    </main>
  );
}