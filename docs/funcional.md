# Finan — Documentación Funcional

> Última actualización: 2026-03-06

---

## Visión general

Aplicación financiera personal mobile-first (PWA) para usuarios argentinos.
Permite trackear patrimonio completo: tenencias, gastos, ingresos e inversiones.
Monedas: ARS, USD. Tipos de cambio: TC Oficial y CCL (Contado con Liquidación) via dolarapi.com.

---

## Módulos implementados

### 1. Autenticación
- Registro / Login con email + password (Supabase Auth)
- Recuperación de contraseña por email
- Redirect automático al dashboard tras login

---

### 2. Dashboard (Inicio — `/overview`)

**Widgets:**
- **Este mes**: Ingresos, gastos y balance del mes corriente (ARS)
- **Tenencias**: Resumen de portfolio — total ARS, total USD, total USD equiv (CCL). Link a `/patrimony`
- **Gráfico de gastos vs ingresos**: Agrupado por mes, filtrable por rango de fechas
- **Top categorías**: Top 5 categorías de gasto del mes
- **Transacciones recientes**: Últimas 5 transacciones

**Filtros del gráfico:**
- Rango de fecha (desde/hasta), default: último año
- Tipo de vista: Barras (columnas income/expense + línea balance) o Líneas (3 métricas)
- Filtros en URL params → shareable y compatible con server components

---

### 3. Gastos e Ingresos (`/transactions`)

**Campos de una transacción:**
- Tipo: Gasto o Ingreso
- Monto + moneda (ARS o USD)
- Categoría: texto libre con sugerencias predefinidas
  - Gastos: alimentación, supermercado, transporte, alquiler, servicios, salud, educación, ropa, entretenimiento, restaurante, combustible, farmacia, otros
  - Ingresos: sueldo, honorarios/freelance, alquiler cobrado, inversiones, otros
- Descripción (opcional)
- Fecha

**Conversión en tiempo real:**
- ARS → USD: usa TC Oficial del día (dolarapi.com)
- Se muestra al cargar monto, antes de guardar

**Eliminación:** soft delete (campo `deletedAt`)

**Pendiente:**
- Guardar TC al momento de la transacción (`usdRate` en DB) — requiere migración
- Transacciones recurrentes — requiere migración

---

### 4. Tenencias (`/patrimony`)

Instrumentos financieros con saldo actualizable periódicamente (snapshots diarios).

**Tipos de producto:**
- Cuenta Remunerada
- FCI ARS
- FCI USD
- USDT / Stablecoin
- USD
- Plazo Fijo *(tratado como tenencia simple — se carga el capital + interés vigente)*
- Otro

**Pendiente agregar (requiere migración):**
- Acciones / Bonos / CEDEARs / Letras

**Flujo de carga:**
1. Crear tenencia: plataforma + producto + nombre + moneda + saldo inicial (opcional)
2. Actualizar saldo: botón "Actualizar" en cada card → dialog con fecha + monto
   - Upsert por `holdingId + date` → mismo día sobreescribe

**Métricas en cada card:**
- Saldo actual
- Conversión CCL (ARS↔USD)
- Δ desde última actualización (importe + %)
- Δ absoluto desde primera carga (importe + %)
- Fecha de última actualización

**Resumen del portfolio:**
- Total ARS, Total USD, Total USD equiv (CCL)
- Gráficos de evolución ARS y USD (requiere ≥ 2 snapshots)

**Plataformas sugeridas:**
- Bancos: Galicia, BBVA, Santander, Macro, HSBC, Nación, Provincia, ICBC
- Billeteras: Ualá, Mercado Pago, Brubank, Naranja X, Personal Pay, Belo, Prex
- Brokers: Cocos, Balanz, IOL, PPI, Bull Market, Allaria
- Cripto: Buenbit, Lemon, Nexo, Binance, Bitso, Ripio
- Campo libre: el usuario puede escribir cualquier plataforma

**Eliminación:** soft delete (`isActive: false`)

---

### 5. Tipos de cambio

Fuente: `dolarapi.com/v1/dolares` — sin API key, cache 1h.

| Variable | Uso |
|----------|-----|
| `oficial` | Transacciones ARS ↔ USD cotidianas |
| `ccl` (Contado con liquidación) | Portfolio de tenencias / rendimiento en USD |

Fallback si API falla: oficial=1200, ccl=1400.

---

## Seed de datos históricos

Archivo: `scripts/seed-historical.ts`

Fuente: `dataset_finanzas_personales (1).xlsx`
- **Transacciones reales** (Jul 2025 – Dic 6, 2025): categoría "Ahorro" excluida
- **Estimados**: Dic 7-31, Ene 2026, Feb 2026 — fijos exactos, variables promediados del histórico
- **18 tenencias** con 8 snapshots c/u (Nov 2025 – Ene 2026) del sheet Patrimonio
- Marzo 2026 en adelante: usuario carga manualmente

```bash
npx tsx scripts/seed-historical.ts
```
Requiere `SUPABASE_SERVICE_ROLE_KEY` en `.env`.

---

## Migraciones aplicadas (2026-03-06)

| # | Descripción | Estado |
|---|-------------|--------|
| 1 | `ACCIONES_BONOS` en enum `HoldingType` | ✅ Aplicado |
| 2 | `HoldingSnapshot.usdRate Decimal?` | ✅ Aplicado |
| 3 | `Transaction.usdRate Decimal?` | ✅ Aplicado |
| 4 | Modelo `RecurringTransaction` | ✅ Aplicado |

**Pendiente (manual en Supabase):** RLS policy para tabla `RecurringTransaction`:
```sql
CREATE POLICY "Users can manage their own recurring transactions"
ON "RecurringTransaction"
FOR ALL USING (auth.uid()::text = "userId");
```

---

## Modelo de datos (simplificado)

```
User
  └── Transaction (tipo, monto, moneda, categoría, fecha, deletedAt)
  └── Holding (plataforma, nombre, tipo, moneda, isActive)
        └── HoldingSnapshot (fecha, saldo) — @@unique(holdingId, date)
  └── Account (para agrupar transacciones)
  └── Asset / Liability (patrimonio neto)
  └── Budget (alertas de presupuesto)
```

---

## Reglas de negocio clave

- **Plazo Fijo**: se trata como cualquier otra tenencia. El usuario carga el capital + intereses vigentes como saldo. No se almacena TNA ni fecha de vencimiento.
- **Conversión de portfolio**: siempre usa CCL para evitar distorsiones del TC Oficial.
- **Snapshots**: un snapshot por día por holding. Si se carga dos veces el mismo día, el segundo sobreescribe (upsert).
- **Soft delete**: transacciones se marcan con `deletedAt`, tenencias con `isActive: false`.
- **RLS**: Row Level Security activo en todas las tablas de Supabase.

---

## Roadmap / Próximas funcionalidades

- [x] Transacciones recurrentes con pre-carga automática (dayRule: día 1-28, último, anteúltimo)
- [x] Importación de datos históricos desde Excel (`scripts/seed-historical.ts`)
- [ ] Rendimiento en USD histórico (schema listo con `usdRate`, falta UI + lógica de captura)
- [x] Tipo ACCIONES_BONOS para tenencias bursátiles
- [ ] Grupos / households compartidos
- [ ] Plan Premium + Stripe
- [ ] Notificaciones push (vencimientos, alertas de presupuesto)
- [ ] Exportación a CSV/PDF
