# Catálogo unificado de componentes AGS

Inventario de todo lo reutilizable en la interfaz: componentes compartidos, componentes colocados por pantalla, hooks de UI, helpers de presentación y clases globales. **Es obligatorio consultarlo antes de crear o ajustar UI** (ver `../SKILL.md`). Si el código y este catálogo no coinciden, el código manda: corrige el catálogo en el mismo cambio.

Reglas de mantenimiento:

- Todo archivo `.tsx` de `src/components/` y de las subcarpetas de `src/screens/` debe aparecer aquí por su nombre entre comillas invertidas; `src/domain/sharedUiContract.test.ts` falla si falta alguno. Las reglas de uso (botones, inputs, enlaces, clics) las hace cumplir `src/domain/uiPrimitivesContract.test.ts`.
- Al crear, renombrar, ampliar (props/variantes) o eliminar un componente, actualiza su fila en el mismo cambio.
- "Usado en" lista los consumidores reales verificados; actualízalo cuando cambie la reutilización.

## 0. Decisión rápida: necesito… → usa…

| Necesito | Usa | No hagas |
|---|---|---|
| Campo de texto, email, número, búsqueda | `AppInput` | `<input className="rounded-xl border…">` a mano |
| Texto largo / descripción / instrucciones | `AppTextarea` | `<textarea>` con clases propias |
| Número + unidad (carga en kg/lbs) | `LoadWithUnitField` | `<input type="number">` + `<select>` kg/lbs a mano |
| Contraseña | `PasswordField` | input `type="password"` con su propio ojo |
| Selección de lista larga o con descripción (alumnas, ejercicios, equipos, filtros) | `SelectModalField` (busca solo si > 12 opciones) | Otro picker/buscador o `<select>` largo |
| Selección nativa compacta (2–6 valores fijos: estado, paleta, filtro admin) | `AppSelect` | `<select>` con clases propias |
| Fecha | `DateField` | `<input type="date">` suelto |
| Celular de WhatsApp (Colombia) | `ColombianPhoneField` + `isColombianMobileNumber` | Validar/formatear el número en la pantalla |
| Foto de perfil / logo con subida | `ProfileImagePicker` | Input file propio |
| Mostrar imagen de perfil/logo con fallback | `ProfileMediaImage` | `<img>` sin fallback |
| Botón de acción (guardar, enviar, cancelar, reintentar, texto con icono) | `AppButton` (`primary`, `secondary`, `outline`, `danger`, `danger-outline`, `ghost`, `add`, `logout`; `size` `sm`/`md`/`lg`; `loading`; `fullWidth`) | Repetir geometría `bg-brand-500 rounded-xl…` o un `<button>` con clases propias |
| Botón solo-icono (cerrar, editar, mover, quitar, recargar, mostrar contraseña, semana anterior/siguiente) | `AppIconButton` (`label` obligatorio) | `AppButton` con `h-10 w-10 !px-0` o `<button aria-label>` a mano |
| Pestañas, segmentos, filtros y chips de opción única | `AppToggleButton` (`selected`, `appearance` `segment`/`chip`) | `<button aria-pressed>` con `bg-brand-600` condicional |
| Fila, tarjeta o pestaña con contenido libre que es un botón (desplegar detalle, elegir de una lista, tile) | `AppSurfaceButton` (`selected`, ARIA del llamador) | `<button className="text-left …">` crudo |
| Enlace con apariencia de botón (`<a href>`) | `getAppButtonClassName` (`appButtonStyles.ts`) | Copiar `app-button app-button-primary …` |
| Activar/archivar/suspender algo reversible | `StatusToggle` | Switch propio o botón sin confirmación |
| Diálogo / hoja inferior / selector | `ModalShell` | Overlay `fixed inset-0` propio |
| Confirmar acción destructiva | `ConfirmModal` | `window.confirm` / `alert` |
| Error, éxito, aviso o info inline (con reintento) | `FeedbackMessage` (`onRetry`) | Caja roja o "Reintentar" propio |
| Lista o sección vacía | `EmptyState` (icono Lucide + título) | `<p>` punteado o texto suelto |
| Cargando | `LoadingState` | Spinner + texto a mano (`TenantLoadingIndicator` es solo el spinner interno) |
| Lista que crece | `useIncrementalList` / `usePagedHistory` + `LoadMoreFooter` | `.limit()` silencioso o paginación propia |
| Barra de progreso de un entrenamiento | `ExecutionProgressBar` + `formatProgressCounts` | `div` con `width:%` propio |
| Estado de ejecución (Completado / Incompleto / En curso) | `EXECUTION_STATUS_LABELS` | Escribir las etiquetas en la pantalla |
| Comentarios de un entrenamiento | `WorkoutCommentsPanel` | Otra caja de comentarios |
| Video de ejercicio (YouTube) | `ExerciseVideoPreview` / `youtubeEmbedUrl` | Parsear URLs en la pantalla |
| Encabezado de pantalla de rol | `Header` | `<h1>` + logo a mano |
| Navegación inferior coach/alumna | `BottomNav` (vía `AppShell`) | Tabs propias |
| Nueva pantalla de rol | `React.lazy` + `ScreenBoundary` en `ScreenRenderer` | Import estático o wrapper propio |
| Fecha de un timestamp guardado | `formatTimestampDate` (día Bogotá) | `iso.slice(0, 10)` |

