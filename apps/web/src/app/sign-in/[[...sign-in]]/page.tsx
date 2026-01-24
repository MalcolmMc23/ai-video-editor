import { SignIn } from "@clerk/nextjs";

import PageLayout from "@/components/PageLayout";

export default function SignInPage() {
  return (
    <PageLayout
      title="Welcome back"
      subtitle="Sign in to manage your AniMate subscription."
    >
      <div className="flex justify-center">
        <SignIn routing="path" path="/sign-in" afterSignInUrl="/app" />
      </div>
    </PageLayout>
  );
}
