import { HeroNavbar } from "@/components/hero/HeroNavbar";
import { HeroContent } from "@/components/hero/HeroContent";
import { AssetNetwork } from "@/components/hero/AssetNetwork";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#050908] selection:bg-[#4de3b1]/30">
      {/* Subtle Technical Grid Background */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.03] [background-image:linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] [background-size:64px_64px]" />

      <HeroNavbar />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center px-6 pt-24 lg:flex-row lg:items-stretch lg:justify-between lg:px-8 lg:pt-0">
        
        {/* Left Column - Content (45%) */}
        <div className="flex w-full flex-col justify-center py-12 lg:w-[45%] lg:py-0">
          <HeroContent />
        </div>

        {/* Right Column - Visualization (55%) */}
        <div className="flex w-full items-center justify-center lg:w-[55%]">
          <div className="w-full max-w-[600px] scale-75 sm:scale-90 lg:scale-90 xl:scale-100 origin-center">
            <AssetNetwork />
          </div>
        </div>
      </div>
    </main>
  );
}
