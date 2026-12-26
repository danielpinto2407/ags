---
description: "Request an AGS implementation with all the context an agent needs (feature, fix, refactor, migration)"
agent: "agent"
argument-hint: "Fill the template: goal, use case, actor, scope, acceptance, validation"
---

Follow `.github/copilot-instructions.md`, starting with the mandatory model recommendation line. Read `references/project-status.md` and only the references that own this task before editing. If any required field below is empty and changes access, persistence or visible behavior, ask me instead of assuming.

## Plantilla (copia, rellena y envía)

```text
## 1. Tarea
Tipo: <feature | bug | refactor | migración/RLS | Edge Function | UI | auditoría | documentación>
Objetivo en una frase: <qué debe poder hacer el usuario / qué se corrige>
Por qué: <problema o valor para el negocio>

## 2. Contexto de producto
Caso de uso: <CU-xx del product-context.md o "nuevo: ...">
Actor y rol: <coach_admin | user_personalized | super_admin>
Tenant/estado relevante: <activo/suspendido, perfil activo/inactivo, modo SINGLE_DAY/CYCLE, etc.>
Flujo actual (si existe): <pantalla/ruta/archivo donde ocurre hoy>

## 3. Alcance
Incluye: <lista corta>
No incluye: <lo que NO se debe tocar: producción, otras pantallas, migraciones, etc.>
Decisiones ya tomadas: <reglas de negocio confirmadas>
Preguntas abiertas que debes confirmar conmigo: <o "ninguna">

## 4. Criterios de aceptación
- Camino feliz: <rol + estado inicial + acción + resultado esperado>
- Casos límite/errores: <vacío, cargando, sin permiso, duplicado, vencido, red caída>
- Copy en español: <textos exactos si los hay>
- Referencias visuales: <captura/descripción; se tratan como criterio de aceptación>

## 5. Datos y seguridad (si aplica)
Tablas/RPC/Edge Function afectadas: <nombres>
Reglas RLS esperadas: <quién lee/escribe qué, aislamiento entre tenants>
¿Migración nueva?: <sí/no; nunca reescribir migraciones aplicadas>

## 6. Restricciones
- Reutilizar primitivas existentes según el catálogo de componentes (`ags-component-catalog`): `ModalShell`, `ConfirmModal`, `FeedbackMessage`, `EmptyState`, `LoadingState`, `AppButton` / `AppIconButton` / `AppToggleButton` / `AppSurfaceButton` (nunca un `<button>`, `<a>` o `<div onClick>` con estilo propio), `AppInput`, `AppTextarea`, `AppSelect`, `SelectModalField`, `PasswordField`…
- Si la tarea toca UI, el informe final debe declarar qué entradas del catálogo se **reutilizaron**, **ampliaron** o **crearon** y por qué ninguna existente servía. Un patrón que se consolide o se cree se cierra con una regla en `src/domain/uiPrimitivesContract.test.ts` o `sharedUiContract.test.ts`.
- Ningún archivo de src/ (sin tests) debe superar 300 líneas.
- Sin cambios no relacionados; eliminar código muerto que dejes atrás.
- Producción: <sin escrituras | requiere mi aprobación explícita>

## 7. Validación y cierre
Pruebas esperadas: <Vitest/pgTAP/navegador local con las cuentas fixture de local-test-accounts.md>
Cierre: lint + typecheck + build + tests; actualizar project-status.md si el cambio es material;
reportar archivos cambiados, evidencia, riesgo residual y siguiente paso. No hacer commit/push/deploy sin que lo pida.
```

## Reglas para el agente al recibir la plantilla

1. Responde primero con `Modelo recomendado: <modelo> — <motivo en 8 palabras>`. Si la tarea es compleja (feature, RLS, migraciones, refactor), espera confirmación antes de editar.
2. Resume en 3-5 líneas lo que entendiste (caso de uso, actor, alcance) y lista las preguntas abiertas.
3. Busca componentes, hooks, funciones de dominio y métodos de repositorio existentes antes de crear nada (`architecture-map.md`). Si la tarea toca UI, consulta obligatoriamente el catálogo `.github/skills/ags-component-catalog/references/component-catalog.md`, indica qué componentes reutilizas/extiendes/creas y actualiza el catálogo en el mismo cambio.
4. Implementa en pasos pequeños y reversibles; ejecuta la validación más estrecha después del primer cambio.
5. Cierra con el informe descrito en la sección 7.
