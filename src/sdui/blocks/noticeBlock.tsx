import { z } from "zod";

import type { BlockType } from "@/sdui/blocks/blockType";

const propsSchema = z.strictObject({
  type: z.literal("notice"),
  text: z.string().min(1),
});

type NoticeBlockProps = z.infer<typeof propsSchema>;

function NoticeBlock({ text }: NoticeBlockProps) {
  return (
    <div role="note" className="card notice">
      <p>{text}</p>
    </div>
  );
}

export const noticeBlock: BlockType<NoticeBlockProps> = {
  propsSchema,
  component: NoticeBlock,
};
