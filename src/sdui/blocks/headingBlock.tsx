import { z } from "zod";

import type { BlockType } from "@/sdui/blocks/blockType";

const propsSchema = z.strictObject({
  type: z.literal("heading"),
  text: z.string().min(1),
});

type HeadingBlockProps = z.infer<typeof propsSchema>;

function HeadingBlock({ text }: HeadingBlockProps) {
  return <h2>{text}</h2>;
}

export const headingBlock: BlockType<HeadingBlockProps> = {
  propsSchema,
  component: HeadingBlock,
};
