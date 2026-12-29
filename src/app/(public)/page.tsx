import { Navbar } from "@/features/home/components/Navbar";
import { Hero } from "@/features/home/components/Hero";
import { Features } from "@/features/home/components/Features";
import { PropertyTypes } from "@/features/home/components/PropertyTypes";
import { HowItWorks } from "@/features/home/components/HowItWorks";
import { CtaBanner } from "@/features/home/components/CtaBanner";
import { Footer } from "@/features/home/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <div className="sheet">
        <Hero />
        <Features />
        <PropertyTypes />
        <HowItWorks />
        <CtaBanner />
      </div>
      <Footer />
    </>
  );
}
