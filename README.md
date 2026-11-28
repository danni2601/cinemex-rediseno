# Cinemex · Rediseño UX/UI

Aplicación web responsiva de exploración cinematográfica y compra simulada de boletos para una evaluación académica.

## Abrir la demostración

Abre **Demo Cinemex.html** con Firefox, Chrome, Edge o Safari. El archivo incluye el código y las imágenes. Los tráilers y el episodio promocional se abren en sus sitios de origen y requieren internet.

Para trabajar con el código fuente, abre una terminal dentro de esta carpeta:

```sh
python3 -m http.server 8080
```

Visita `http://localhost:8080`. Usa un origen HTTP local para ejecutar `index.html`, que carga módulos ES. Para regenerar la demostración autónoma tras editar el proyecto, ejecuta `node build.mjs` con Node.js 20 o superior.

No hay dependencias que instalar. La aplicación usa HTML, módulos JavaScript, CSS y navegación por fragmentos.

## Demostración guiada

1. Abre un póster de **Estrenos** para ver su ficha rápida. Pulsa **Ver más**.
2. Elige cine, fecha y un horario disponible. Pulsa **Comprar boletos**.
3. Acepta el aviso de cinco minutos. Selecciona dos asientos disponibles y continúa.
4. Asigna un boleto de **Adulto** y uno de **Menor**. Verifica $152 de subtotal, $16 de servicio y **$168 MXN** de total.
5. Abre **Ver detalle**, comprueba la sesión y los asientos y cierra el panel. Avanza al resumen y al pago.
6. Escribe `alex@example.com` y acepta las condiciones de demostración. Prueba primero **Pago rechazado**. Después selecciona **Pago aprobado** y finaliza.
7. Abre **Ver mis boletos** para consultar el boleto y su código QR. También está en **Perfil → Historial de compras**.

- Cuenta de prueba: `alex@example.com` y contraseña `Cinemex123`. El registro local usa la misma contraseña compartida de demostración.
- Cinemex Loop: utiliza `30868100000000`.
- Los datos de la cuenta ficticia, favoritos, Wallet, Loop y boletos se guardan en el navegador. Usa una ventana privada para una presentación con datos vacíos.

## Archivos

- `index.html` y `src/` contienen la versión modular.
- `assets/` incluye el PNG del logotipo y los recortes derivados de las referencias.
- `build.mjs` genera la versión HTML autónoma.
- [Memoria de diseño](docs/diseno.md) contiene la arquitectura, el flujo, los tokens, las heurísticas y las decisiones.
- [Verificación](docs/pruebas.md) contiene los resultados y las pruebas pendientes.
