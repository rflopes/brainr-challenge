import { BlockView } from "@/sdui/page/BlockView";
import { usePageDefinition } from "@/sdui/page/pageDefinition";

interface ScreenPageProps {
  screenId: string;
}

export function ScreenPage({ screenId }: ScreenPageProps) {
  const { blocks } = usePageDefinition(screenId);
  return (
    <div className="page">
      {blocks.map((block, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: Blocks have no id, and a new definition replaces the whole list
        <BlockView key={index} block={block} />
      ))}
    </div>
  );
}