## 1. Campos de formulario (`src/components/`)

| Componente | Props clave | Comportamiento | Usado en |
|---|---|---|---|
| `AppInput` | `...InputHTMLAttributes`, `invalid?` | Superficie, borde, foco (`app-field`), placeholder y disabled del tema; `invalid` pinta el error. Para dimensiones usa `className` (p. ej. `mt-1.5`, `min-h-11`; para anular padding usa `!py-2`). | ExerciseDefinitionFields, ColombianPhoneField, InviteMemberModal, CoachExerciseLibraryFilters, CoachBrandingSettings, CoachStudents, CoachProgramRoutine, RoutineCycleRail, RoutineProgramConfig, RoutineExerciseComposer, RoutineExerciseItemCard, TrainingSetFields, LoadWithUnitField, PlatformAuditSection, PlatformCoachesSection, PlatformTenantsSection, PlatformEquipmentSection, InvitationAcceptanceScreen, LoginScreen, PasswordRecoveryScreen |
| `AppTextarea` | `...TextareaHTMLAttributes`, `invalid?` | Igual que `AppInput` para texto multilínea. | ExerciseDefinitionFields, CoachBrandingSettings, PlatformTenantsSection, RoutineExerciseComposer, WorkoutCommentsPanel |
| `AppSelect` | `...SelectHTMLAttributes`, `invalid?`, `children` (`<option>`) | Select nativo compacto con estilos del tema. Solo para conjuntos cortos y fijos. | CoachBrandingSettings, PlatformAuditSection, PlatformCoachesSection, PlatformTenantsSection, LoadWithUnitField |
| `LoadWithUnitField` | `value` (string), `unit` (`TrainingLoadUnit`), `onValueChange(value)`, `onUnitChange(unit)`, `valueAriaLabel`, `unitAriaLabel`, `placeholder?`, `disabled?`, `className?` | Carga numérica + unidad kg/lbs (`AppInput` + `AppSelect`); la unidad se deshabilita mientras no haya carga. Es el único lugar con las opciones kg/lbs. | RoutineExerciseComposer, RoutineExerciseItemCard, TrainingSetFields |
| `SelectModalField` | `value`, `options: SelectModalOption[]` (`value`, `label`, `description?`, `disabled?`), `onChange`, `ariaLabel`, `modalTitle`, `placeholder?`, `disabled?`, `className?` | Disparador tipo campo que abre `ModalShell` (hoja inferior en móvil, panel en escritorio) con navegación por teclado; buscador automático sin tildes/mayúsculas por encima de `SELECT_SEARCH_THRESHOLD` (12) vía `selectModalSearch.ts` (`filterSelectOptions`). | ExerciseDefinitionFields, CoachExerciseLibraryFilters, RoutineExerciseComposer, RoutineProgramConfig |
| `PasswordField` | `id`, `label`, `value`, `onChange(value)`, `autoComplete` (`current-password` \| `new-password`), `minLength?`, `required?`, `autoFocus?`, `disabled?`, `describedBy?`, `invalid?` | Label incluido y botón accesible para mostrar/ocultar. | InvitationAcceptanceScreen, PasswordRecoveryScreen |
| `DateField` | `value`, `onChange(value)`, `ariaLabel`, `disabled?` | Input de fecha con botón de calendario (`tenant-date-field`). | RoutineProgramConfig |
| `ColombianPhoneField` | `id`, `value`, `onChange(value)`, `disabled?`, `required?` | Label "Celular de WhatsApp", prefijo fijo +57, normaliza `573…` y muestra ayuda de 10 dígitos; usa `AppInput`. | CoachWhatsappSettings, InvitationAcceptanceScreen |
| `ProfileImagePicker` | `imageUrl`, `alt`, `label`, `fallback`, `shape` (`circle` \| `logo`), `onUpload(file) => Promise<url>`, `pngOnly?` | Vista previa + subida con estado "Subiendo…" y error accesible. La subida real la hace el hook del padre. | CoachProfileIdentity, CoachWhatsappSettings, StudentProfile |
| `ExerciseDefinitionFields` (`components/exercise-library/`) | `form`, `primaryMuscles`, `secondaryMuscles`, `availableEquipment`, `onUpdate`, `onPrimaryMusclesChange`, `onSecondaryMusclesChange`, `onToggleEquipment` | Campos de la definición de un ejercicio: nombre, enfoque, patrón, dificultad, músculos, equipo (chips), instrucciones y video. | CreateExerciseModal |

