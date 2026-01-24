import { SignUp } from "@clerk/nextjs";

import PageLayout from "@/components/PageLayout";

export default function SignUpPage() {
  return (
    <PageLayout
      title="Create your account"
      subtitle="Start your AniMate subscription in minutes."
    >
      <div className="flex justify-center">
        <SignUp routing="path" path="/sign-up" afterSignUpUrl="/app" />
      </div>
    </PageLayout>
  );
}
