# Catálogo de funcionalidades — qué hace cada una, de dónde sale y qué haríamos en Nexo

Las funcionalidades vistas en **FitCo LATAM**, **SpazioFit**, **Fitune** y **CoreAccess**,
ordenadas por área de trabajo. Cada renglón dice **qué hace** la función, **en qué plataforma** se
vio, **cómo está hoy en Nexo** y **cuál sería la mejora**.

Tres documentos y para qué sirve cada uno, para no buscar dos veces:

| Documento | Para qué |
|---|---|
| **Este** | Entender qué es cada cosa y dónde estamos parados. Es el catálogo. |
| [`que-incorporar.md`](que-incorporar.md) | Decidir qué hacer primero: **el listado de incorporación** —23 funciones nuevas y 19 mejoras—, con origen, esfuerzo y las tres olas. |
| [`comparativo.md`](comparativo.md) | Comparar herramienta contra herramienta, 138 capacidades con palomita. |

**Dónde no hay mejora** el renglón dice «—»: Nexo ya lo resuelve igual o mejor, y está en la tabla
para que se vea que no es un hueco.

---

## 1 · Agenda y programación de clases

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Programar una serie de clases** | Define clase, salón, instructor, capacidad y frecuencia, y crea de un botón hasta un año de calendario | CoreAccess, SpazioFit, FitCo | Lo hace, **y además valida empalmes de toda la serie antes de crear ninguna** | — |
| **Tira de clases del día como navegación** | Las clases del día en una fila de tarjetas con hora, estado, instructor y cupo; se cambia de clase con un clic sin cerrar nada | CoreAccess | Hay que cerrar el pase de lista y volver a la agenda | Copiar la tira. Resuelve de un golpe «anterior/siguiente» y «ver el día completo» |
| **Apertura de reservas por clase** | Desde cuántos minutos antes se puede reservar y hasta cuántos después de empezada | SpazioFit | No existe: se puede reservar siempre | Campo en la clase y en `config` |
| **Notas libres de la clase** | Un texto que escribe quien programa y lee quien pasa lista | FitCo | No existe | Una columna y un cuadro de texto |
| **Mostrar u ocultar la clase al público** | La clase existe en la agenda interna pero no aparece en la web ni en la app | FitCo | No aplica todavía: no hay web pública | Entra junto con el calendario público |
| **Mapa de sala con lugares** | Dibuja el salón y asigna lugar a cada alumna | las cuatro | Lo tiene, con editor de filas, columnas y lugares inhabilitados | — |

## 2 · Reservas, llegada y asistencia

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Reserva con selección de lugar** | La alumna escoge su cama o bici al reservar | las cuatro | Lo tiene | — |
| **Ver quién más va a la clase** | Muestra las fotos de las inscritas para que una se apunte con su amiga; el estudio puede apagarlo y cada alumna puede ocultarse | CoreAccess | No existe | Buena idea **con su interruptor de privacidad**, que es como ellos lo resolvieron |
| **Plazo mínimo para cancelar** | «Tienes N horas antes de la clase para cancelar»; después ya no, o se cobra | SpazioFit, CoreAccess | **No existe, y la regla actual es más dura que la de ellos**: la clase se descuenta al reservar y cancelar no la devuelve, avise o no avise | Plazo en `config`: cancelar a tiempo devuelve el crédito, tarde no |
| **Penalización por falta** | Multa en dinero al acumular N faltas, o cargo por cancelación tardía | SpazioFit, CoreAccess | La falta cuesta la clase; no hay cargo en dinero | Decisión de negocio, excluyente de la racha |
| **Banderas en el pase de lista** | Junto al nombre: cumpleaños, alumna nueva, plan de prueba, deuda, créditos agotados, doble reserva a la misma hora | FitCo, CoreAccess | Solo la bandera de salud | Las demás ya se pueden calcular con lo que hay |
| **Credencial con QR y escaneo** | La alumna enseña su QR y recepción registra la llegada | CoreAccess, SpazioFit, Nexo | Lo tiene, **con hora y vía** (`qr` / `código` / `manual`) | — (Fitune **no** lo tiene: su coach marca a mano) |
| **Lista de espera** | Si la clase se llena, la alumna se forma y entra sola cuando alguien cancela | Nexo, Fitune | Lo tiene, con promoción automática | — |
| **Tolerancia de llegada** | Define a partir de qué minuto una llegada cuenta como tarde | FitCo | No existe | Decidir la regla cuesta más que programarla |

