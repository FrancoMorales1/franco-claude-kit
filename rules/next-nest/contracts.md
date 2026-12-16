# Contratos de la API (obligatorio)

Todo dato que entra o sale de un endpoint se valida con un schema Zod de `@repo/shared`.

1. **Definir primero el contrato** en `packages/shared/src/contracts/<recurso>.contract.ts` y exportarlo desde `src/index.ts`.
   Nombres: `<Recurso><Acción?><Body|Query|Params|Response>Schema` → `UserCreateBodySchema`, `UserResponseSchema`.
   Tipos con `z.infer`: `export type UserResponse = z.infer<typeof UserResponseSchema>`.
2. **Test del contrato** en `<recurso>.contract.spec.ts` (qué acepta, qué rechaza).
3. **Endpoint** en Nest:
   ```ts
   @Post()
   @Returns(UserResponseSchema, 201)
   create(@Body({ schema: UserCreateBodySchema }) body: UserCreateBody): Promise<UserResponse> { ... }
   ```
   - Entrada: `@Body`, `@Query` y `@Param` siempre con `{ schema }`. `@Req()` está prohibido. Para datos del request (usuario autenticado, etc.) usar un decorador propio con `createParamDecorator`.
   - Salida: `@Returns(schema, status?)` de `src/common/returns.decorator.ts` en cada método. Valida la respuesta y la documenta en OpenAPI. No usar `@SerializeOptions` suelto: el endpoint queda sin documentar y `test/app.spec.ts` falla.
   - Los schemas de respuesta son una **lista blanca**: usar `z.object` (descarta lo no declarado), nunca `z.looseObject` ni `.passthrough()`. Así un campo interno (hash de contraseña, metadata del driver) no puede salir de la API.
   - Las listas se devuelven envueltas en un objeto (`{ items: [...] }`). Si se devuelve un array suelto, el serializer valida cada elemento por separado, y los valores primitivos no se validan.
4. **Web**: consumir con `apiGet`/`apiPost` de `apps/web/src/lib/api-client.ts`, pasando los mismos schemas. Nunca `fetch` directo a la API.

`apps/api/test/contract-coverage.spec.ts` recorre todos los controllers y falla si algún endpoint no declara schema de entrada o de salida, usa `@Req()`, o usa un schema que no se exporta desde `@repo/shared`. Ese test no se modifica sin permiso explícito.
