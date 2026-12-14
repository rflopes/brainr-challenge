import { BlockView } from '@/sdui/page/BlockView';
import { usePageDefinition } from '@/sdui/page/pageDefinition';

interface ScreenPageProps {
  screenId: string;
}

export function ScreenPage({ screenId }: ScreenPageProps) {
  const { blocks } = usePageDefinition(screenId);
  return (
    <div className="page">
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </div>
  );
}