## 3 · Alumnas, expediente y salud

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Expediente clínico separado** | Lesiones, cirugías, alergias y permiso médico en una tabla aparte, que el instructor no puede leer | **Nexo** | Lo tiene, con mapa del cuerpo y permisos por renglón (RLS) | — Ninguna de las cuatro lo tiene |
| **Bandera de salud para el instructor** | El instructor ve que hay algo que cuidar, sin ver el diagnóstico | **Nexo** | Lo tiene | — FitCo resuelve esto con una «alerta» genérica |
| **Origen del contacto** | De dónde llegó la alumna: referido, redes, Google, pasó por la puerta | FitCo, Fitune, CoreAccess | `clientes` no lo guarda | Una columna. Es lo único que diría qué publicación de Instagram trae gente |
| **Prospectos** | Quien dejó sus datos y todavía no compra vive en el sistema y se le puede escribir | FitCo, Fitune, CoreAccess | No existen | Un estado más del cliente, o una vista aparte |
| **Notas internas de la alumna** | Un texto que solo ve el personal | CoreAccess, FitCo | No existe | Una columna |
| **Historial de actividad** | Todo lo que hizo: reservó, canceló, no se presentó, compró | CoreAccess | Lo tiene en la ficha | — |
| **Ajuste manual de créditos** | El administrador suma o resta créditos con una razón | CoreAccess | Se corrigen desde la compra | — |

## 4 · Paquetes, créditos y reglas del plan

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Costo en créditos por tipo de clase** | El reformer cuesta 2 créditos y el funcional 1, del mismo paquete | **Nexo** | Construido el 1-dic, se teclea en *Catálogo de clases* | — **Ninguna de las cuatro lo tiene.** CoreAccess dijo que ningún estudio lo usa y que habría que desarrollarlo |
| **Restringir el paquete a ciertos tipos de clase** | Casilla por disciplina, o «todas»: el paquete barato simplemente no entra al reformer | SpazioFit, CoreAccess | No existe | Complementa los créditos, no los sustituye |
| **Horario de acceso del paquete** | El paquete solo sirve en cierta franja; CoreAccess trae los preajustes Mañana · Tarde · Noche · **Hora valle** | SpazioFit, CoreAccess | No existe | Es herramienta de precio para llenar las horas muertas |
| **Apertura de reservas por plan** | El plan caro abre las reservas antes que el resto | CoreAccess | No existe | **La mejor idea comercial de las cuatro demos.** Premia al que paga más sin quitarle el lugar a nadie |
| **Topes de reserva** | Máximo por día, por semana y reservas activas a la vez | SpazioFit, CoreAccess | No existe | Contra quien aparta cinco clases y va a dos |
| **Herencia de la política** | Cada regla se resuelve con tres botones —Heredar · Ilimitado · Personalizado— y una línea que dice cuál quedó | CoreAccess | No aplica todavía | **Es el patrón con el que deberían entrar todas las reglas de arriba** |
| **Vigencia desde la primera reserva** | El paquete empieza a correr cuando la alumna usa la primera clase, no cuando lo compra | SpazioFit, CoreAccess | Corre desde la compra | Quita el reclamo de «compré y me fui de vacaciones» |
| **Vigencia mensual** | Vence el día del mes, no a los N días | FitCo, CoreAccess | Vence a los N días | Pendiente desde el 24-nov |
| **Clase de prueba** | El plan se marca como prueba de uso único, se filtra y se reporta su conversión | FitCo, SpazioFit, CoreAccess | No existe el concepto | Es de lo que vive el estudio hoy; sin esto no hay cómo medir cuántas convierten |
| **Tipo de plan** | Paquete, ilimitado, suscripción, clase suelta o prueba, como columna | FitCo, SpazioFit, CoreAccess | El ilimitado se expresa con el centinela `clases_total >= 999` | Un tipo explícito quita el número mágico |
| **Suscripción con cobro recurrente** | Se renueva sola cada mes, no se agota | **las cuatro** | No existe | Las cuatro lo traen; el modelo puede quedar listo antes de tener pasarela |
| **Pago en cuotas** | El plan caro se parte en pagos | CoreAccess, FitCo | Hay pagos parciales en la compra | — más o menos lo mismo |
| **Congelar el plan** | Pausar la vigencia N días, un número de veces | Nexo, CoreAccess | Lo tiene, con días por compra | — |
| **Plan familiar** | Varias personas comparten un paquete y un solo cobro | CoreAccess | No existe | Dudoso para este estudio; se anota y se deja |
| **Pases de invitado incluidos** | El plan trae N pases para traer a una amiga, con liga de registro | CoreAccess, SpazioFit | Hay invitados con tope de clases, pero no como beneficio del plan | Conectar los dos |
| **Plan oculto de la vitrina** | Se vende por liga, no aparece en la página de planes: el precio de *friends and family* | Fitune, CoreAccess | No aplica todavía | Entra con la vitrina pública |
| **Fecha de inicio fija para todos** | Todos los que compran arrancan el mismo día: preventa, plan fundador, reto de enero | CoreAccess | No existe | Barato y sirve para enero |

