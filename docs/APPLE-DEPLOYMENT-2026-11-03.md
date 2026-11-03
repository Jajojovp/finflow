# Publicación Apple · 3 de noviembre de 2026

La web 2.7.0 y Android 1.4.0 están publicados y verificados en https://finflow.sysora.io/. La página https://finflow.sysora.io/descargar/ muestra la nueva descarga.

## Procedencia y artefactos

- Web: `ec5da4ddcf6add820261f40dcd193b5a35782477`.
- APK: `faa85bc84afe13ad1cdfe09fd7bb800095203147`, paquete `io.sysora.finflow`, código 6, ARM64, Android 7+.
- APK público: 45,771,461 bytes.
- SHA-256: `61c2dee45e7d15ba3eafb16307e1a31fd1ec66bf04b28ef929632c48cdae5b92`.
- Firma v2 y certificado anterior: `4420a145b7a3ecb0b505980eb85b400e452b4cb7e37885ad3590d91a96ff1d66`.

## Comprobaciones

- 18 archivos públicos comparados byte a byte con la compilación de producción.
- Descarga completa del APK servido, tamaño y SHA-256 iguales al recibo firmado.
- Enlaces 1.0.0, 1.0.1, 1.1.0, 1.2.0 y 1.3.0: HTTP 302 al APK 1.4.0.
- Configuración Google conservada: el endpoint de sesión continúa con `configured: true`. No se modificó `.finflow-auth` ni se inició sesión como otra persona.
- Paquete y versión Android comprobados; aplicación no depurable; alineamiento ZIP de 16 KB y 26 bibliotecas ELF verificados.
- Interfaz pública revisada en escritorio y a 390 px: cinco accesos móviles, azul original `#3478ee`, sin desbordamiento. Resumen, planificación, respaldos y página de descargas comprobados sin errores JavaScript en los recorridos revisados.
- Se conservan las 173 pruebas aprobadas de la entrega; el contrato de descargas se volvió a comprobar al preparar esta publicación.

La evidencia detallada está en `outputs/apple-release/public-verification.json`, `outputs/apple-release/package-verification.json`, `outputs/android/artifact-verification-1.4.0.json`, `outputs/android/native-layout-1.4.0.json` y `qa/apple/published-*.png` (artefactos locales excluidos de Git).

## Reversión

La publicación anterior se conserva en el archivo local `../outputs/finflow_20261031_crecimiento_full.zip`, SHA-256 `9fa4e9560b26716dea1054566053dc38b56280cd4510869cc6207b2cafd4d6ef`, con web 2.6.0 y Android 1.3.0. Sus metadatos coinciden con el estado público anterior guardado en `outputs/apple-release/before-deploy.json`. Se puede volver a extraer sobre la carpeta existente de FinFlow, preservando la configuración privada de Google externa a la raíz pública. Los activos compilados anteriores se conservan en el servidor para mantener operativas las pestañas abiertas.

El paquete completo nuevo está en `outputs/apple-release/finflow-2.7.0-android-1.4.0.zip`; el catálogo y los metadatos se activaron después de completar la subida del nuevo APK.

## Límites comprobados

ADB no encontró teléfonos conectados. No se probó instalación o apertura en Android físico. iPhone/iPad disponen de la web instalable actualizada; TestFlight/App Store sigue pendiente de la cuenta y firma Apple. No se generó ni publicó un IPA. No se modificó el Site privado que tiene su conexión pendiente.

Verificación pública completada: 2026-11-03T21:21:33Z.
