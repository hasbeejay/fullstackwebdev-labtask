import type { ValueTransformer } from 'typeorm';

/**
 * PostgreSQL `numeric`/`decimal` columns are returned as strings by the `pg`
 * driver (to avoid floating-point precision loss). The storefront API expects
 * plain JSON numbers, so this transformer converts on the way out.
 */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | number | null) =>
    value === null || value === undefined ? value : Number(value),
};
