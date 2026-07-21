"use client";

import MappingForm from "@/components/manage-data-points/mappingForm/MappingForm";
import { useParams } from "next/navigation";

/** Read-only view of a data-point mapping; the id comes from the route. */
export default function ViewMappingPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return <MappingForm mode="view" mappingId={id} />;
}
