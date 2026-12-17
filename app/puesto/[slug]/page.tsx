import React from "react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { CaseraStorefrontView } from "@/app/components/CaseraStorefrontView";

export default function PuestoCaseraPage({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />
      <CaseraStorefrontView caseraSlug={decodeURIComponent(params.slug || "")} />
    </div>
  );
}
