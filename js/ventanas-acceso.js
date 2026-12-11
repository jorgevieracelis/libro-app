'use strict';
/* Novedades, ventanas, instalación, ingreso y registro */
/* ---------- Versión y novedades ---------- */
/* Para cada mejora nueva: subir APP_VERSION, agregar una entrada ARRIBA de NOVEDADES y subir el service worker. */
const APP_VERSION='2.35.1';
const NOVEDADES=[
 {v:'2.35.1', fecha:'11 dic 2026', items:[
  'Pantalla de entrada más limpia: arriba solo «creado por: D.V.O» y el versículo (Salmo 127:1) quedó debajo del botón Entrar'
 ]},
 {v:'2.35.0', fecha:'11 dic 2026', items:[
  'La app se llama ahora «Cimenta» (finanzas del hogar con propósito), creada por D.V.O. «Si Dios no construye la casa, en vano trabajan los que la edifican» (Salmo 127:1). Tus datos, tu clave y tus respaldos no cambian'
 ]},
 {v:'2.34.0', fecha:'11 dic 2026', items:[
  'La app tiene nombre nuevo: «Finanzas del Hogar en Orden» (en el ícono del teléfono: «Hogar en Orden») y un lema nuevo: «Tu hogar, tu dinero, con propósito». Todo lo demás sigue igual: tus datos, tu clave y tus respaldos no cambian'
 ]},
 {v:'2.33.0', fecha:'11 dic 2026', items:[
  'Fotos y PDF de tickets más confiables: al tomar una foto o elegir un archivo, la app busca primero el QR de la factura electrónica (también en tickets largos y en PDF). Si lo encuentra, el monto y la fecha salen exactos',
  'Si no hay QR, la app lee el texto como antes, pero ahora marca el monto en naranja como «sugerido» y te avisa que lo compares con el ticket. En Compras, el total del QR sirve para comprobar la suma de los productos'
 ]},
 {v:'2.32.1', fecha:'11 dic 2026', items:[
  'Videos de ayuda nuevos: «H7. QR de facturas y voz», «A8. Simulador de deudas y Pesos de hoy» y «A9. Tarjeta, aguinaldo, hogar y avisos». En el computador, tres más en el bloque Computador: planilla y reporte anual, plantilla y panel, y respaldo en carpeta',
  'La guía en PDF crece a 21 páginas: explica el QR, la voz, compartir hacia la app, los asistentes nuevos y toda la versión de computador con capturas'
 ]},
 {v:'2.32.0', fecha:'11 dic 2026', items:[
  'Asistentes nuevos para todos: Simulador de deudas (¿y si pago más cada mes?), Pesos de hoy (tus gastos con la inflación), Calendario de la tarjeta (cuotas, cierre y vencimiento), Gastos grandes y aguinaldo, Hogar compartido (quién cargó cada gasto) y Avisos de vencimientos',
  'Celular: en la compra rápida (＋) ahora puedes escanear el QR de una factura electrónica o decir el gasto con la voz («gasté cuatro mil quinientos en la farmacia»). Si instalaste la app desde Chrome, también aparece en el menú «Compartir» y tiene accesos directos al mantener pulsado el ícono',
  'Computador: Planilla del año (los 12 meses en una tabla), Reporte anual para imprimir o guardar en PDF, Conciliar con el banco (extracto CSV o Excel), Plantilla de mes, Panel a tu gusto para ordenar el Resumen y Respaldo diario en una carpeta (por ejemplo la de Google Drive o OneDrive)'
 ]},
 {v:'2.31.0', fecha:'10 dic 2026', items:[
  'Computador: Ctrl+K abre un buscador para ir a cualquier pantalla, ejecutar acciones o encontrar un gasto en todos tus meses. G va a una fecha del calendario y Ctrl+Z deshace el último cambio',
  'Computador: en el Libro, Enter y las flechas te mueven entre líneas; clic derecho en una línea (detalle, pagado, duplicar, eliminar); Ctrl o Mayús + clic selecciona varias y la barra de abajo suma y promedia; Alt + clic abre el panel con su historial y nota',
  'Computador: arrastra una foto, PDF, Excel o CSV sobre la app para cargarlo; el Resumen se ve en columnas; el gráfico del año muestra el detalle al pasar el mouse y abre el mes con un clic; puedes exportar el mes a Excel, imprimir y abrir una pantalla en otra ventana. Al volver, la app abre en la última pantalla que usaste',
  'Computador: nueva «Guía de atajos» en Más → Opciones (solo se ve en el computador; también con la tecla ?) y un video nuevo de atajos en Videos de ayuda'
 ]},
 {v:'2.30.3', fecha:'10 dic 2026', items:[
  'Versión de computador más cómoda: botón «＋ Agregar» arriba (ya no tapa nada), cuatro cifras más en la tarjeta de balance del Resumen, una sola fila vacía por lista, encabezados de tabla suaves, filas que se iluminan al pasar el mouse y cabecera más oscura en el tema oscuro',
  'Atajos de teclado en el computador: N abre la compra rápida; 1, 2, 3 y 4 van a Resumen, Libro, Compras y Calendario (no actúan mientras escribes)'
 ]},
 {v:'2.30.2', fecha:'10 dic 2026', items:[
  'Sonidos arreglados: ahora la app despierta el audio del teléfono con tu primer toque y los sonidos suenan más fuerte. El botón «Probar los sonidos» te avisa si algo lo impide (por ejemplo, el volumen de multimedia en cero o el modo silencio)'
 ]},
 {v:'2.30.1', fecha:'10 dic 2026', items:[
  'Cuadros más limpios y modernos en toda la app (Libro, Compras, Calendario, Metas, Asistentes y Herramientas): la cabecera toma el color de tu tema y, debajo, las líneas se separan solo con rayas finas, sin cajas ni cambios de color de fondo. En el tema oscuro la cabecera se ve más clara'
 ]},
 {v:'2.30.0', fecha:'10 dic 2026', items:[
  'Cuadros desplegables más modernos: al abrirse, la cabecera se tiñe con el color del tema que elijas en Más → Opciones → Apariencia y cada línea se ve como una tarjeta flotante',
  'Nueva tipografía Manrope, guardada dentro de la app (funciona sin internet)'
 ]},
 {v:'2.29.0', fecha:'6 dic 2026', items:[
  'Animaciones suaves y cortas: los montos del Resumen cuentan hasta su valor al abrir la pestaña, el ✓ de pago da un saltito y al cumplir una meta aparece un confeti de un segundo. Se apagan en Más → Opciones → Animaciones (y solas si el teléfono tiene «reducir animaciones»)'
 ]},
 {v:'2.28.1', fecha:'6 dic 2026', items:[
  'Arreglo: la tarjeta «Sonido y vibración» no aparecía en Más → Opciones (quedaba escondida en otra pantalla). Ahora está en Opciones, entre Apariencia y Moneda, para activar o apagar los sonidos y la vibración'
 ]},
 {v:'2.28.0', fecha:'6 dic 2026', items:[
  'Sonidos y vibración suaves, pocos a propósito: al marcar o desmarcar un pago con ✓, al guardar una compra, al cumplir una meta y al pasarte de un tope. Se activan o se apagan por separado en Más → Opciones → Sonido y vibración (hay un botón para probarlos). Con el teléfono en silencio no suena nada'
 ]},
 {v:'2.27.1', fecha:'6 dic 2026', items:[
  'Videos de ayuda: los tres bloques ahora aparecen plegados (cerrados) al abrir, y se abren o se cierran al tocar su flecha. Si en Opciones elegiste «Recuadros fijos», aparecen abiertos'
 ]},
 {v:'2.27.0', fecha:'6 dic 2026', items:[
  'Herramientas: nueva «Planificación de eventos y fiestas» (cumpleaños, Navidad, Año Nuevo, aniversario y más): presupuesto con gasto estimado y real, invitados con confirmación, tareas con fecha y anotaciones, y un resumen con lo que te queda y el costo por persona. Hay un video nuevo que lo explica (bloque Herramientas, ahora con 6 videos)',
  'Videos de ayuda: ahora los bloques (La app paso a paso, Herramientas y Asistentes) se abren y se cierran de verdad al tocar la flecha, también en teléfonos más viejos'
 ]},
 {v:'2.26.1', fecha:'6 dic 2026', items:[
  'Arreglo: en el Libro, las secciones ahora se ven de verdad en este orden en el teléfono y en la computadora: Ingresos fijos, Ingresos variables, Egresos fijos, Egresos variables y, al final, Plataformas y suscripciones (en la versión anterior el orden visual no cambiaba)'
 ]},
 {v:'2.26.0', fecha:'6 dic 2026', items:[
  'Libro: ahora las secciones van en este orden: Ingresos fijos, Ingresos variables, Egresos fijos, Egresos variables y, al final, Plataformas y suscripciones',
  'Ingresos: nueva etiqueta «Corresponde a…» para anotar de qué mes es un cobro (por ejemplo, un sueldo que se cobra con un mes de atraso). Solo es una etiqueta: el dinero se suma en el mes donde lo anotas',
  'Videos de ayuda: la lista tiene tres bloques con flecha para abrir y cerrar (La app paso a paso, Herramientas y Asistentes)',
  'Pantalla de inicio y de ingreso nuevas: logo con aro, barras animadas de fondo y barra de carga; el bloqueo con PIN o huella usa el mismo diseño'
 ]},
 {v:'2.25.1', fecha:'5 dic 2026', items:[
  'Arreglo: si abrías la app con poca señal justo después de una actualización, podía aparecer «Falta configurar Firebase». Ahora la app guarda ese archivo y, si no logra bajarlo, avisa que no hay buena señal y se reintenta sola'
 ]},
 {v:'2.25.0', fecha:'5 dic 2026', items:[
  'Videos de ayuda: 12 videos nuevos, uno por función. Bloque Herramientas (buscador, ahorro en dólares, calculadoras, comercios e importar gastos, cargar un ticket) y bloque Asistentes (fondo de emergencia, simulador, gastos compartidos, suscripciones, reporte del mes, alertas y largo plazo)',
  'La lista de videos ahora está separada en tres bloques: la app paso a paso, Herramientas y Asistentes'
 ]},
 {v:'2.24.0', fecha:'5 dic 2026', items:[
  'Compras: ahora hay dos botones para cargar un ticket: «Tomar foto al ticket» (abre la cámara, ideal para tickets chicos) y «Ticket guardado (foto o PDF)» para una foto de la galería o una factura digital',
  'El lector de tickets acierta más con tickets largos y angostos: la foto se agranda por el ancho y se lee renglón por renglón. Todo sigue leyéndose dentro de tu teléfono'
 ]},
 {v:'2.23.1', fecha:'4 dic 2026', items:[
  'Apariencia: el color original de la app ahora se llama «De fábrica» (azul, con naranja en tema oscuro) y «Azul marino» es un color aparte, un azul marino puro en tema claro y oscuro. Quien tenía Azul vuelve a tener Azul marino',
  'Los iconos de la barra de abajo (Resumen, Libro, Compras, Calendario y Más) son un poco más grandes'
 ]},
 {v:'2.23.0', fecha:'4 dic 2026', items:[
  'Colores nuevos en Apariencia: ahora son 12 — Azul marino, Celeste, Rojo, Amarillo, Rosado, Morado, Verde, Turquesa, Bordo, Lila, Negro y Dorado (acabado metalizado o muy vivo). Quien tenía Azul pasa a Azul marino y quien tenía Naranja pasa a Dorado',
  'Iconos de navegación en tema claro: el relleno ahora es negro casi puro (antes blanco, que no se veía) y el contorno y la luz tienen el color vivo del tema elegido; en tema oscuro el relleno sigue blanco'
 ]},
 {v:'2.22.0', fecha:'4 dic 2026', items:[
  'Iconos de navegación nuevos: sin seleccionar son solo contorno gris; al elegir uno se dibuja en color de acento, se rellena de blanco, salta, suelta un aro de luz y queda una luz detrás (halo en el teléfono, pastilla suave en el escritorio). Respeta «reducir movimiento» del teléfono'
 ]},
 {v:'2.21.2', fecha:'4 dic 2026', items:[
  'Letra grande del teléfono: si en Ajustes pones el tamaño de letra más grande, la app ahora se adapta: la barra de abajo, el aro de «gastado» y el balance del Resumen ya no se cortan, y las tablas anchas se deslizan de lado con una sombra que lo avisa'
 ]},
 {v:'2.21.1', fecha:'4 dic 2026', items:[
  'Corregido: en la compra rápida la lista de comercios se abría sola y no se podía cerrar; ahora las sugerencias aparecen solo mientras escribes (máximo 6, los más usados primero) y se cierran al elegir uno',
  'Corregido: en el Resumen, los renglones de «Ingresos totales» y «Egresos totales» se salían de la tarjeta de color; ahora van sin recuadro y siempre caben'
 ]},
 {v:'2.21.0', fecha:'3 dic 2026', items:[
  'Gastos compartidos: los días 14-15 y los dos últimos del mes aparece un recuadro «Hoy toca mandar el resumen» con el botón «Crear resumen» para cada persona que debe algo; la ficha en Asistentes también lo avisa',
  'Gastos compartidos: al tocar «Ya pagó» puedes anotarlo de una vez como ingreso en tu libro (un solo paso en vez de dos)',
  'App de Android: recordatorio en el teléfono el día 15 y el último día del mes a las 9:00 (se activa en Gastos compartidos; hace falta instalar el APK 2.21.0)',
  'Más → Opciones → Verificación en dos pasos (opcional): protege tu cuenta con un código de 6 números de una app autenticadora. Hay que activarla una vez en Firebase'
 ]},
 {v:'2.20.0', fecha:'3 dic 2026', items:[
  'Gastos compartidos: casilla «Cada persona pone un monto distinto». Escribe cuánto le toca a cada una (lo que falte para el total lo pone quien pagó) y funciona también en los gastos que se repiten cada mes',
  'Tirar para actualizar: en la app de Android (y en la app instalada) desliza el dedo hacia abajo desde arriba de la pantalla para recargar. No hace falta cerrarla y abrirla',
  'Si la pantalla «Sigue cargando…» se queda trabada, ahora tiene el botón «Ver diagnóstico»: muestra en qué etapa se quedó y se puede copiar para mandarlo'
 ]},
 {v:'2.19.1', fecha:'3 dic 2026', items:[
  'Resumen para enviar (imagen): en la app de Android ahora se abre directo el menú de compartir (WhatsApp, etc.) en vez de guardar la imagen en Descargas. Hace falta instalar el APK nuevo (2.19.0); en el navegador ya funcionaba'
 ]},
 {v:'2.19.0', fecha:'3 dic 2026', items:[
  'Gastos compartidos: nueva casilla «Se repite todos los meses». El alquiler, la comida o los servicios que se repiten se cargan solos cada mes; si cambia un monto (por ejemplo el alquiler), lo corriges una vez en «Se repiten cada mes»',
  'Gastos compartidos: el botón ✎ en «Movimientos» te deja cambiar el monto de un gasto ya anotado (útil con servicios que varían cada mes)'
 ]},
 {v:'2.18.0', fecha:'3 dic 2026', items:[
  'Compra rápida: mientras escribes el comercio te sugiere los que ya conoces (los más usados primero) y, al elegir uno, completa solo la categoría',
  'Gastos compartidos: nuevo «Resumen para enviar (imagen)». Escribe el nombre de la persona y el período y la app arma una o varias imágenes con lo que le toca de cada gasto, menos lo que ya pagó, listas para mandar por WhatsApp'
 ]},
 {v:'2.17.3', fecha:'3 dic 2026', items:[
  'Videos de ayuda: dos videos nuevos, «11. Compras del súper» (tu lista, cadenas, Mi lista y cuánto subió o bajó cada precio) y «12. Primeros pasos» (bienvenida, compartir el hogar con tu pareja y qué hacer en un teléfono nuevo). El video «Seguridad» ahora menciona el patrón del teléfono. Ya son 13 videos'
 ]},
 {v:'2.17.2', fecha:'3 dic 2026', items:[
  'Corregido: en algunos teléfonos «Presupuesto por categoría» aparecía abierto y sin la flecha para plegarlo; ahora la flecha siempre aparece'
 ]},
 {v:'2.17.1', fecha:'2 dic 2026', items:[
  'Candado: corregido para que en la app de Android aparezca la opción de huella, rostro o patrón del teléfono'
 ]},
 {v:'2.17.0', fecha:'2 dic 2026', items:[
  'Bloqueo de la app: en la app de Android ahora puedes usar la huella, el rostro o el patrón/PIN de tu teléfono (Más → Opciones → Candado). Hace falta instalar la app (APK) nueva una sola vez',
  'La clave del hogar ya no se vuelve a pedir en el mismo teléfono: la llave se conserva al salir, por inactividad o tras demasiados intentos de PIN. Solo se pide en un teléfono nuevo',
  'Cuadros desplegables: al tocar el título ya no aparece la luz de color en todo el recuadro; solo se ilumina suavemente la flecha',
 ]},
 {v:'2.16.0', fecha:'1 dic 2026', items:[
  'Cuadros desplegables en toda la app: toca el título de un cuadro para plegarlo o abrirlo (el total sigue a la vista) y la app recuerda tu decisión. En Más → Opciones → Apariencia puedes elegir «Recuadros fijos» si los prefieres siempre abiertos, o usar «Abrir todos» y «Plegar todos». El versículo del día no se pliega',
  'Libro: las líneas que escribes en Ingresos y Egresos quedan dentro de un recuadro de color, igual que las de Plataformas',
  'Compras: nueva lupa 🔍 junto a las quincenas (o semanas) para buscar un producto en la lista donde estás o en todo el mes; al tocar un resultado te lleva a esa línea',
  'Al tocar «Salir» ya no se vuelve a pedir la clave del hogar al entrar de nuevo: la llave de cifrado se conserva en ese teléfono, también si la sesión se cierra por inactividad, por intentos de PIN o por «Olvidé mi PIN» (la clave del hogar solo se pide en un teléfono nuevo)',
  'Videos de ayuda: nuevo «10. Orden en tu app» (cuadros desplegables y búsqueda de productos) y regrabados «Anota tus ingresos y gastos» (con la nota), «Comprobantes y tickets» (cámara, foto o PDF) y «Seguridad» (ojito). Ya son 11 videos'
 ]},
 {v:'2.15.0', fecha:'1 dic 2026', items:[
  'Compra rápida (botón ＋): nuevo recuadro «Nota» para anotar qué compraste. En el Libro, esa compra muestra un ícono 📝 que abre y cierra la nota (y se puede editar); el buscador también encuentra por la nota',
  'Comprobantes (botón ＋): ahora hay dos botones, «Tomar foto» (abre la cámara) y «Elegir archivo» (foto o PDF); lee mejor las capturas en modo oscuro y muestra el monto solo con coma decimal',
  'Ojito 👁 en todos los campos de clave y PIN para ver lo que escribes y corregir sin borrar todo'
 ]},
 {v:'2.14.0', fecha:'20 nov 2026', items:[
  'Nueva sección «Asistentes» (Más → Asistentes) con 7 herramientas que usan lo que ya cargaste: Fondo de emergencia (cuántos meses de gastos tienes cubiertos), Simulador «¿y si…?», Gastos compartidos (quién le debe a quién), Suscripciones (todo lo que se cobra solo), Reporte del mes (PDF, imagen o texto), Alertas de gasto inusual y Largo plazo',
  'Metas y deudas: cada meta dice si vas adelantado o atrasado y cuánto ahorrar por quincena; las deudas se comparan lado a lado (bola de nieve contra avalancha) y puedes elegir tu estrategia',
  'Video nuevo «9. Asistentes» y videos actualizados (Conoce la app, Resumen y presupuesto, Seguridad, Análisis y control y Lo mejor de la app): ya son 10 videos cortos en Más → Videos de ayuda',
  'Presupuesto por categoría: ahora muestra cuánto te queda en cada tope y cuánto puedes gastar por día, y un botón arma los topes con el promedio de tus últimos meses'
 ]},
 {v:'2.13.0', fecha:'19 nov 2026', items:[
  'Computador: nueva barra lateral a la izquierda, con las secciones en grupos (Principal, Análisis, Planificar y Más) y las quincenas debajo de Libro y Compras. Se puede plegar a una columna de íconos con «Plegar menú» y la app recuerda cómo la dejaste. En el teléfono no cambia nada'
 ]},
 {v:'2.12.0', fecha:'19 nov 2026', items:[
  'Dos videos nuevos en Más → Videos de ayuda: «Herramientas útiles» (buscador, ahorro en dólares, calculadoras, importar y respaldar) y «Análisis y control» (Año, Comparativas, Evolución de precios, Metas y deudas, Tarjeta y fondos)'
 ]},
 {v:'2.11.0', fecha:'18 nov 2026', items:[
  'Nueva herramienta «Evolución de precios» (Más → Evolución de precios): ve qué subió (▲ rojo) y qué bajó (▼ verde) entre un mes y otro en el súper, el alquiler, las plataformas y cualquier egreso; filtra, ordena, busca y toca un artículo para ver todo su historial',
  'Al escribir el monto de un egreso o una plataforma que ya existía en un mes anterior, aparece junto al monto cuánto cambió: ▲ rojo si subió, ▼ verde si bajó',
  'Donde antes decía Mercado Pago o Ualá ahora dice «tu billetera virtual o tu banco», para que se entienda en cualquier país'
 ]},
 {v:'2.10.0', fecha:'18 nov 2026', items:[
  'Se quitó el idioma inglés: la app queda solo en español',
  'Al pulsar botones, pestañas e íconos ya no sale el recuadro naranja: el toque es del color del tema y sigue la forma de cada botón',
  'Cada lista (ingresos, egresos, tarjeta…) empieza con 4 líneas vacías; puedes agregar más con «＋ Agregar línea» o quitarlas con la ×',
  'Gráfico de egresos por categoría: ahora puedes elegirlo (torta, dona, barras horizontales, barras verticales o puntos) en Más → Opciones → Apariencia; y al cambiar de sección vuelve a mostrarse completo, sin ninguna porción marcada',
  'La app abre más rápido: usa tu hogar y tu moneda guardados en el teléfono y los confirma por detrás, y el logo de carga muestra qué está haciendo. En Opciones → Apariencia ves cuánto tardó el último arranque'
 ]},
 {v:'2.9.0', fecha:'17 nov 2026', items:[
  'Íconos nuevos: cada sección de la barra de abajo y del menú Más va dentro de una burbuja metalizada que toma el color que elijas; la sección activa se ilumina',
  'Nuevos colores metalizados en Apariencia: Rojo, Celeste, Rosado, Amarillo y Negro; el Azul ahora es un azul oscuro',
  'El calendario tiene 4 vistas: Día, Semana, Mes (la de siempre) y Año',
  'Nueva herramienta Comparativas (Más → Comparativas): compara meses, trimestres, semestres o años, con barras y evolución de los últimos 6 períodos',
  'Primer uso más corto: el correo se verifica solo al volver a la app; «Empecemos» une tu hogar y la clave de cifrado en una sola pantalla (la moneda se propone según tu país y los ajustes quedan opcionales); «Mi pareja ya tiene un hogar» es una opción clara desde el inicio; el código de recuperación se puede compartir; y la bienvenida ahora muestra lo mejor de la app, con el video de 1 minuto'
 ]},
 {v:'2.8.0', fecha:'17 nov 2026', items:[
  'Nuevo video «Lo mejor de la app» (1 minuto): un vistazo a lo que hace distinta a Libro de Finanzas (Más → Videos de ayuda)'
 ]},
 {v:'2.7.1', fecha:'17 nov 2026', items:[
  'Corregido: después de una actualización la app podía pedir de nuevo la clave del hogar aunque no hiciera falta. Ahora la llave de cifrado guardada en el teléfono solo se descarta si el error se repite, y la app le pide al navegador que no la borre por falta de espacio'
 ]},
 {v:'2.7.0', fecha:'16 nov 2026', items:[
  'Menú reorganizado: la tarjeta de crédito, el retiro de efectivo y el fondo de emergencia pasan a su propia pestaña «Tarjeta y fondos» (Más → Tarjeta y fondos); la configuración (tu hogar, cifrado, cerrar sesión por inactividad, apariencia, moneda y modalidad de cobro) pasa a «Opciones» ⚙ (Más → Opciones); y el respaldo queda en «Importación», dentro de Herramientas'
 ]},
 {v:'2.6.0', fecha:'16 nov 2026', items:[
  'Videos de ayuda: 6 videos cortos con voz y subtítulos que explican la app paso a paso (Más → Videos de ayuda, y arriba en Herramientas)'
 ]},
 {v:'2.5.0', fecha:'16 nov 2026', items:[
  'Versículos: ahora son 260 (60 nuevos sobre las promesas de Dios para sus hijos) y cambian solos cada 5 minutos; “Ver otro” sigue funcionando y no se repite ninguno hasta mostrarlos todos',
  'Compras: carga un ticket o factura desde una foto o un PDF; la app lee los productos en tu teléfono, tú eliges el supermercado o establecimiento, corriges lo que haga falta y la lista queda ordenada de la A a la Z',
  'Resumen: nueva tarjeta “De un vistazo” con cuánto puedes gastar por día, tu próximo pago, avisos del presupuesto y logros',
  'Gráfico de categorías interactivo, animaciones suaves al entrar a cada pantalla y deslizar una fila (→ pagado, ← quitar)',
  'Herramientas → Apariencia: tema automático, claro u oscuro, 5 colores e idioma English'
 ]},
 {v:'2.4.0', fecha:'16 nov 2026', items:[
  'Gastos recurrentes (Más → Metas y deudas): alquiler, internet, suscripciones… se cargan solos como egreso fijo en cada mes nuevo',
  'Año: nueva tarjeta que compara este mes con el mismo mes del año pasado (ingresos, egresos, balance y en qué categorías gastas más o menos)',
  'Importar gastos desde Excel o CSV (Más → Herramientas): cada gasto va al mes y la quincena de su fecha, y si importas el mismo archivo dos veces no se duplica',
  'Seguridad: la sesión se cierra sola si pasan varios días sin abrir la app (14 por defecto, tú eliges en Herramientas)',
  'Más legible: textos secundarios con mejor contraste, títulos y ✓ visibles en tema oscuro y botones más fáciles de tocar en el teléfono'
 ]},
 {v:'2.3.0', fecha:'16 nov 2026', items:[
  'Comprobantes de pago de tu billetera virtual o de tu banco: en el botón ＋ toca “Tomar foto” (abre la cámara) o “Elegir archivo” (foto, captura o PDF) y la app lee monto, fecha y a quién le pagaste. La lectura se hace en tu teléfono: la imagen no se envía a ningún lado',
  'La app recuerda a cada comercio con su categoría (Herramientas → Comercios recordados): la próxima vez la categoría se completa sola, y te avisa si cargas dos veces el mismo comprobante',
  'La compra rápida ahora tiene fecha y manda el gasto a la quincena o semana que corresponde'
 ]},
 {v:'2.2.0', fecha:'16 nov 2026', items:[
  'Nuevo botón flotante (+): compra rápida. Escribes concepto, monto y categoría y se guarda como egreso variable ya pagado, en el período que corresponde'
 ]},
 {v:'2.1.0', fecha:'14 nov 2026', items:[
  'Compras super/otros: la lista se ordena sola alfabéticamente por producto',
  'Todo lo que escribes (productos, descripciones, notas, nombres) empieza con mayúscula, aunque lo escribas en minúscula',
  'Los botones Papelera y Excel (.xlsx) ahora tienen el mismo estilo azul que los demás',
  'Compras: descarga una plantilla .csv en blanco, pídele a una IA que la llene con la foto de tu factura y cárgala para que se agregue sola a la lista (con botón de instrucciones para copiar)',
  'Nueva pestaña Herramientas (en Más): Buscador, Ahorro en dólares, Tu hogar, Cifrado de datos, Moneda, Modalidad de cobro y respaldos. Así Resumen queda más corta',
  'En Herramientas: calculadora con conversor de dólares, dividir un gasto entre dos y calculadora de préstamo o cuotas (no guardan nada)',
  'En Año: nuevo botón para compartir el resumen del año como texto (WhatsApp, correo, notas)',
  'Ahorro en dólares: la fecha de la meta ya no viene preelegida, la eliges tú']},
 {v:'2.0.0', fecha:'14 nov 2026', items:[
  'Cifrado de extremo a extremo: tus datos se cifran en tu teléfono antes de enviarse. Ni Google ni el creador de la app pueden leerlos',
  'Eliges una clave del hogar (la usan tú y tu pareja) y recibes un código de recuperación para guardar. Si pierdes los dos, nadie puede recuperar los datos',
  'Tus datos anteriores se cifran solos la primera vez que entras con esta versión',
  'En Herramientas → Cifrado de datos puedes cambiar la clave del hogar o generar un código de recuperación nuevo']},
 {v:'1.8.0', fecha:'14 nov 2026', items:[
  'Bienvenida de 3 pantallas la primera vez que entras (puedes volver a verla con el botón Ver bienvenida, al pie)',
  'Mensajes más amigables cuando una sección todavía está vacía (compras, metas, presupuesto y año)',
  'Nueva página para pedir la eliminación de tu cuenta y tus datos']},
 {v:'1.7.1', fecha:'14 nov 2026', items:[
  'Compras super/otros: nuevo selector de Unidades (1 a 12). Escribes el precio de una unidad y la lista suma precio × unidades (ej: 3 arroces a 1.500 = 4.500)']},
 {v:'1.7.0', fecha:'13 nov 2026', items:[
  'Ahora hay Ingresos fijos e Ingresos variables (para changas y entradas extra), cada uno con 10 líneas y botón para agregar más',
  'Balance del mes muestra Ingresos totales y Egresos totales (antes los egresos solo contaban los fijos)',
  'Todos los bloques de ingresos y egresos arrancan con 10 líneas en blanco',
  'Al crear un mes nuevo eliges con casillas qué llevar: ingresos fijos y variables, egresos fijos y variables',
  'Arreglo: ya no se pierde lo que escribes en una línea mientras la app se sincroniza']},
 {v:'1.6.3', fecha:'13 nov 2026', items:[
  'Política de privacidad más clara sobre dónde se guardan tus datos y quién puede acceder a ellos']},
 {v:'1.6.2', fecha:'13 nov 2026', items:[
  'Aviso de derechos de autor al pie de la app y en la política de privacidad']},
 {v:'1.6.1', fecha:'13 nov 2026', items:[
  'Arreglo: la lista de Novedades y otras ventanas largas ahora se pueden desplazar hacia arriba y hacia abajo en el teléfono']},
 {v:'1.6', fecha:'13 nov 2026', items:[
  'Pantalla de inicio animada con el logo mientras abre la app',
  'Nueva tipografía Plus Jakarta Sans, guardada dentro de la app (se ve igual en todos los teléfonos y funciona sin internet)']},
 {v:'1.5', fecha:'13 nov 2026', items:[
  'Diseño renovado: Resumen con anillo de gasto y balance destacado, tarjetas y tipografía más modernas',
  'Barra de navegación abajo en el teléfono (Resumen, Libro, Compras, Calendario y Más)',
  'Encabezado más compacto y íconos de línea en lugar de emojis',
  'Animaciones suaves al cambiar de pantalla']},
 {v:'1.4', fecha:'13 nov 2026', items:[
  'Presupuesto, metas, deudas, pagos repetidos y ahorro en dólares se actualizan solos cuando tu pareja los cambia',
  'Mejoras internas para que la app sea más estable y fácil de mantener']},
 {v:'1.3', fecha:'13 nov 2026', items:[
  'Si tu pareja y tú editan el mismo mes a la vez, la app junta los cambios de los dos en vez de quedarse con el último',
  'Lo mismo para presupuesto, metas, deudas y pagos repetidos',
  'Sin internet, tus cambios quedan guardados en el teléfono y se envían al volver la conexión, aunque cierres la app']},
 {v:'1.2.1', fecha:'13 nov 2026', items:[
  'Respaldo más simple: botones Descargar e Importar en azul cromado (se quitó Compartir / Drive / WhatsApp / correo, que no funcionaba bien en todos los teléfonos)']},
 {v:'1.2', fecha:'13 nov 2026', items:[
  'Más seguridad: tras 3 claves erróneas el ingreso se bloquea 10 minutos; si vuelve a fallar 3 veces, hay que cambiar la clave por correo',
  'Recuperar mis datos con tu respaldo (.json) desde la pantalla de ingreso',
  'Botones con acabado azul cromado y luz naranja al pulsarlos',
  'Consejos del mes ahora se abren desde un botón junto a la Guía de uso, con la opción de ver otros']},
 {v:'1.1', fecha:'12 nov 2026', items:[
  'Pagos fijos en el calendario (alquiler, luz, internet, seguros…) y opción de repetirlos cada mes',
  'Aviso de pagos próximos y vencidos en Resumen',
  'Consejos del mes calculados en tu teléfono',
  'Presupuesto por categoría con barras de avance',
  'Metas de ahorro y calculadora de deudas (pestaña Metas y deudas)',
  'Gráfico de evolución del año y reporte anual en PDF',
  'Recordatorio de respaldo semanal, quincenal o mensual',
  'Esta lista de novedades']},
 {v:'1.0', fecha:'9 nov 2026', items:[
  'Modo sin internet',
  '12 monedas (se sumaron euro y dólar canadiense)',
  'Bloqueo con huella, rostro o PIN',
  'Guía de uso en PDF']}
];
const VER_KEY='lfh.verVista';
function verVista(){ try{ return localStorage.getItem(VER_KEY); }catch(e){ return null; } }
function verPintar(){
  const t=$('#verTxt'), d=$('#verDot'); if(!t||!d) return;
  t.textContent='Versión '+APP_VERSION+' · Novedades';
  d.hidden=verVista()===APP_VERSION;
}
function verAbrir(){
  const body=el('div');
  NOVEDADES.forEach((n,i)=>{
    const h=el('div','verHead'); const a=el('b'); a.textContent='Versión '+n.v+(i===0?' (la tuya)':''); const f=el('span'); f.textContent=n.fecha; h.append(a,f); body.append(h);
    const ul=el('ul','verList'); n.items.forEach(x=>{ const li=el('li'); li.textContent=x; ul.append(li); }); body.append(ul);
  });
  modal('Novedades',body,[{label:'Cerrar',cls:'primary'}]);
  try{ localStorage.setItem(VER_KEY,APP_VERSION); }catch(e){}
  verPintar();
}
document.getElementById('verBtn').addEventListener('click',verAbrir);
document.getElementById('bvBtn').addEventListener('click',()=>mostrarBienvenida());
verPintar();

