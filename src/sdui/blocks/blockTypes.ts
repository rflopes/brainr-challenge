import type { ReactElement } from 'react';
import { z } from 'zod';
import { registerBlockType, type RegisteredBlockType } from '@/sdui/blocks/blockType';
import { formBlock } from '@/sdui/blocks/formBlock';
import { headingBlock } from '@/sdui/blocks/headingBlock';
import { noticeBlock } from '@/sdui/blocks/noticeBlock';
import { ownValue } from '@/utils/ownValue';
import { parseResult, type Result } from '@/utils/result';

const blockTypes: Record<string, RegisteredBlockType> = {
  heading: registerBlockType(headingBlock),
  notice: registerBlockType(noticeBlock),
  form: registerBlockType(formBlock),
};

const blockEnvelopeSchema = z.looseObject({ type: z.string() });

export function renderBlock(block: unknown): Result<ReactElement> {
  const envelope = parseResult(blockEnvelopeSchema, block, 'Invalid Block');
  if (!envelope.ok) return envelope;
  const blockType = ownValue(blockTypes, envelope.value.type);
  if (!blockType) return { ok: false, error: `Unsupported component: ${envelope.value.type}` };
  return blockType(envelope.value);
}