## 2. Botones y acciones

| Componente | Props clave | Comportamiento | Usado en |
|---|---|---|---|
| `AppButton` | `variant?` (`primary` por defecto, `secondary`, `outline`, `danger`, `danger-outline`, `ghost`, `add`, `logout`), `size?` (`sm` 36 px · `md` 40 px por defecto · `lg` 44 px), `icon?`, `loading?`, `fullWidth?`, `children`, `ref`, `...ButtonHTMLAttributes` | Acciones con texto. Las variantes de comando comparten geometría (`flex`, `rounded-xl`) y clases `app-button-*` de `index.css`; `add` y `logout` son acciones especiales con su propia clase. `loading` sustituye el icono por un spinner, desactiva el botón y pone `aria-busy`. `outline` toma el color del texto actual (por defecto el primario) y sirve para acciones secundarias con énfasis o sobre cajas de feedback; `danger-outline` es la acción destructiva sin confirmación fuerte (p. ej. cancelar una invitación); `ghost` es la acción de texto sin borde ("Ver todas", "Cancelar", "Volver"). Un botón que no debe ocupar todo el ancho en un contenedor en bloque usa `className="w-fit"`. | App, ConfirmModal, CreateExerciseModal, FeedbackMessage, InviteMemberModal, LoadMoreFooter, ProfileImagePicker, ScreenBoundary, StudentWhatsappContact, InvitationAcceptanceScreen, LoginScreen, PasswordRecoveryScreen, CoachDashboard, CoachExerciseLibrary, CoachProfile, CoachStudents, CoachBrandingSettings, CoachWhatsappSettings, RoutineExerciseComposer, RoutineProgramActions, PlatformAuditSection, PlatformCoachesSection, PlatformTenantsSection, StudentHome, StudentProfile, StudentProgress, StudentRoutines, StudentTrainingScreen, StudentTrainingExerciseCard, StudentTrainingHeader |
| `AppIconButton` | `label` (obligatorio: `aria-label` y tooltip; `title?` lo sustituye), `children` (icono), `variant?` (`ghost` por defecto, `outline`, `soft`, `solid`), `tone?` (`neutral` por defecto, `brand`, `danger`; solo afecta a `ghost`/`outline`), `size?` (`sm` 32 px, `md` 40 px por defecto, `lg` 44 px), `round?`, `...ButtonHTMLAttributes` | Único botón solo-icono. `type="button"` por defecto. `soft` es el cierre de `ModalShell`; `solid` la acción primaria compacta (agregar, enviar, abrir). Para posicionarlo sobre un campo usa `className="absolute right-1 top-1/2 -translate-y-1/2"`. Prefiere `md`/`lg` en filas con toques frecuentes (≥ 40 px); `sm` solo en controles densos dentro de otro control. | DateField, Header, ModalShell, PasswordField, WorkoutCommentsPanel, LoginScreen, StudentDetail, CoachExerciseLibraryCard, RoutineCycleRail, RoutineExerciseItemCard, PlatformAdminChrome, PlatformEquipmentSection, StudentRoutines |
| `AppToggleButton` | `selected` (→ `aria-pressed`), `appearance?` (`segment` por defecto, `chip`), `size?` (`sm` 36 px, `md` 40 px por defecto), `icon?`, `children`, `...ButtonHTMLAttributes` | Opción de un grupo de selección única (pestañas, segmentos, filtros, días de la semana, dificultad). `segment` sin borde cuando no está activo y relleno con el color secundario del tema cuando sí; `chip` con borde y superficie, activo en acento suave con borde primario (igual que los chips de equipo). El contenedor (grid/flex) lo pone el llamador. | ExerciseDefinitionFields, CoachExerciseLibrary, CoachStudents, RoutineProgramConfig, PlatformAdminChrome, StudentRoutines |
| `AppSurfaceButton` | `selected?` (solo visual: `data-selected`), `...ButtonHTMLAttributes` | Botón que envuelve contenido libre: filas desplegables, tarjetas, tiles y pestañas con icono y texto. Aporta `type="button"`, alineación a la izquierda, foco visible y el estado seleccionado del tema; la geometría (`flex`, padding, radio) y el ARIA (`aria-expanded`, `aria-pressed`, `aria-current`) los pone el llamador. Cuando una fila es seleccionable no pongas `bg-*`/`border-*` fijos en el estado activo: el seleccionado ya los aplica. | BottomNav, CoachMemberCard, CoachDashboard, CoachExerciseLibraryCard, RoutineCycleRail, CoachWorkoutHistoryEntrySummary, PlatformTenantList |
| `appButtonStyles.ts` (`getAppButtonClassName`) | `variant?`, `size?`, `fullWidth?`, `className?` | Única fuente de las clases de `AppButton`; también para un `<a href>` con apariencia de botón. | AppButton, StudentWhatsappContact |
| `StatusToggle` | `itemName`, `active`, `activeLabel`, `inactiveLabel`, `confirmActiveTitle`, `confirmInactiveTitle`, `onChange(active) => Promise<void>` | Switch `role="switch"` que siempre confirma con `ConfirmModal` antes de cambiar y se cierra al terminar o cancelar. Su `<button>` es el único control propio permitido junto con los disparadores de `SelectModalField`. | CoachMemberCard, CoachExerciseLibraryCard, PlatformCoachesSection, PlatformEquipmentSection |

