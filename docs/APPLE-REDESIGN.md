# FinFlow · Revisión de uso y diseño

Fecha: 3 de noviembre de 2026. Base: `finflow-integrated`, web 2.6 y app 1.3.

## Alcance y fuentes

Aplicar el sistema Apple de OpenDesign conservando la identidad FinFlow. Se consultaron los archivos locales `design-systems/apple/DESIGN.md` y `skills/redesign-skill/SKILL.md` del repositorio https://github.com/nexu-io/open-design, y las Human Interface Guidelines de Apple: https://developer.apple.com/design/human-interface-guidelines/.

Se emplean sus recursos de diseño directamente, desde la revisión local `53231d4`. El CLI de la copia local de OpenDesign no tiene compilado `apps/daemon/dist/cli.js`; no se afirma haber generado un proyecto en su Studio.

## Acciones disponibles

| Área | Acciones comprobables en el código |
| --- | --- |
| Espacios | Elegir perfil personal, empresa o asesor; seleccionar y administrar clientes |
| Resumen | Consultar caja, ingresos, gastos, tasa de ahorro y evolución; configurar mes y saldo |
| Movimientos | Añadir, buscar, filtrar, editar, archivar y restaurar; importar y exportar CSV |
| Planificar | Recurrentes, deudas, partidas pendientes, presupuestos, patrimonio y alertas; vista de cartera para asesor |
| Análisis | Revisar fugas, resultados, equilibrio, indicadores y proyecciones; exportar evidencia |
| Objetivos | Editar meta y dinero reservado; simular aportaciones, plazo, costes e inflación |
| Aprender | Leer lecciones, responder preguntas y guardar progreso |
| Datos | Buscar moneda; respaldar y restaurar el espacio; cambiar apariencia; acceso opcional con Google |

Los datos continúan siendo locales. El cambio de moneda no convierte importes; el objetivo no transfiere fondos. Se conservan los cálculos, contratos de datos y perfiles.

## Hallazgos y cambios previstos

1. La navegación web móvil contiene siete u ocho destinos en una franja horizontal. Se reduce a cinco accesos: Resumen, Movimientos, Planificar, Objetivos y Más. Más conserva análisis, aprendizaje y herramientas del espacio.
2. La interfaz usa numerosas etiquetas de 8–11 px. Se aumenta la lectura habitual a 13–17 px, con controles táctiles de al menos 44 px y campos de 16 px en móvil.
3. El resumen da el mismo peso a todos los indicadores. Se destaca el disponible con una superficie azul suave, sin alterar su cálculo.
4. La app exige varios botones antes de llegar a los datos principales. El contexto se compacta con periodo y moneda; la navegación nativa de iOS y sus símbolos se conservan.
5. La web de presentación tiene abundante decoración. Se ordena con tipografía de sistema, espacios generosos, botones en cápsula y superficies tranquilas.

## Contrato visual

Paleta conservada: fondo `#f7f9fb`, superficie `#ffffff`, texto `#202b3d`, secundario `#657083`, azul `#3478ee`, verde `#257f68`, menta `#eaf5ed`, coral `#db7966`, melocotón `#fff0e7`. También se conserva la paleta oscura existente.

Tipografía de sistema: SF Pro en Apple mediante `-apple-system`, Segoe UI en Windows, alternativas locales. No se descarga ni redistribuye una fuente propietaria. Radios: 12 px en campos, 20–24 px en paneles, cápsulas en acciones. Transparencia limitada a navegación; contenido y formularios mantienen fondos legibles. Se respeta la reducción de movimiento y el contraste aumentado.

## Criterios de aceptación

- Las funciones anteriores siguen accesibles en los tres perfiles.
- La navegación móvil no exige desplazamiento horizontal y tiene cinco destinos visibles.
- Se puede abrir Más, navegar al análisis y acceder a respaldos/configuración en móvil.
- Añadir y editar un movimiento actualiza el resumen y sobrevive a una recarga.
- Web adaptable a 320, 390, 768 y 1440 px; apariencia clara y oscura.
- Compilación, pruebas y análisis estático web; comprobación TypeScript de la app y exportación si el entorno lo permite.
- Capturas reales del resultado y registro de limitaciones. La instalación en iPhone/Android físico y los nuevos binarios requieren validación específica.

## Resultado de la verificación

- Vitest: 98 pruebas aprobadas, 10 archivos; incluye los modelos compartidos de la app.
- Node: 75 pruebas aprobadas de almacenamiento, respaldos, monedas, CSV, planificación y contratos financieros.
- Compilación Vite de producción aprobada. Conserva las advertencias existentes sobre el script externo GSAP y el tamaño del paquete de gráficos.
- ESLint: cero errores; cuatro advertencias existentes en `CsvUploader.jsx` y `FinancialIntelligence.jsx`.
- TypeScript de la app: aprobado sin errores.
- Exportación Expo para web aprobada, 1250 módulos. Se abrió la exportación de producción en Chromium, se completó el perfil con ejemplos y se navegó desde Resumen a Planificar.
- Exportación final Expo para las tres plataformas aprobada: web, iOS (1777 módulos, Hermes) y Android (1775 módulos, Hermes), en `outputs/apple-mobile/`. Son paquetes de recursos de la app, no instaladores firmados.
- Chromium: 92 combinaciones de sección, perfil y ancho, incluyendo 320, 390, 768 y 1440 px; sin desbordamiento del documento ni errores JavaScript. La tabla se transforma en registros adaptados a móvil y conserva fecha, clasificación, categoría, importe, fuente, edición y archivo.
- Flujos: navegación móvil con cinco destinos; Más → Fugas, configuración y exportación de respaldo; creación, búsqueda y edición de un ingreso con persistencia después de recargar; modo claro/oscuro y conservación del azul; navegación por teclado con Saltar al contenido.

Ejecución reproducible: iniciar Vite y ejecutar `python scripts/check-apple-ui.py --url http://127.0.0.1:5180`. Las capturas y `verification.json` se guardan en `qa/apple/` (artefactos locales excluidos de Git).

La web 2.7 ya se ha desplegado al dominio público y comprobado en escritorio y móvil. El APK Android 1.4 se ha compilado y firmado con el certificado anterior; su contenido, paquete, versión y alineamiento nativo se han verificado. El catálogo y la prueba de descarga completa se describen en [Distribución](DISTRIBUTION.md). La exportación web y la comprobación de tipos no sustituyen una prueba en Android o iPhone físico. No se ha generado un IPA firmado.


## Publicación verificada

Web 2.7 y Android 1.4 publicados y comprobados en el dominio canónico. Consulta [la evidencia de distribución y sus límites](APPLE-DEPLOYMENT-2026-11-03.md).