## 5 · Dinero: cobro, caja y gasto

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Punto de venta con inventario** | Vende productos y descuenta el stock | Nexo, CoreAccess | Lo tiene | — Fitune vende productos **sin** llevar stock; SpazioFit no vende productos |
| **Pedido para recoger** | La alumna pide desde la app y pasa por él después de su clase | CoreAccess | No existe | Un estado más en la venta |
| **Cobro manual con pago pendiente** | Se asigna el plan aunque no haya pagado, y el pase de lista avisa que debe | CoreAccess, FitCo | Hay cartera por cobrar; falta la bandera en el pase de lista | Va con las banderas |
| **La alumna avisa que pagará en el estudio** | Reserva en línea, declara que paga en efectivo, y el paquete se libera cuando el administrador confirma | CoreAccess, FitCo | No existe | **No necesita pasarela** y da buena parte del beneficio de cobrar en línea |
| **Cobro con tarjeta en línea** | Stripe o Mercado Pago, con OXXO y SPEI | FitCo, Fitune, CoreAccess | No existe | Ojo: la pasarela cobra por transacción **y** la plataforma cobra la suya encima |
| **Egresos y utilidad del periodo** | Captura gastos fijos y variables y calcula la utilidad | Nexo, CoreAccess | Lo tiene, con P&L mensual exportable a CSV | — |
| **Tipo y folio del comprobante** | Ticket, factura, recibo o nota, con su número | FitCo | El egreso no lo pide | Dos columnas, para conciliar con la contadora |
| **Cupones y códigos** | Descuento con límite de usos y vencimiento | Nexo, CoreAccess, FitCo | Lo tiene, con analítica de uso | — |
| **Gift cards** | El miembro compra una tarjeta de regalo y se la manda a una amiga por correo | CoreAccess | No existe | Bonito, pero es para cuando haya cobro en línea |
| **Regalo de cumpleaños automático** | El día de su cumpleaños la alumna recibe un código solo para ella, con N días para usarlo | CoreAccess | Hay alerta de cumpleaños del mes y hay cupones, **sin conectar** | Barato y de los que se notan |

## 6 · Web pública y venta en línea

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Horario público sin iniciar sesión** | Cualquiera ve los horarios desde la web | FitCo, Fitune, CoreAccess | El portal exige sesión; el calendario de la web se escribe a mano | **La mejora de más valor de toda la lista** |
| **Reserva desde la web** | La alumna aparta sin tener que ir al estudio | FitCo, Fitune, CoreAccess | No existe | Va pegada a la anterior |
| **Sitio web con plantillas** | La plataforma hospeda la página del estudio y la arma con plantillas | Fitune, CoreAccess, FitCo | No, y no debería: Nexo no va a ser un constructor de páginas | **Se descarta** |
| **Enlace compartible con vista previa** | Una liga bonita para la biografía de Instagram | Fitune | No existe | Casi gratis una vez que haya horario público |
| **Reserva desde Google Maps** | Conectando Google Business, se reserva desde la ficha del negocio | Fitune | No existe | Para un local de calle corta el camino entero |
| **App instalable** | Ícono en la pantalla del teléfono, con el logo del estudio | **las cuatro** | Nexo no tiene manifiesto | Las cuatro son PWA, **incluso la que más presume de app** |

