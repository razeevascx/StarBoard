import type { Metadata } from "next";
import { Suspense } from "react";
import { authAppearance } from "@/lib/auth-appearance";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign up | StartBoard",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-label="Loading sign-up form"
          className="min-h-[32rem] w-full animate-pulse rounded-lg bg-ctp-surface0/30"
        >
          <span className="sr-only">Loading sign-up form</span>
        </div>
      }
    >
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        appearance={authAppearance}
      />
    </Suspense>
  );
}
