import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";

type PageLayoutProps = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
};

export default function PageLayout({
  title,
  subtitle,
  children,
}: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-neutral-bg text-text-primary">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
        {(title || subtitle) && (
          <div className="mb-16 space-y-5 lg:mb-20">
            {title && (
              <h1 className="text-4xl font-semibold leading-tight tracking-tight text-text-primary lg:text-5xl lg:leading-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="max-w-2xl text-lg leading-relaxed text-text-secondary lg:text-xl lg:leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}
