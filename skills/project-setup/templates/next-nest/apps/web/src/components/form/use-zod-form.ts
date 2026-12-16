import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldValues, type UseFormProps, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';

type ZodFormSchema = z.ZodType<FieldValues, FieldValues>;

/**
 * useForm validado con un schema de Zod (idealmente el mismo Body schema de @repo/shared
 * que valida la API). handleSubmit recibe los datos ya parseados.
 */
export function useZodForm<S extends ZodFormSchema>(
  schema: S,
  options?: Omit<UseFormProps<z.input<S>, unknown, z.output<S>>, 'resolver'>,
): UseFormReturn<z.input<S>, unknown, z.output<S>> {
  return useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    ...options,
  });
}