## 3. Modales y overlays

| Componente | Props clave | Comportamiento | Usado en |
|---|---|---|---|
| `ModalShell` | `title`, `subtitle?`, `children`, `onClose`, `closeLabel?`, `size?` (`sm` \| `md` \| `lg`), `contentRef?`, `form?` + `onSubmit?`, `onKeyDown?`, `darkBackdrop?` | Único shell de diálogo: portal, hoja inferior en móvil / panel centrado en escritorio, cierre por X (`AppIconButton` `soft`), fondo y Escape, bloqueo de scroll y variables `--tenant-*` heredadas (incluidas las de hover, `on-secondary` y `danger` que usan los botones). Con `form` renderiza el `<form>`: no anides otro. | ConfirmModal, CreateExerciseModal, InviteMemberModal, SelectModalField, StudentWhatsappContact |
| `ConfirmModal` | `title`, `message`, `confirmLabel?`, `cancelLabel?`, `danger?`, `busy?`, `onConfirm`, `onClose` | Confirmación destructiva/masiva con estado ocupado; no muta antes de confirmar. Botones: cancelar `AppButton` `ghost`, confirmar `primary` (o `danger`). | StatusToggle, CoachProgramRoutine |
| `CreateExerciseModal` | `onClose`, `onSave(input)`, `exercise?` (edición), `equipmentOptions?` | Crear/editar ejercicio del gimnasio con validación de dominio y `ExerciseDefinitionFields`. | CoachExerciseLibrary |
| `InviteMemberModal` | `onClose` | Formulario de invitación de alumna por email (flujo de servidor). | CoachStudents |
| `StudentWhatsappContact` | — | Botón "WhatsApp" de la alumna que abre `ModalShell` con el contacto de su coach; datos vía `useStudentWhatsappContact` y error con `FeedbackMessage onRetry`. | Header, StudentTrainingHeader, StudentTrainingScreen |

## 4. Estados, feedback y listas

