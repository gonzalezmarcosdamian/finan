# CLAUDE.md

## Producto
PatrimonioApp — aplicación financiera personal mobile-first (PWA).
Permite a usuarios trackear su patrimonio completo: activos, pasivos,
gastos, inversiones y colaborar en gastos compartidos con otros usuarios.
Modelo de negocio: Freemium con plan free limitado y suscripción mensual/anual via Stripe.

---

## Stack
- Next.js 14 (App Router) + TypeScript — STRICT mode activado
- Tailwind CSS + shadcn/ui para componentes
- Supabase (Auth + PostgreSQL + Realtime + Storage)
- Prisma ORM para migraciones y queries type-safe
- Stripe para Freemium (free tier + suscripción mensual/anual)
- Resend para emails transaccionales
- Web Push API para notificaciones push
- CoinGecko API (free) para precios de crypto
- Vercel para deploy
- Vitest para unit tests
- Playwright para e2e críticos

---

## Monedas soportadas
ARS, USD, Cripto (BTC, ETH).
- Siempre almacenar montos con su moneda explícita
- Nunca asumir moneda por defecto
- Tipo de cambio: manual configurable por usuario o via API externa
- Mostrar siempre el símbolo de moneda en la UI

---

## Convenciones de código
- Componentes: PascalCase en `/components`
- Hooks custom: prefijo `use` en `/hooks`
- Server Actions en `/app/actions`
- Types/interfaces en `/types` — nunca usar `any`
- Variables de entorno: siempre en `.env.local`, nunca hardcodeadas
- Commits: formato convencional en español (ver sección Versionado)

---

## Reglas de negocio críticas
- Un usuario puede pertenecer a múltiples "espacios compartidos" (household)
- Cada household tiene roles: `ADMIN`, `MEMBER`, `VIEWER`
- Las finanzas personales son SIEMPRE privadas — solo se comparten gastos del household
- Plan FREE: máx 1 household, 50 transacciones/mes, sin exportación
- Plan PREMIUM: ilimitado, exportación, alertas avanzadas, múltiples carteras
- Stripe webhooks con signature verification siempre
- Row Level Security (RLS) activado en TODAS las tablas de Supabase

---

## Seguridad — reglas no negociables
- RLS policy en cada tabla que tenga `userId`
- Nunca exponer datos de un usuario a otro sin pertenencia al mismo household
- Nunca loguear datos sensibles (montos, cuentas) en consola
- Validar permisos en Server Actions, no solo en UI
- Stripe: siempre verificar webhook signature antes de procesar eventos

---

## Testing
- Vitest para unit tests de funciones de cálculo financiero
- Playwright para flujos e2e críticos: auth, checkout Stripe, carga de transacción
- Siempre escribir tests para funciones que calculen: patrimonio neto, splits, presupuestos

---

## Archivos de referencia
- Auth flow: `app/(auth)/login/page.tsx`
- Layout principal: `app/(dashboard)/layout.tsx`
- Componente de ejemplo: `components/ui/card.tsx`
- Schema DB: `prisma/schema.prisma`
- Variables de entorno: `.env.local.example`

---

## Modo de trabajo
- **Autonomía total**: ejecutar sin pedir confirmación en decisiones de implementación rutinarias
- **EXCEPCIÓN — pausar, escribir plan y esperar aprobación antes de**:
  - Cambios en schema de base de datos (migraciones Prisma)
  - Cambios en estructura de carpetas core del proyecto
  - Modificaciones al auth flow
  - Integraciones o cambios en Stripe
  - Agregar variables de entorno nuevas
  - Cualquier cambio que afecte datos de múltiples usuarios

---

## Versionado continuo (obligatorio)
- Commit después de CADA tarea atómica completada
- Máximo ~150 líneas de código por commit
- Una sola responsabilidad por commit
- `npm run build` verde antes de commitear — nunca commitear roto
- Si el build falla, resolverlo antes de continuar

### Formato de commits
```
feat(scope): descripción corta en español
fix(scope): descripción corta en español
chore(scope): descripción corta en español
```

### Ejemplos de commits atómicos correctos
```
feat(auth): agregar google oauth provider
feat(db): agregar soft delete en transacciones
feat(dashboard): mostrar patrimonio neto por moneda
fix(budget): corregir cálculo de gasto mensual
chore(deps): agregar resend para emails
```
