/**
 * Tablas de Drizzle. Cada cambio se convierte en migración con `pnpm --filter api db:generate`.
 *
 * Ejemplo:
 *   export const users = pgTable('users', {
 *     id: uuid().primaryKey().defaultRandom(),
 *     email: text().notNull().unique(),
 *     createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
 *   });
 */
export {};
