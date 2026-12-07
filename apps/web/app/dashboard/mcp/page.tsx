import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { McpConnectDocs } from "@/components/dashboard/McpConnectDocs";
import { SectionHeading } from "@/components/SectionHeading";
import { mcpAuthOptions, productionResource } from "@/lib/mcp";

export const metadata: Metadata = {
  title: "MCP | StartBoard",
  robots: { index: false, follow: false },
};

export default function DashboardMcpPage() {
  return (
    <Suspense fallback={<div role="status" className="py-12 text-center text-sm text-ctp-subtext0">Loading MCP connection details…</div>}>
      <DashboardMcpContent />
    </Suspense>
  );
}

async function DashboardMcpContent() {
  await auth.protect();

  const productionEndpointUrl = productionResource;
  const localEndpointUrl =
    ["localhost", "127.0.0.1", "[::1]"].includes(new URL(mcpAuthOptions.resourceUrl).hostname)
      ? mcpAuthOptions.resourceUrl
      : undefined;

  return (
    <>
      <SectionHeading
          as="h1"
        id="mcp-title"
        title="MCP"
        description="Connect AI assistants to your StartBoard bookmarks, collections, and trash over OAuth."
      />
      <McpConnectDocs
        endpointUrl={productionEndpointUrl}
        localEndpointUrl={localEndpointUrl}
        isConfigured={Boolean(mcpAuthOptions)}
      />
    </>
  );
}
