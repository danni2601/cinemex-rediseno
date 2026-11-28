# Memoria de diseño · Cinemex

## Concepto y usuario

La experiencia cinematográfica empieza en la cartelera. Está dirigida a personas que quieren comparar películas, volver a su cine favorito y reservar asientos con claridad desde el móvil o desde una computadora.

La exploración combina un destacado, promociones y carruseles. La ficha rápida reúne la información necesaria para decidir si conviene abrir el detalle. El flujo de compra mantiene los datos de la función, el importe y el tiempo restante a la vista en cada etapa. La confirmación lleva directamente al boleto.

## Referencias

Las 11 pantallas «iPhone 18 Pro Max» adjuntas se tomaron como referencia visual. Los archivos 1 y 2 definen bienvenida e ingreso. El 3 define Loop. El 5 y el 6 definen cartelera y catálogo. El 8 define el aviso de reserva, el 10–12 el mapa y sus estados, el 13 los contadores y el 14 el resumen desplegable. El PNG original se conserva sin redibujarlo. El texto del brief aporta la rúbrica y la especificación de pantallas secundarias. Las capturas de la app original y la tabla gráfica de evaluación mencionadas en el brief no venían entre los archivos adjuntos a la solicitud.

Las pantallas de cartelera aportan directamente el material extraído para pósteres, promoción y fondo del destacado. Los pósteres de los extremos aparecían parcialmente fuera del encuadre, por lo que esos recortes conservan parte de la imagen original. El recorte de Loop conserva la tarjeta de la propuesta.

## Arquitectura de información

| Área | Contenido |
|---|---|
| Cartelera | Destacado, accesos rápidos, búsqueda, promociones, estrenos, catálogo general, preventas y próximos estrenos |
| Película | Vista rápida, ficha completa, tráiler disponible, cine, fecha, formato y funciones |
| Cines | Complejos por nombre y zona, favoritos, cartelera por complejo y próximas funciones |
| Compra | Asientos, tipos de boleto, resumen, pago y confirmación |
| Boletos activos | Compras próximas y apertura del boleto digital |
| Perfil | Cuenta demo, preferencias, historial, favoritos y acceso a Loop |
| Loop y Wallet | Vinculación, beneficios, puntos, movimientos, cupones y métodos ficticios |
| Menú | Próximas funciones, zonas, promociones, FAQ y cierre de sesión |

### Recorrido de compra

```mermaid
flowchart TD
  A["Cartelera"] --> B["Vista rápida"]
  B --> C["Ficha y función"]
  C --> D["Aviso de cinco minutos"]
  D --> E["1/4 · Asientos"]
  E --> F["2/4 · Boletos"]
  F --> G["3/4 · Resumen"]
  G --> H["4/4 · Medio de pago"]
  H -->|Aprobado| I["Confirmación"]
  H -->|Rechazado| H
  I --> J["Boletos activos"]
  G -->|Editar selección| E
  G -->|Editar cantidades| F
  E -->|Tiempo agotado| C
```

Al cambiar de horario, se comprueba la disponibilidad de los lugares elegidos. Se conservan los asientos disponibles y se ajusta la cantidad de boletos a la nueva selección. El cargo de servicio se calcula a $8 MXN por boleto de demostración. El QR codifica el identificador de la orden.

## Sistema de diseño

| Token CSS | Valor o uso |
|---|---|
| `--color-primary` | #FF0B35 para marca, franja y acentos |
| `--color-primary-dark` | #B00A25 para acciones primarias con texto blanco |
| `--color-background` | #0D0B0B para el fondo cinematográfico |
| `--color-surface` | #211517 para tarjetas y capas |
| `--color-text-primary` | #FFFFFF |
| `--color-text-secondary` | #E0CFD2 |
| `--color-border` | #735B60 |
| `--color-error` y `--color-success` | #FF9DA9 y #9CE2AB |
| `--gradient-brand` | Rojo intenso, burdeos y negro |
| `--gradient-checkout` | Rojo concentrado arriba y negro detrás del mapa |
| Acento de clasificación | Amarillo #F4DD55 con texto oscuro |

Inter, Helvetica Neue y Arial forman la pila tipográfica. Los títulos son gruesos, las etiquetas del catálogo están en mayúsculas y el importe se distingue por peso y tamaño. La escala de espaciado parte de 4 y 8 px y se adapta al ancho disponible. Las tarjetas tienen esquinas redondeadas y sombras contenidas.