## 7 · Comunicación con las alumnas

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Avisos del estudio** | Mensaje a todas o a unas cuantas, con etiquetas, y eligiendo canal | CoreAccess, FitCo | Hay avisos en el tablero | Falta el envío y la segmentación |
| **Los últimos avisos quedan en la app** | Quien no tiene notificaciones prendidas los ve igual al entrar | CoreAccess | No aplica | Detalle bien pensado: el aviso no se pierde |
| **Aviso automático al cancelar una clase** | Si el estudio cancela, a las inscritas les llega el aviso **y el crédito de vuelta** | CoreAccess | Existe la cancelación; no el aviso | Entra con la Etapa 8 |
| **Correo con plantillas y campos combinados** | Plantilla con `[Nombre]` que se edita sin tocar el código | FitCo | No existe | Ampliar el alcance de la Etapa 8, no abrir otra |
| **Recordatorio automático de clase** | 24 horas antes, a quien está inscrita | las cuatro | Planeado en la Etapa 8 | — ya está en el plan |
| **WhatsApp** | Mandar los avisos por donde la gente sí lee | nadie todavía | Enlaces manuales | Fitune lo tiene por campaña; CoreAccess lo promete para diciembre. **Nadie lo tiene resuelto** |

## 8 · Reportes y dirección

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Tasa de no-show** | Qué porcentaje de las reservas no se presentó | Fitune, CoreAccess | Se guardan las faltas; no hay cifra | **Y traducirla a dinero**: 60 faltas × $420 = $25,000 al mes |
| **Mapa de calor de demanda** | Cuadrícula día × hora que pinta en qué horarios se llena el estudio | SpazioFit, Fitune, CoreAccess | No existe | Un `group by` sobre lo que ya hay. **Tres de cuatro lo traen** |
| **Ocupación por tipo de clase** | Qué porcentaje se llena cada disciplina, con la más llena y la más vacía | SpazioFit, CoreAccess | Hay ocupación del periodo, no por tipo | Mide directo el miedo de los socios: que el funcional se quede vacío |
| **Frecuencia de visita** | Cuántas veces al mes viene una alumna en promedio | CoreAccess | No existe | Dice si las alumnas vienen o solo pagan |
| **Retención** | Qué porcentaje de las que vencieron volvió a comprar | Nexo, CoreAccess | Lo tiene | — |
| **Comparación con el periodo previo** | Cada cifra con su flecha y su porcentaje contra los 30 días anteriores | CoreAccess, FitCo | Hay histórico, no comparación | Contesta «¿vamos mejor que el mes pasado?» |
| **Meta mensual con avance** | Cuánto se lleva del objetivo del mes y cuánto falta | FitCo | Se muestran ingresos, pero no contra qué | Una cifra en `config` |
| **Conversión de clase de prueba** | Cuántas de las que vinieron a probar compraron | FitCo | No se puede medir: no existe la clase de prueba | **El** número de un estudio recién abierto |
| **P&L mensual y exportación** | Estado de resultados del mes, descargable | Nexo | Lo tiene, exportable a CSV | — |
| **Reportes con filtros** | Armar el reporte por servicio, instructor, fecha y forma de pago | Fitune | Se exporta CSV, no se arma | Para no tener que exportar y filtrar en Excel |

## 9 · Instructores

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Portal del instructor** | Ve solo sus clases, pasa lista y escanea el QR | Nexo, CoreAccess, FitCo | Lo tiene, con check-in y bandera de salud | — |
| **Nómina con modelos que se suman** | Tarifa por clase **+** monto por asistente **+** % del ingreso de la clase **+** sueldo fijo, los que apliquen | CoreAccess | Paga por clase **o** fijo, uno de los dos | Con cinco instructoras, el % del ingreso es lo que las alinea con llenar la clase |
| **Bonos automáticos** | Bono si la clase se llena, bono por número de clases en el corte | CoreAccess | No existe | Va en el mismo cambio que lo anterior |
| **Insignias para el instructor** | Reconocimiento visible para el personal, contra la rotación | CoreAccess | No existe | Barato, y la rotación es un problema real |
| **Calificación de la clase** | La alumna califica con estrellas, comentario y fotos | CoreAccess | No existe | La única señal de calidad que no depende de que alguien se queje |
| **Registro de salida del personal** | Entrada y salida, no solo check-in | FitCo | Solo check-in | Pega en el reporte de nómina |