| Componente | Props clave | Comportamiento | Usado en |
|---|---|---|---|
| `FeedbackMessage` | `kind` (`error` \| `success` \| `warning` \| `info`), `message`, `className?`, `onRetry?` | Mensaje inline con `role="alert"`/`"status"`; `onRetry` añade el botón "Reintentar" estándar. | 21 archivos (todas las pantallas con estados async) |
| `EmptyState` | `icon: LucideIcon`, `title`, `description?`, `compact?`, `className?` | Estado vacío estándar `role="status"`. | 12 archivos (listas de coach, alumna y plataforma) |
| `LoadingState` | `message`, `size?`, `compact?`, `className?` | Spinner + mensaje `role="status"`. | 12 archivos |
| `TenantLoadingIndicator` | `size?`, `className?` | Spinner interno del tema. Solo para `LoadingState` y el arranque de `App.tsx`. | LoadingState, App |
| `ScreenBoundary` | `children`, `loadingMessage?` | `Suspense` + error boundary para pantallas lazy: `LoadingState` mientras carga y `FeedbackMessage` + reintento si falla. | ScreenRenderer, App |
| `LoadMoreFooter` | `summary`, `hasMore`, `loading?`, `error?`, `onLoadMore` | Contador "Mostrando X de Y" (`aria-live`) + "Cargar más". | CoachExerciseLibrary, CoachStudents, CoachStudentWorkoutHistory, StudentProgress |
| `ExecutionProgressBar` | `percent`, `unit` (`ProgressUnit`), `className?` | Barra `role="progressbar"` con etiqueta de `formatProgressAriaLabel`. | CoachWorkoutHistoryEntrySummary, StudentTrainingHeader, StudentProgress |

## 5. Layout, headers y navegación (transversales)

| Componente | Ubicación | Props / comportamiento | Usado en |
|---|---|---|---|
| `AppShell` | `src/app/AppShell.tsx` | `navigation`, `children`; contenedor de la app de tenant con `BottomNav`. | App |
| `ScreenRenderer` | `src/app/ScreenRenderer.tsx` | `navigation`, `profile`, `onLogout`; elige la pantalla de rol (lazy). | App |
| `Header` | `src/components/Header.tsx` | `title`, `subtitle?`, `showLogo?` (logo del gimnasio), `showBell?`, `onBellClick?`; fijo arriba (sticky) para la alumna y muestra `StudentWhatsappContact` si el rol tiene `contact_assigned_coach`. | CoachDashboard, CoachExerciseLibrary, CoachProfile, CoachProgramRoutine, CoachStudents, StudentHome, StudentProfile, StudentProgress, StudentRoutines |
| `BottomNav` | `src/components/BottomNav.tsx` | `role`, `activeScreen`, `onNavigate`; pestañas flotantes. Alumna: Inicio, Entrenar, Progreso, Perfil. Coach: Dashboard, Alumnas, Rutinas, Ejercicios, Perfil. Es el único "footer" de la app de tenant. | AppShell |
| `PlatformAdminHeader` | `PlatformAdminChrome` (`src/screens/platform/PlatformAdminChrome.tsx`) | `fullName`, `onLogout`; encabezado neutro de super admin. | PlatformAdmin |
| `PlatformSectionNav` | `PlatformAdminChrome` | `activeSection`, `onSectionChange`; pestañas de secciones de plataforma. | PlatformAdmin |
| `TenantMessage` (privado) | `src/App.tsx` | Pantalla completa de estado de tenant/sesión (cargando gimnasio, no encontrado, servicio pausado, verificando sesión…). No exportado: si se necesita fuera de `App.tsx`, muévelo a `src/components/`. | App |
| `platformTheme.ts` | `src/screens/platform/` | Tema neutro de la plataforma (no tenant). | PlatformAdmin |

## 6. Media

| Componente | Props clave | Comportamiento | Usado en |
|---|---|---|---|
| `ProfileMediaImage` | `src`, `alt`, `fallback`, `className`, `imageClassName?` | Imagen con fallback si falta o falla la carga. | CoachMemberCard, Header, ProfileImagePicker, StudentDetail |
| `ExerciseVideoPreview` | `videoUrl`, `title`, `className?` | Embed de YouTube validado con `youtubeEmbedUrl`. | CoachExerciseLibraryCard, StudentTrainingExerciseCard |

