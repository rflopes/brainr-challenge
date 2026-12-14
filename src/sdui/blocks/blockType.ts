import { type ComponentType, createElement, type ReactElement } from "react";
import { z } from "zod";

import { parseResult, type Result } from "@/utils/result";

export interface BlockType<Props extends object> {
  propsSchema: z.ZodType<Props>;
  component: ComponentType<Props>;
}

export const blockEnvelopeSchema = z.looseObject({ type: z.string() });

type BlockEnvelope = z.infer<typeof blockEnvelopeSchema>;

export type RegisteredBlockType = (
  block: BlockEnvelope,
) => Result<ReactElement>;

export function registerBlockType<Props extends object>(
  blockType: BlockType<Props>,
): RegisteredBlockType {
  return (block) => {
    const props = parseResult(
      blockType.propsSchema,
      block,
      `Invalid Block "${block.type}"`,
    );
    return props.ok
      ? { ok: true, value: createElement(blockType.component, props.value) }
      : props;
  };
}