## 10 · Retención y comunidad

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Racha semanal** | Cuántas semanas seguidas lleva viniendo, visible para ella | Fitune, CoreAccess | No existe | **Lo pidió Eneas por su cuenta.** Excluyente de la multa por falta |
| **Congelar la racha** | La racha no se rompe si avisa o si está enferma | CoreAccess | No existe | La salida amable que hace que la racha no se sienta castigo |
| **Meta personal del mes** | La alumna se pone su propia meta y ve su avance | CoreAccess | No existe | Barato, y es la mitad del efecto de la gamificación |
| **Puntos y premios** | Gana puntos por asistir y por comprar, y los canjea por producto, descuento o un pase para una amiga | CoreAccess | No existe | Ojo al detalle: CoreAccess les pone **el nombre del estudio** a los puntos («61 mangos») |
| **Tabla de posiciones** | Ranking de la comunidad por puntos, insignias y rachas | Fitune, CoreAccess | Hay ranking de asistencias en Reportes, solo para el administrador | Falta hacerlo visible para la alumna |
| **Desafíos** | «Ven tres veces por semana en diciembre y ganas X», con progreso | CoreAccess | No existe | Va después de la racha |
| **Insignias** | Logros coleccionables con plantillas editables y animación al ganarlos | CoreAccess, Fitune | No existe | Va después de la racha |
| **Eventos** | Las experiencias sociales del estudio como objeto del sistema: se publican, se cobran y se sabe quién fue | CoreAccess | No existe | El estudio ya las organiza —la del café— y hoy no se registran en ningún lado |
| **Videos bajo demanda** | Colecciones de rutinas que la alumna ve desde la app, con su progreso | Fitune, CoreAccess | No existe | **Reabierto**: Eneas lo pidió dos veces, para las tabatas del funcional |
| **Nutrición** | Planes de alimentación, lista de alimentos y cédula de la nutrióloga | CoreAccess | No existe | **Se descarta**: ni ellos lo tienen probado, ningún estudio lo usa |

## 11 · Plataforma

| Funcionalidad | Qué hace | Plataforma | En Nexo hoy | Mejora propuesta |
|---|---|---|---|---|
| **Permisos por renglón** | El instructor no puede leer el expediente aunque conozca la dirección del dato | **Nexo** | RLS en Supabase, validado con pruebas | — Las demás reparten permisos por pantalla |
| **Permisos de recepción** | Dar a cada persona de recepción acceso solo a ciertas secciones | CoreAccess, PR360 | Tres roles fijos | Dudoso: tres roles bien hechos valen más que una matriz mal configurada |
| **Identidad del estudio en toda la app** | Logo, nombre y color de acento | Nexo, CoreAccess | Lo tiene, con seis temas derivados del manual de marca | — |
| **Ayuda contextual** | Un botón «Aprende» en cada sección que explica esa pantalla | CoreAccess | No existe | Para un equipo de dueños que se turnan en recepción, vale más de lo que parece |
| **Integración con pases corporativos** | Wellhub y TotalPass, liberando cupo sin bloquear lugares | Fitune, CoreAccess | No existe | **Es decisión de negocio**, no software: si se abre el canal, Nexo solo necesita marcar el origen |
| **Multisucursal** | Varias sedes con su propio calendario y planes | FitCo, SpazioFit, CoreAccess | No existe | **Se descarta**: un estudio |
| **Asistente con IA sobre los datos** | Un chat que responde sobre el estudio y sugiere configuraciones | CoreAccess | No existe | **Se descarta**: los números del estudio caben en una pantalla |
| **Respaldo exportable** | Bajarse todo y volverlo a subir | **Nexo** | Lo tiene, en *Respaldo* | — |
| **El dato es del estudio** | Sin renta mensual, sin comisión por cobro, sin tope de miembros | **Nexo** | Netlify + Supabase | — De $499 a $6,999 al mes en las demás, más comisiones |