| Componente | Estados y respuesta |
|---|---|
| Acción primaria, secundaria, icono | Reposo, hover, foco visible, pulsación y deshabilitado |
| Carrusel, póster y promoción | Desplazamiento horizontal, selección y vista rápida |
| Diálogo, panel inferior y menú | Apertura animada, fondo atenuado, cierre con mando, Escape o fondo y retorno del foco |
| Campo, fecha, formato y horario | Etiqueta, selección, validación, aviso de error, agotado y próximo a comenzar |
| Asiento | Contorno para disponible, marca de verificación para seleccionado y cruz para ocupado. El nombre accesible incluye el estado |
| Contador | Suma y resta hasta el límite de asientos, con retroalimentación sobre boletos pendientes |
| Resumen y reloj | Actualización del importe, panel ampliable, aviso de último minuto y expiración |
| Pago y boleto | Procesamiento, rechazo recuperable, confirmación, boleto próximo, utilizado y vencido |

## Aplicación de las diez heurísticas de Nielsen

| Principio | Aplicación |
|---|---|
| 1. Visibilidad del estado | Progreso 1/4 a 4/4, reloj, estados de horario y feedback de pago |
| 2. Correspondencia con el mundo real | Sala, formato, clasificación, pantalla y filas A a K |
| 3. Control y libertad | Escape, regreso, edición, cancelación y confirmación antes de cambiar una sesión |
| 4. Consistencia | Colores, etiquetas, iconos y acciones compartidos entre tamaños |
| 5. Prevención de errores | Asientos ocupados deshabilitados, una entrada por asiento elegido y bloqueo de pago repetido |
| 6. Reconocimiento antes que recuerdo | Contexto de función y detalle de compra disponibles durante todo el recorrido |
| 7. Flexibilidad y eficiencia | Buscador, cines favoritos y accesos a próximas funciones |
| 8. Diseño estético y minimalista | Los pósteres llevan solo las etiquetas de preventa o de fecha cuando corresponde |
| 9. Reconocimiento y recuperación | Mensaje de pago rechazado con reintento, expiración con retorno a horarios y estados vacíos con una acción |
| 10. Ayuda | Asistente con preguntas frecuentes, instrucciones junto a los campos y guía de demostración |

## Comportamiento responsivo y accesibilidad

En móvil, la cartelera conserva el póster centrado, la franja antes del título y la barra inferior. La vista rápida emerge desde abajo y el resumen de compra se abre desde el total inferior. El mapa cabe a la vista y se puede ampliar con desplazamiento horizontal local.

En tableta pasan a mostrarse el encabezado horizontal y dos columnas cuando hay espacio. En escritorio, el destacado utiliza el paisaje del póster como fondo y presenta las acciones junto al arte. Los carruseles tienen controles por teclado y botones de avance. El checkout conserva un resumen lateral y el total fijo abajo.

Se usan controles nativos, etiquetas de formulario, nombres accesibles para los iconos, foco visible, navegación por teclado con enlace de salto y soporte de movimiento reducido. Los asientos compactos tienen su control de ampliación. Se aplicaron prácticas de WCAG 2.2 AA como objetivo de diseño. La revisión no equivale a una certificación de conformidad.

## Alcance y fuentes

Cartelera, duraciones, clasificaciones, fechas, cines, disponibilidad, tarifas, movimientos, términos, preferencias y perfiles son datos de demostración. La reserva dura cinco minutos durante la navegación interna. Una recarga inicia una sesión nueva. El pago usa un resultado seleccionable y métodos ficticios. Las órdenes se guardan en el navegador y solo demuestran el recorrido académico. El registro guarda un perfil de prueba local y usa una contraseña pública compartida. No se almacenan contraseñas ni datos bancarios.

- Tráiler de Amanecer en la Cosecha. [Lionsgate](https://www.youtube.com/watch?v=fS35YSjopjE)
- Material oficial de Godzilla Minus Zero. [TOHO](https://godzilla.com/pages/godzilla-minus-zero)
- Promoción de Alfonso Herrera. [Episodio del podcast de Cinemex](https://podcasts.apple.com/mx/podcast/167-alfonso-herrera-en-el-gato-con-sombrero/id1702787510?i=1000800304800)
