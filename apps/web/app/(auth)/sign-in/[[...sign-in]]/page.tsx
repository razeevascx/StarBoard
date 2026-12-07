import type { Metadata } from "next";
import { Suspense } from "react";
import { authAppearance } from "@/lib/auth-appearance";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign in | StartBoard",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-label="Loading sign-in form"
          className="min-h-[32rem] w-full animate-pulse rounded-lg bg-ctp-surface0/30"
        >
          <span className="sr-only">Loading sign-in form</span>
        </div>
      }
    >
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        appearance={authAppearance}
      />
    </Suspense>
  );
}
