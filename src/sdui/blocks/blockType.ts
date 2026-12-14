import { createElement, type ComponentType, type ReactElement } from 'react';
import { z } from 'zod';
import type { Result } from '@/utils/result';

export interface BlockType<Props extends object> {
  propsSchema: z.ZodType<Props>;
  component: ComponentType<Props>;
}

export interface BlockEnvelope {
  type: string;
}

export type RegisteredBlockType = (block: BlockEnvelope) => Result<ReactElement>;

export function registerBlockType<Props extends object>(blockType: BlockType<Props>): RegisteredBlockType {
  return (block) => {
    const props = blockType.propsSchema.safeParse(block);
    if (!props.success) {
      return { ok: false, error: `Invalid Block "${block.type}": ${z.prettifyError(props.error)}` };
    }
    return { ok: true, value: createElement(blockType.component, props.data) };
  };
}
