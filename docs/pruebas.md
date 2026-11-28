# Verificación del rediseño

Pruebas del 27 de noviembre de 2026 en el navegador integrado de Codex.

| Prueba | Resultado |
|---|---|
| Sintaxis de los módulos y generación del HTML autónomo | Ejecutadas con Node.js. La página y su ficha cargaron con las imágenes embebidas en el HTML autónomo. |
| Cartelera responsiva | Sin desbordamiento horizontal del documento a 360, 389, 430, 440, 769, 1280, 1440 y 1921 píxeles CSS medidos. Se revisaron visualmente 440 y 1440. |
| Imágenes y controles del catálogo | Se corrigió el recorte del arte de la promoción y de tres pósteres. Se comprobó la carga del material, el carrusel de escritorio y el estado de búsqueda sin coincidencias. |
| Vista rápida | Se abrió desde un póster y se cerró con Escape. «Ver más» abrió la ficha con formatos, fechas y horarios. |
| Compra de dos boletos | Adulto $80 + menor $72 + dos cargos de $8 dio $168 MXN. Se verificaron los mismos datos en compra y boleto. |
| Asientos y boletos | Se bloquearon el avance sin asientos, la selección de ocupados, la resta bajo cero y las cantidades distintas del número de asientos. |
| Edición de compra | Al volver a asientos y boletos se conservaron los datos vigentes. Se verificaron el aviso al cambiar de horario, la opción de conservarlo y la cancelación con regreso a la ficha. |
| Mapa móvil | Selección y ampliación funcionales. El documento conservó los 440 px de ancho. |
| Resumen y temporizador | Abrir el detalle conservó la selección. Se verificó que el reloj siguiera avanzando entre etapas y emitiera el aviso de último minuto. Tras cinco minutos reales, volvió a los horarios y la nueva reserva empezó con cero asientos. |
| Pago de prueba | Se verificaron la validación de dominio, el rechazo recuperable y la aprobación con confirmación. |
| Boletos activos y QR | La compra apareció en Boletos activos. Un decodificador independiente leyó el identificador de orden representado por el QR. |
| Servicios auxiliares | Se verificaron favoritos, vista de cartelera por cine, vinculación Loop, alta y baja en Wallet, edición de perfil, registro, recuperación e inicio de sesión ficticios. |

## Pendientes

Pruebas sistemáticas con lectores de pantalla y dispositivos físicos, auditoría completa de WCAG 2.2 AA y reproducción de todos los medios externos. La versión autónoma se ejercitó mediante HTTP local. Las integraciones reales de producción quedan fuera del alcance académico.