## 7. Cards y paneles de dominio compartidos

| Componente | Props clave | Comportamiento | Usado en |
|---|---|---|---|
| `CoachMemberCard` (card de alumna) | `member: CoachMember`, `onSelect`, `onStatusChange(memberId, status)` | Fila de alumna con foto, email, estado y `StatusToggle` Activo/Inactivo. | CoachDashboard, CoachStudents |
| `WorkoutCommentsPanel` | `comments`, `draft`, `sending`, `error`, `inputLabel`, `placeholder`, `onDraftChange`, `onSend` | Caja de comentarios expandible de una ejecución (coach y alumna). | CoachWorkoutHistoryDetail, StudentProgress |

## 8. Componentes colocados por pantalla (privados de su feature)

Úsalos dentro de su feature. Si otra feature necesita el mismo patrón, muévelo a `src/components/` (y actualiza este catálogo) en vez de copiarlo.

### Coach – Biblioteca de ejercicios (`src/screens/coach/exercise-library/`)

| Componente | Responsabilidad | Usa |
|---|---|---|
| `CoachExerciseLibraryCard` (card de ejercicio) | Fila colapsable (`aria-expanded`) con origen Catálogo/Gimnasio, detalle, video, copiar, editar y archivar. | ExerciseVideoPreview, StatusToggle, AppSurfaceButton, AppIconButton |
| `CoachExerciseLibraryFilters` | Búsqueda + filtros de enfoque, equipo y dificultad. | AppInput, SelectModalField |

### Coach – Perfil (`src/screens/coach/profile/`)

| Componente | Responsabilidad | Usa |
|---|---|---|
| `CoachProfileIdentity` | Nombre, gimnasio y logo. | ProfileImagePicker |
| `CoachWhatsappSettings` | Número y avatar de WhatsApp del coach. | ColombianPhoneField, ProfileImagePicker, AppButton, FeedbackMessage |
| `CoachBrandingSettings` | Descripción del gimnasio y paleta de colores. | AppInput, AppTextarea, AppSelect, AppButton, FeedbackMessage |

### Coach – Programar rutina (`src/screens/coach/routine/`)

| Componente | Responsabilidad | Usa |
|---|---|---|
| `RoutineProgramConfig` | Alumna, modo (día único / ciclo), fecha, días del ciclo y repeticiones. | SelectModalField, DateField, AppInput, AppToggleButton |
| `RoutineCycleRail` | Título del programa y carril de días del ciclo. | AppIconButton, AppSurfaceButton, AppInput |
| `RoutineExerciseComposer` | Agregar ejercicio con prescripción (series, reps, carga, descanso, progresión). | SelectModalField, AppInput, AppTextarea, AppButton, LoadWithUnitField |
| `RoutineDayExercisesSection` | Lista de ejercicios del día y su estado vacío. | EmptyState, RoutineExerciseItemCard |
| `RoutineExerciseItemCard` (card de ejercicio programado) | Editar, mover y quitar un ejercicio del día. | AppInput, AppIconButton, LoadWithUnitField |
| `RoutineProgramActions` | Guardar / guardar y publicar. | AppButton |

### Coach – Historial de entrenamientos (`src/screens/coach/workout-history/`)

| Componente | Responsabilidad | Usa |
|---|---|---|
| `CoachWorkoutHistoryEntrySummary` | Fila de una ejecución con estado y progreso. | ExecutionProgressBar, AppSurfaceButton |
| `CoachWorkoutHistoryDetail` | Detalle de series y comentarios. | LoadingState, FeedbackMessage, WorkoutCommentsPanel |

### Alumna – Entrenamiento (`src/screens/student/training/`)

| Componente | Responsabilidad | Usa |
|---|---|---|
| `StudentTrainingHeader` | Encabezado del entrenamiento con progreso y volver. | AppButton, ExecutionProgressBar, StudentWhatsappContact |
| `StudentTrainingExerciseCard` (card de ejercicio de la alumna) | Prescripción, video, series y guardar. | AppButton, ExerciseVideoPreview, TrainingSetFields |
| `TrainingSetFields` | Serie: hecha, reps, carga + unidad, RIR y RPE. | AppInput, LoadWithUnitField |

### Plataforma (`src/screens/platform/sections/`)