/* ---------- Ventanas ---------- */
function closeModal(){ $('#modal-root').replaceChildren(); document.body.classList.remove('modalOpen'); document.removeEventListener('keydown',escClose); }
function escClose(e){ if(e.key==='Escape') closeModal(); }
function modal(title,body,actions){
  const root=$('#modal-root'); root.replaceChildren();
  const ov=el('div','overlay'); const box=el('div','modal'); box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
  const h=el('h3'); h.textContent=title; const sc=el('div','modalBody'); sc.append(body); box.append(h,sc);
  const bar=el('div','actions');
  actions.forEach(a=>{
    const b=el('button','btn'+(a.cls?' '+a.cls:'')); b.type='button'; b.textContent=a.label;
    b.addEventListener('click',()=>{ if(a.onClick && a.onClick()===false) return; closeModal(); });
    bar.append(b);
  });
  box.append(bar); ov.append(box);
  ov.addEventListener('click',e=>{ if(e.target===ov) closeModal(); });
  root.append(ov); document.body.classList.add('modalOpen'); document.addEventListener('keydown',escClose);
}
function currentMonthId(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }
function nextMonthId(){
  const ids=Object.keys(months).sort(); if(!ids.length) return currentMonthId();
  const last=ids[ids.length-1];
  let y=Number(last.slice(0,4)), m=Number(last.slice(5,7))+1; if(m>12){m=1;y++;}
  return y+'-'+String(m).padStart(2,'0');
}
const cloneRows=(rows,sec)=>rows.filter(r=>!isBlank(r,sec)).map(r=>{const o=normRow(r,sec); o.id=uid(); if('pagado' in o) o.pagado=false; delete o.corr; return o;});
function createMonth(id,opts){
  if(months[id]){ cur=id; tab='resumen'; render(); toast('Ese mes ya existía: te lo muestro'); return; }
  const src=(opts&&months[cur])?months[cur]:null; const md={v:1, ...normMonthFields(src||{})};
  cur=id;
  ALLQ.forEach(q=>{
    md[q]={};
    SECS.forEach(sec=>{
      const keep=src&&((sec==='plataformas'&&opts.plat)||(sec==='ingresos'&&opts.ing)||(sec==='ingresosVar'&&opts.ingVar)||(sec==='egresos'&&opts.egr)||(sec==='anticipados'&&opts.egrVar));
      md[q][sec]=keep?cloneRows(src[q][sec],sec):[];
    });
    SECS.forEach(sec=>padSec(md[q],sec));
    md[q].compras=[];
  });
  months[id]=md; tab='resumen'; dirty.add(id); persistPend(); render(); flush(); generarRecurrentes();
}
function newMonthDialog(){
  const body=el('div');
  const l1=el('label'); l1.append('Mes: ');
  const inp=el('input'); inp.type='month'; inp.value=nextMonthId(); inp.className='txt'; inp.setAttribute('aria-label','Mes nuevo'); l1.append(inp);
  const l2=el('label'); const c1=el('input'); c1.type='checkbox'; c1.checked=true; l2.append(c1,'Copiar plataformas y reparto');
  const mk=(txt,chk)=>{ const l=el('label'); const c=el('input'); c.type='checkbox'; c.checked=chk; l.append(c,txt); return [l,c]; };
  const [l3,c2]=mk('Copiar ingresos fijos (después cambias los montos)',true);
  const [l5,c5]=mk('Copiar ingresos variables',false);
  const [l4,c4]=mk('Copiar egresos fijos (sin marcar como pagados)',true);
  const [l6,c6]=mk('Copiar egresos variables (sin marcar como pagados)',false);
  const note=el('p','small');
  note.textContent = cur
    ? ('Marca lo que quieres llevar al mes nuevo; lo que no marques arranca vacío. Se copia desde '+monthLabel(cur)+'.')
    : 'Es tu primer mes: arranca vacío para que cargues todo.';
  body.append(l1);
  if(cur) body.append(l2,l3,l5,l4,l6);
  body.append(note);
  modal('Nuevo mes',body,[
    {label:'Cancelar'},
    {label:'Crear mes',cls:'primary',onClick:()=>{
      const id=inp.value.trim();
      if(!MES_RE.test(id)){ toast('Escribe el mes como AAAA-MM'); return false; }
      createMonth(id,{plat:c1.checked,ing:c2.checked,ingVar:c5.checked,egr:c4.checked,egrVar:c6.checked});
    }}
  ]);
}
function askDeleteMonth(){
  if(Object.keys(months).length<2){ toast('No se puede eliminar el único mes'); return; }
  const id=cur;
  const p=el('p'); p.textContent='Se mueve '+monthLabel(id)+' (con todo lo que cargaste) a la Papelera. Puedes restaurarlo durante '+PAPELERA_DIAS+' días.';
  modal('¿Eliminar '+monthLabel(id)+'?',p,[
    {label:'Cancelar'},
    {label:'Eliminar',cls:'danger solid',onClick:async()=>{
      dirty.delete(id); delete baseMes[id]; persistPend();
      const entry={id, eliminadoEn:Date.now(), datos:serialize(months[id])};
      try{
        await FS.setDoc(papeleraRef(id),{eliminadoEn:entry.eliminadoEn, datos:entry.datos});
        await FS.deleteDoc(mesDocRef(id));
      }catch(e){ toast('No se pudo eliminar'); return; }
      papelera=papelera.filter(x=>x.id!==id); papelera.unshift(entry);
      delete months[id];
      const all=Object.keys(months).sort(); const today=currentMonthId();
      cur = months[today] ? today : all[all.length-1]; render(); toast('Mes movido a la Papelera');
    }}
  ]);
}

