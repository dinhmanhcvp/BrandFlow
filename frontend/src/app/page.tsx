import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import MetricsBanner from '@/components/landing/MetricsBanner';
import ServicesBento from '@/components/landing/ServicesBento';
import PricingSection from '@/components/landing/PricingSection';
import Footer from '@/components/landing/Footer';
import EbookLeadMagnet from '@/components/landing/EbookLeadMagnet';
import ProductTour from '@/components/landing/ProductTour';
import HowItWorks from '@/components/landing/HowItWorks';
import MathEngineSection from '@/components/landing/MathEngineSection';
import FinalCta from '@/components/landing/FinalCta';
import TeaHero from '@/components/landing/tea/TeaHero';
import TeaStory from '@/components/landing/tea/TeaStory';
import TeaNumbers from '@/components/landing/tea/TeaNumbers';
import TeaRegions from '@/components/landing/tea/TeaRegions';
import TeaCraft from '@/components/landing/tea/TeaCraft';
import TeaGrades from '@/components/landing/tea/TeaGrades';
import TeaSeasons from '@/components/landing/tea/TeaSeasons';
import TeaMaterials from '@/components/landing/tea/TeaMaterials';
import { IS_TEA } from '@/lib/siteVariant';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-transparent selection:bg-cyan-500/30 selection:text-cyan-50">
      <Navbar />

      <main>
        {/* Bản Thái Nguyên: mở bằng câu chuyện hộ chè trước khi vào tính năng */}
        {IS_TEA ? <><TeaHero /><TeaNumbers /><TeaRegions /><TeaCraft /><TeaGrades /><TeaMaterials /><TeaSeasons /><TeaStory /></> : <HeroSection />}
        <MetricsBanner />

        {IS_TEA ? (
          <>
            <EbookLeadMagnet />
            <ServicesBento />
            <MathEngineSection />
          </>
        ) : (
          /* Web chính: sản phẩm thật → quy trình → trợ lý → Math Engine → tài liệu → giá → kêu gọi */
          <>
            <ProductTour />
            <HowItWorks />
            <ServicesBento />
            <MathEngineSection />
            <EbookLeadMagnet />
          </>
        )}

        <PricingSection />
        {!IS_TEA && <FinalCta />}
      </main>

      <Footer />
    </div>
  );
}
