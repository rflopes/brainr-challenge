import { useMemo } from "react";
import { z } from "zod";

import { apiPathSchema } from "@/api/apiPath";
import { BlockError } from "@/sdui/blocks/BlockError";
import type { BlockType } from "@/sdui/blocks/blockType";
import { prepareFields } from "@/sdui/fields/fieldRegistry";
import { RecordForm } from "@/sdui/recordForm/RecordForm";
import { ERROR_FORMATS } from "@/sdui/submission/errorFormats";

const propsSchema = z.strictObject({
  type: z.literal("form"),
  submit: z.strictObject({
    endpoint: apiPathSchema,
    method: z.literal("POST"),
    errorFormat: z.enum(ERROR_FORMATS),
  }),
  fields: z.array(z.unknown()).min(1),
});

type FormBlockProps = z.infer<typeof propsSchema>;

function FormBlock({ submit, fields }: FormBlockProps) {
  const preparation = useMemo(() => prepareFields(fields), [fields]);
  if (!preparation.ok) {
    return <BlockError message={preparation.error} />;
  }

  // react-hook-form reads its default values only once: a changed definition gets a fresh form.
  const definitionKey = JSON.stringify(fields);
  return (
    <RecordForm
      key={definitionKey}
      submit={submit}
      fields={preparation.value}
    />
  );
}

export const formBlock: BlockType<FormBlockProps> = {
  propsSchema,
  component: FormBlock,
};
