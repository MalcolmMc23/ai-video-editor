import { SignUp } from "@clerk/nextjs";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-6 pt-12 pb-20 lg:px-8 lg:pt-16">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-medium tracking-tight text-foreground lg:text-4xl">
              Create your account
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              Start your AniMate subscription in minutes.
            </p>
          </div>
          <div className="flex justify-center">
            <SignUp 
              routing="path" 
              path="/sign-up" 
              afterSignUpUrl="/app"
              appearance={{
                elements: {
                  rootBox: "mx-auto",
                  card: "bg-card border border-border rounded-[1.75rem] shadow-sm",
                  headerTitle: "text-foreground font-medium",
                  headerSubtitle: "text-muted-foreground",
                  socialButtonsBlockButton: "border-border hover:bg-accent/10 text-foreground",
                  formButtonPrimary: "bg-accent hover:bg-[#1a5a42] text-white",
                  formFieldInput: "border-border focus:border-accent",
                  footerActionLink: "text-accent hover:text-[#1a5a42]",
                  identityPreviewText: "text-foreground",
                  identityPreviewEditButton: "text-accent hover:text-[#1a5a42]",
                },
              }}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
