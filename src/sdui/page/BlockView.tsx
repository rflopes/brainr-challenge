import { useMemo } from 'react';
import { InvalidDataSourceError } from '@/api/dataSource';
import { LoadBoundary } from '@/components/LoadBoundary';
import { BlockError } from '@/sdui/blocks/BlockError';
import { renderBlock } from '@/sdui/blocks/blockTypes';

function renderInvalidData(error: unknown) {
  return error instanceof InvalidDataSourceError ? <BlockError message={error.message} /> : null;
}

interface BlockViewProps {
  block: unknown;
}

export function BlockView({ block }: BlockViewProps) {
  const rendering = useMemo(() => renderBlock(block), [block]);
  if (!rendering.ok) return <BlockError message={rendering.error} />;

  return (
    <LoadBoundary errorMessage="This content could not be loaded." renderPermanentError={renderInvalidData}>
      {rendering.value}
    </LoadBoundary>
  );
}
