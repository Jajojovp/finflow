# FinFlow — piloto privado de negocio e integración
Base original: rama main, commit 4ee8ed6. Se conserva la aplicación React/Vite y el motor financiero.
No es la versión desplegada, no afirmar que las cuentas externas están conectadas.

## Arranque local
Requiere Node 22 o superior para el piloto.
1. npm ci
2. npm test
3. npm run test:integration
4. npm run build
5. Define tres tokens aleatorios distintos en el gestor de secretos de tu servidor; no los pegues en GitHub ni en VITE_*.
   - FINFLOW_ADMIN_TOKEN (leer espacios; importar finanzas; registrar/sincronizar)
   - FINFLOW_SYSORA_TOKEN (solo POST events de Sysora)
   - FINFLOW_TERRENNOVA_TOKEN (solo POST events de Terrennova)
   - FINFLOW_STORE=/ruta/privada/persistente/finflow.json
   - HOST=127.0.0.1, PORT=3010
6. npm run start:integration
7. Abre http://127.0.0.1:3010/operations, selecciona Sysora o Terrennova y conecta con el token admin.
   Para desarrollo: inicia el servidor de integración en 3010 y npm run dev en paralelo. Vite tiene proxy local.

La demo original permanece separada (USD). Ambos negocios parten sin datos, en CLP. CSV válido:
month,revenue,expenses,cash,budget
2026-12,0,25000,75000,0

Los importes de ejemplo son sintéticos: no subir a espacios reales. El saldo de caja es un dato ingresado/importado y revenue-expenses no equivale a cashflow bancario. FinFlow no sustituye contabilidad oficial.

## Conectar fuentes
POST /api/finflow/v1/workspaces/sysora/events
POST /api/finflow/v1/workspaces/terrennova/events
Content-Type: application/json; Authorization: Bearer <token de ese espacio>
{
  "id":"id-evento-estable-del-sistema-origen",
  "kind":"lead.created",
  "subject":"Referencia interna no sensible",
  "mode":"test",
  "occurredAt":"2026-12-22T10:00:00Z"
}
Un reintento debe conservar el mismo ID, fecha y contenido, no crear otro evento. El código HTTP 201 significa evento almacenado; 200 con duplicate:true significa ya almacenado; 409 indica conflicto. El modo real lo certifica el responsable del sistema origen; no confundir registros de prueba con ventas o financiación. Monto opcional no negativo + currency CLP solamente para los tipos de propuesta/venta/financiación.

Sysora: un webhook **desde el servidor** del formulario después de persistir un lead, no desde el navegador. Envía solo un identificador opaco, fecha y tipo. Un adaptador Gmail/CRM puede emitir lead.replied o proposal.sent tras confirmación, y deal.won tras venta real. No enviar mails desde este piloto. Validar consentimientos, deduplicación, bajas y retención antes de habilitar datos reales.
Terrennova: desde el servidor de seguimiento emitir partner.contacted, partner.replied, funding.requested, funding.confirmed, project.started. El catálogo público de Integridad Hídrica se consulta vía botón (solo lectura). Se registra como test, con número de entidades, no como una medida ambiental real ni confirmación de cumplimiento.
- POST /api/finflow/v1/workspaces/terrennova/sync-water con token admin.
- Si el proveedor no responde, devuelve 502 y preserva la última información. No fabrica datos.
- Ejemplo de emisión desde una máquina autorizada: node scripts/publish-event.mjs sysora lead.created stable-id "Lead sin PII" test
- Para reintentar el mismo envío, fija FINFLOW_EVENT_OCCURRED_AT en la fecha original.

Gmail, Meta/WhatsApp, Ads, Analytics, otros observatorios y sus formularios aún requieren conectores/credenciales autorizados. Este código no incorpora contraseñas, API keys reales ni datos privados.

