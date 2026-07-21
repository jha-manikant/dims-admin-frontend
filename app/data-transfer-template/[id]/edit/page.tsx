"use client";

import TemplateWizard from "@/components/data-transfer-template/TemplateWizard";
import { useParams } from "next/navigation";

/** Edit an existing template (or resume a draft); the id comes from the route. */
export default function EditTemplatePage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return <TemplateWizard mode="edit" templateId={id} />;
}