| Componente | Responsabilidad | Usa |
|---|---|---|
| `PlatformTenantsSection` | Crear/editar gimnasio. | AppInput, AppTextarea, AppSelect, AppButton, FeedbackMessage |
| `PlatformTenantList` | Lista seleccionable de gimnasios. | AppSurfaceButton |
| `PlatformCoachesSection` | Invitar coaches, reenviar/cancelar invitaciones y estado. | AppInput, AppSelect, AppButton, StatusToggle, EmptyState, FeedbackMessage |
| `PlatformEquipmentSection` | Opciones de equipo por gimnasio (crear, renombrar, archivar). | AppInput, AppIconButton, PlatformTenantList, StatusToggle, EmptyState, LoadingState, FeedbackMessage |
| `PlatformAuditSection` | Eventos de auditoría con filtros. | AppInput, AppSelect, AppButton, EmptyState, FeedbackMessage |

### Pantallas (orquestadores, no reutilizables)

Auth: `LoginScreen`, `PasswordRecoveryScreen`, `InvitationAcceptanceScreen`. Coach: `CoachDashboard`, `CoachStudents`, `StudentDetail`, `CoachStudentWorkoutHistory`, `CoachProgramRoutine`, `CoachExerciseLibrary`, `CoachProfile`. Alumna: `StudentHome`, `StudentRoutines`, `StudentTrainingScreen`, `StudentProgress`, `StudentProfile`. Plataforma: `PlatformAdmin`.

## 9. Hooks reutilizables (`src/app/`)

| Hook | Para qué |
|---|---|
| `useIncrementalList(items, resetKey, pageSize?)` | Paginación en cliente: `visible`, `total`, `hasMore`, `showMore`. `DEFAULT_LIST_PAGE_SIZE = 20`. |
| `usePagedHistory(fetchPage, resetKey, errorMessage)` | Paginación en servidor por offset con estados de carga/error. |
| `useAuth()` / `useTenantContext()` | Sesión/perfil y tenant/tema actuales. |
| `useAppNavigation(role)` | Pantalla activa y navegación permitida por rol. |
| `useInvitationAcceptance`, `useStudentProfile`, `useStudentProgress`, `useStudentRoutineAssignment`, `useStudentWhatsappContact` | Estado de las pantallas de alumna/invitación (el último: contacto de WhatsApp del coach con `retry`). |
| `useCoachMembers`, `useCoachRoutineAssignments`, `useCoachStudentWorkoutHistory`, `useCoachWhatsappSettings`, `useCoachGymBranding`, `useExerciseLibrary`, `useRoutineProgramDraft`, `useRoutineExerciseComposer` | Estado y mutaciones de las pantallas de coach. |
| `usePlatformStatus`, `usePlatformTenants`, `usePlatformCoaches`, `usePlatformEquipment`, `usePlatformAudit` (`src/app/platform/`) | Estado de las secciones de plataforma. |

Una pantalla nueva consume un hook existente o uno nuevo en `src/app/`; nunca un repositorio.

## 10. Helpers de presentación (`src/domain/`)

| Necesito | Helper |
|---|---|
| Fecha de timestamp guardado / fecha local | `formatTimestampDate`, `formatLocalDate`, `localDateInputValue`, `studentExecutionDateInputValue` (`localDate.ts`) |
| Estado y progreso de ejecución | `EXECUTION_STATUS_LABELS`, `formatProgressCounts`, `formatExecutionCounts`, `formatProgressAriaLabel`, `formatWorkoutCountSummary`, `calculateSetProgress`, `resolveExecutionProgress` (`workoutExecution.ts`) |
| Etiqueta de equipo | `formatEquipmentLabel`, `toEquipmentLabelMap`, `canonicalEquipmentOptions` (`exerciseEquipment.ts`) |
| Celular colombiano | `isColombianMobileNumber`, `toColombianWhatsappNumber`, `getColombianMobileNumber` (`profile.ts`) |
| URL de YouTube | `youtubeEmbedUrl` (`youtubeVideo.ts`) |
| Mostrar/ocultar por rol | `hasRoleCapability`, `canRoleOpenScreen` (`authorization.ts`) |
| Paleta del gimnasio | `coachBranding.ts`, `TenantTheme` en `tenant.ts` |

## 11. Clases y tokens globales (`src/index.css`, `tailwind.config.js`)

