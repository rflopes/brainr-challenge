import type { ReactElement } from 'react';
import { z } from 'zod';
import { registerBlockType, type RegisteredBlockType } from '@/sdui/blocks/blockType';
import { formBlock } from '@/sdui/blocks/formBlock';
import { headingBlock } from '@/sdui/blocks/headingBlock';
import { noticeBlock } from '@/sdui/blocks/noticeBlock';
import { ownValue } from '@/utils/ownValue';
import type { Result } from '@/utils/result';

const blockTypes: Record<string, RegisteredBlockType> = {
  heading: registerBlockType(headingBlock),
  notice: registerBlockType(noticeBlock),
  form: registerBlockType(formBlock),
};

const blockEnvelopeSchema = z.looseObject({ type: z.string() });

export function renderBlock(block: unknown): Result<ReactElement> {
  const envelope = blockEnvelopeSchema.safeParse(block);
  if (!envelope.success) return { ok: false, error: `Invalid Block: ${z.prettifyError(envelope.error)}` };
  const blockType = ownValue(blockTypes, envelope.data.type);
  if (!blockType) return { ok: false, error: `Unsupported component: ${envelope.data.type}` };
  return blockType(envelope.data);
}