/* ---------- Eventos ---------- */
$('#mes').addEventListener('change',e=>{ cur=e.target.value; render(); });
$('#nuevoMes').addEventListener('click',newMonthDialog);
$('#salir').addEventListener('click',()=>{ window.e2eConservarLlave=true; /* «Salir» a mano: la llave sigue en este teléfono y no se vuelve a pedir la clave del hogar */ if(auth) AU.signOut(auth); });

/* ---------- Instalar como app (Android/Windows) ---------- */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); deferredInstall=e; $('#installBtn').hidden=false;
});
$('#installBtn').addEventListener('click',async()=>{
  if(!deferredInstall) return;
  $('#installBtn').hidden=true;
  deferredInstall.prompt();
  try{ await deferredInstall.userChoice; }catch(e){}
  deferredInstall=null;
});
window.addEventListener('appinstalled',()=>{ $('#installBtn').hidden=true; deferredInstall=null; toast('Instalada. Ya la tienes en tu equipo.'); });
if(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone){ $('#installBtn').hidden=true; }
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>{ navigator.serviceWorker.register('service-worker.js').catch(()=>{}); });
}

function loginError(e){
  const c=(e&&e.code)||'';
  if(/invalid-credential|wrong-password|user-not-found|invalid-email|missing-password/.test(c)) return 'Correo o clave incorrectos.';
  if(c==='auth/email-already-in-use') return 'Ya existe una cuenta con ese correo. Prueba "Ingresar".';
  if(c==='auth/weak-password') return 'La clave tiene que tener al menos 6 caracteres.';
  if(c==='auth/too-many-requests') return 'Demasiados intentos. Espera unos minutos y prueba de nuevo.';
  if(c==='auth/network-request-failed') return 'Sin conexión a internet. Para ingresar la primera vez en este teléfono necesitas conexión; después podrás usar la app sin internet.';
  if(c==='auth/multi-factor-auth-required') return 'Tu cuenta tiene la verificación en dos pasos activada: para esto, desactívala primero en Más → Opciones y vuelve a activarla después.';
  if(c==='auth/unauthorized-domain') return 'Este dominio no está autorizado en Firebase (ver LEEME).';
  return 'No se pudo ingresar ('+(c||'error')+').';
}
async function joinHogarByCode(rawCode){
  const code=String(rawCode||'').trim().toUpperCase();
  if(!code) throw new Error('Escribe un código.');
  let chSnap;
  try{ chSnap=await FS.getDoc(FS.doc(db,'codigosHogar',code)); }catch(e){ chSnap=null; }
  if(!chSnap || !chSnap.exists()) throw new Error('Ese código no es válido.');
  const hId=chSnap.data().hogarId;
  try{ await FS.updateDoc(FS.doc(db,'hogares',hId),{miembros:FS.arrayUnion(me.uid)}); }
  catch(e){ throw new Error('No se pudo sumar a ese hogar (puede estar completo).'); }
  hogarId=hId;
  try{ const hSnap=await FS.getDoc(FS.doc(db,'hogares',hId)); hogarInfo=hSnap.data(); }catch(e){}
}
async function createHogar(nombre){
  /* Antes de crear uno nuevo se comprueba que esta cuenta no tenga ya un hogar (con mala conexión se creaban duplicados vacíos). */
  let ya=null;
  try{
    const q=FS.query(FS.collection(db,'hogares'), FS.where('miembros','array-contains',me.uid));
    const sn=await Promise.race([FS.getDocs(q), new Promise((_,rj)=>setTimeout(()=>rj(new Error('tiempo')),10000))]);
    if(sn.metadata&&sn.metadata.fromCache) throw new Error('cache');
    if(!sn.empty) ya=await elegirHogar(sn.docs,null);
  }catch(e){ const er=new Error('No pudimos comprobar tu conexión y no se creó el hogar. Prueba de nuevo en unos segundos.'); er.usuario=true; throw er; }
  if(ya){ hogarId=ya.id; hogarInfo=ya.data(); try{ localStorage.setItem(hogarCacheKey(),JSON.stringify({id:hogarId,info:hogarInfo})); }catch(e){} return; }
  const hogarRef=FS.doc(FS.collection(db,'hogares'));
  const codigoHogar=genCode(8);
  const info={nombre:String(nombre||'').trim()||'Mi hogar', creadoPor:me.uid, miembros:[me.uid], codigoHogar};
  const batch=FS.writeBatch(db);
  batch.set(hogarRef,info);
  batch.set(FS.doc(db,'codigosHogar',codigoHogar),{hogarId:hogarRef.id});
  await batch.commit();
  hogarId=hogarRef.id; hogarInfo=info;
}
function setAuthMode(mode){
  authMode=mode;
  const signup=mode==='signup';
  $('#authTitle').textContent=signup?'Crear cuenta':'Ingresar';
  $('#lBtn').textContent=signup?'Crear cuenta':'Entrar';
  $('#lReset').hidden=signup;
  $('#lToggle').textContent=signup?'¿Ya tienes cuenta? Ingresa':'¿No tienes cuenta? Crea una';
  $('#lErr').textContent='';
  lockPintar();
}
$('#lToggle').addEventListener('click',()=>setAuthMode(authMode==='login'?'signup':'login'));
$('#loginForm').addEventListener('submit',async ev=>{
  ev.preventDefault();
  if(authMode==='login' && lockActivo()){ lockPintar(); return; }
  const btn=$('#lBtn'); $('#lErr').textContent=''; btn.disabled=true;
  const email=$('#lEmail').value.trim(), pass=$('#lPass').value;
  try{
    if(authMode==='signup'){
      const cred=await AU.createUserWithEmailAndPassword(auth,email,pass);
      try{ await AU.sendEmailVerification(cred.user); }catch(e){}
    } else {
      await AU.signInWithEmailAndPassword(auth,email,pass);
      lockLimpiar();
    }
    $('#lPass').value='';
  }
  catch(e){
    if(authMode==='login' && (e&&e.code)==='auth/multi-factor-auth-required'){
      try{ await dpDesafio(e); lockLimpiar(); $('#lPass').value=''; }
      catch(x){ if(!x||x.code!=='dp/cancelado') $('#lErr').textContent=loginError(x); }
    }
    else if(authMode==='login' && /invalid-credential|wrong-password/.test((e&&e.code)||'')){ lockFallo(); $('#lPass').value=''; }
    else $('#lErr').textContent=loginError(e);
  }
  finally{ btn.disabled=false; lockPintar(); }
});
$('#lReset').addEventListener('click',async()=>{
  const email=$('#lEmail').value.trim();
  if(!email){ $('#lErr').textContent='Escribe tu correo arriba y toca de nuevo.'; return; }
  try{ await AU.sendPasswordResetEmail(auth,email); $('#lErr').textContent=''; lockLimpiar(); lockPintar(); toast('Si el correo existe, te llegó un mensaje para cambiar la clave'); }
  catch(e){ $('#lErr').textContent=loginError(e); }
});
$('#lRecover').addEventListener('click',()=>{
  const body=el('div');
  const p=el('p'); p.textContent='Si perdiste el acceso a tu cuenta pero guardaste un respaldo (.json), tus datos se pueden recuperar así:'; body.append(p);
  const ol=el('ol');
  ['Si olvidaste la clave: toca "Olvidé mi clave" y cámbiala desde el correo que te llega. Entra con la clave nueva.',
   'Si ya no puedes usar ese correo: crea una cuenta nueva ("¿No tienes cuenta? Crea una") y crea tu hogar.',
   'Dentro de la app ve a Herramientas, toca "Importar respaldo (.json)" y elige tu archivo. Vuelven todos tus meses, presupuesto, metas y deudas.'].forEach(t=>{ const li=el('li'); li.textContent=t; ol.append(li); });
  body.append(ol);
  const n=el('p','small'); n.textContent='Por seguridad, el archivo de respaldo no sirve para entrar ni para cambiar la clave: solo para recuperar los datos una vez que tengas una cuenta.'; body.append(n);
  modal('Recuperar mis datos',body,[{label:'Crear cuenta nueva',onClick:()=>{ setAuthMode('signup'); }},{label:'Entendido',cls:'primary'}]);
});