## Despliegue
Para el servidor propio: usa un proceso Node de una sola instancia y volumen persistente privado con backups, reverse proxy HTTPS, acceso privado (VPN o autenticación de acceso antes de la página), límites de solicitudes y rotación de tokens. No publicar el puerto del backend directamente. El JSON piloto garantiza deduplicación en un único proceso; producción multiinstancia debe usar PostgreSQL y restricciones de unicidad por workspace/source ID. Revisar autenticación de usuarios, RBAC, auditoría, recuperación y privacidad antes de uso con terceros. No activar ejecución de pagos, envíos externos, alertas de emergencia ni cambios de campaña automáticamente.

## Pruebas
- npm test (motor original y pruebas de importación/zero revenue).
- npm run test:integration (servidor Node: separación de espacios, autorización por token, persistencia, duplicados, errores de red y simulación).
- npm run build.
- Verificación UI Playwright desktop y móvil: abrir Operations, autenticación, importar mes ingresos cero, navegar dashboard (3 meses de autonomía para caja 75.000/gasto 25.000), registrar eventos distintos por espacio, desconectar; comprobar no hay errores de página ni desbordamiento horizontal.
- La consulta del catálogo en vivo debe probarse desde el VPS de destino; en el entorno de trabajo la conexión HTTP directa expiró, el conector del observatorio devolvió 41 cuerpos de agua. Las pruebas de servidor usan una respuesta controlada y verifican que los fallos no se conviertan en datos.

## Indicadores y próximos pasos
Primero valida el flujo: entrada real → evento deduplicado → clasificación/revisión → tarea humana. La bandeja deriva sugerencias por tipo de evento y registra las revisiones humanas, sin efectuar acciones externas. Luego conectar CRM y Gmail, costes/cobros, panel de embudo, modelos ambientales y propuestas del agente; las cuentas deben estar separadas. Un dato pendiente o un financiamiento solicitado no es dinero disponible.

Para repetir la prueba UI, instala Playwright localmente (sin modificar las dependencias de producción): npm install --no-save --package-lock=false playwright && npx playwright install chromium. Después de compilar: node scripts/verify-ui.cjs. El test usa almacenamiento temporal, tokens de prueba y puerto efímero. No toca ningún servidor comercial.

## Compatibilidad con Business OS ya publicado (no reemplazarlo)
El 22 dic. se verificó la pantalla real /business/ → Integraciones → Usar una API → Ver formato JSON.
El frontend existente usa cinco indicadores y requiere URL HTTPS y CORS. Se añadió una API de lectura independiente:
- FINFLOW_SYSORA_READ_TOKEN y FINFLOW_TERRENNOVA_READ_TOKEN: dos secretos distintos de los tokens de escritura o de administración (mínimo 24 caracteres).
- GET https://<host-api>/api/finflow/v1/business/sysora/2026-12
- GET https://<host-api>/api/finflow/v1/business/terrennova/2026-12
- Authorization: Bearer <token de solo lectura del espacio>
- Origen permitido: https://finflow.sysora.io
- Respuesta exacta: {"ingresos":12000000,"gastos":10320000,"capacidad":85,"publicidad":600000,"vencido":720000,"moneda":"CLP","periodo":"2026-12"}
- Estos importes son el ejemplo de formato del Business OS, NO los datos de Sysora ni Terrennova.
- Para producir una respuesta efectiva, importar desde el panel privado un CSV con columnas month,revenue,expenses,cash,capacityUsed,adSpend,overdue. La capacidad es un porcentaje 0–100, no una fracción. Sin estos datos la API devuelve 422 y lista faltantes; no imputa ceros.
- CORS sólo para el dominio FinFlow, OPTIONS permite GET/Authorization; token aislado por espacio y sin acceso a eventos ni a escritura.
- El endpoint puede alojarse como servicio privado en el VPS detrás de HTTPS. En Business OS elige la empresa correspondiente y el periodo, pega la URL HTTPS sin parámetros y el token limitado, consulta y revisa los valores antes de guardar.
- La versión Business OS actualmente guarda localmente. La API de lectura evita duplicar ni reemplazar su frontend, pero la persistencia en servidor del estado de interfaz de Business OS requerirá su código fuente real. No se ha publicado ni conectado aún.