- Botones: `app-button`, `app-button-primary|secondary|outline|danger|danger-outline|ghost` y `app-button-add|logout` (solo vía `AppButton` / `getAppButtonClassName`); `app-icon-button` + `-ghost|outline|soft|solid` y `-neutral|brand|danger` (solo vía `AppIconButton`); `app-toggle-button` + `-segment|chip` (solo vía `AppToggleButton`); `app-surface-button` (solo vía `AppSurfaceButton`). Todas leen variables `--tenant-*` con fallback; no escribas colores fijos ni `<button>` con clases propias.
- Campos: `app-field` (outline de foco compartido por `AppInput`/`AppTextarea`/`AppSelect`; no lo uses a mano), `tenant-date-field`; inputs/selects/textarea dentro de `.tenant-app` heredan colores del tema.
- Portada de entrenamiento: `workout-cover`.
- Variables de tema: `--tenant-primary`, `--tenant-on-primary`, `--tenant-secondary`, `--tenant-background`, `--tenant-surface`, `--tenant-text`, `--tenant-muted`, `--tenant-border`, `--tenant-accent`, `--tenant-warm-accent`, `--tenant-soft-accent`, `--tenant-body-font`, `--tenant-display-font`.
- Tokens: `brand-*` (500 = primario del tenant, `brand-action-hover`), zinc neutros, emerald/amber/rose para estados, `shadow-neon*`, animaciones `slide-up`, `fade-in`, `scale-in`. Detalle en `../../ags-project-architecture/references/visual-system.md`.

## 12. Duplicación conocida (candidatos a consolidar)

No copies estos patrones. Si tocas el área, migra al primitivo indicado (en un cambio aparte si es grande) y elimina la fila. Ya resueltos y protegidos por `sharedUiContract.test.ts`: `fieldClass`, `<select>`/`<textarea>` crudos fuera de `AppSelect`/`AppTextarea`, carga + unidad kg/lbs fuera de `LoadWithUnitField` y `<button>` crudos (solo `AppButton`, `AppIconButton`, `AppToggleButton`, `AppSurfaceButton`, `StatusToggle` y `SelectModalField` pueden renderizarlos).

| Patrón duplicado | Dónde | Primitivo objetivo |
|---|---|---|
| Checkbox suelto ("incluir archivados", "serie hecha") | CoachExerciseLibrary, TrainingSetFields | Nativo con `accent-brand-500`; si aparece un tercer uso, crear `AppCheckbox` |
| Sliders RIR/RPE | TrainingSetFields | Privados por ahora; extraer si se reutilizan |
| `<input>` de fecha con estilos propios (`zinc-800/900`, no `AppInput`) | `DateField` | Alinear a las variables `--tenant-*` y `app-field` en un cambio aparte |
| Error `<p role="alert">` propio en lugar de `FeedbackMessage` | `WorkoutCommentsPanel`, `LoadMoreFooter`, `ProfileImagePicker` | `FeedbackMessage` (revisar que el diseño compacto lo permita) |
| Importa un repositorio directamente desde `src/components/` | `InviteMemberModal` (`invitationRepository`) | Mover estado y envío a un hook de `src/app/` |
| Mapa de variantes de botón (referencia, no es duplicación) | — | Guardar/enviar → `primary`; alternativa visible → `secondary`; énfasis suave o sobre feedback → `outline`; destructivo → `danger` (con `ConfirmModal`) o `danger-outline`; texto sin borde → `ghost`; solo icono → `AppIconButton`; pestañas/filtros → `AppToggleButton`; fila/tarjeta clicable → `AppSurfaceButton` |
| Controles nativos que siguen permitidos (checkbox, slider RIR/RPE, `type="color"`) | `CoachExerciseLibrary`, `ExerciseDefinitionFields`, `TrainingSetFields`, `CoachBrandingSettings` | Solo `type="checkbox\|range\|color"` pueden ser `<input>` fuera de los primitivos; si aparece un tercer uso del mismo patrón, crear `AppCheckbox`/`AppSlider` y endurecer el test |
| Controles propios que siguen siendo `<button>` por semántica | `StatusToggle` (`role="switch"`), disparador y opciones de `SelectModalField` (parte del campo) | Mantener; no replicar fuera de esos componentes |
