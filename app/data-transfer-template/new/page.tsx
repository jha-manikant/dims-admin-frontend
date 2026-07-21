"use client";

import TemplateWizard from "@/components/data-transfer-template/TemplateWizard";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

/**
 * Create a template. `?copyFrom=<id>` prefills the wizard from an existing
 * template as a new, unsaved "(Copy)".
 */
function NewTemplate() {
  const searchParams = useSearchParams();
  const copyFrom = searchParams.get("copyFrom") ?? undefined;

  return <TemplateWizard mode="new" copyFromId={copyFrom} />;
}

export default function NewTemplatePage() {
  // `useSearchParams` needs a Suspense boundary in the app router.
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
        </div>
      }
    >
      <NewTemplate />
    </Suspense>
  );
}
