'use client';

import { HeroSection } from "@/components/HeroSection";
import Footer from "@/components/Footer";
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { isLocalhost } from '@/lib/utils';

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && isSignedIn && !isLocalhost()) {
      router.push('/waitlist');
    }
  }, [isLoaded, isSignedIn, router]);
  const navItems = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'about', label: 'About', href: '#about-section' },
    { id: 'pricing', label: 'Pricing', href: '#pricing-section' },
    { id: 'get-started-nav', label: 'Get Started', href: '/sign-up' },
  ];

  return (
    <div className="min-h-screen">
      <HeroSection
        heading="Create video demo with plain English"
        tagline="Turn scripts and assets into videos. No video editing skills required."
        buttonText="Get Started"
        buttonHref="/sign-up"
        videoUrl="/SRD1EkzoRGaw7_Gm.mp4"
        videoAutoPlay={true}
        videoLoop={true}
        navItems={navItems}
      />
      <Footer />
    </div>
  );
}
