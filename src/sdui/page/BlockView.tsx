import { useMemo } from "react";

import { LoadBoundary } from "@/components/LoadBoundary";
import { BlockError } from "@/sdui/blocks/BlockError";
import { renderBlock } from "@/sdui/blocks/blockRegistry";

interface BlockViewProps {
  block: unknown;
}

export function BlockView({ block }: BlockViewProps) {
  const rendering = useMemo(() => renderBlock(block), [block]);
  if (!rendering.ok) {
    return <BlockError message={rendering.error} />;
  }

  return (
    <LoadBoundary errorMessage="This content could not be loaded.">
      {rendering.value}
    </LoadBoundary>
  );
}
