# Comparativo de herramientas para estudio

Lista única de capacidades para comparar cualquier software de gestión de estudio contra Nexo. Se
va llenando una columna por herramienta conforme se evalúan; el material fuente de cada una vive en
`A Evaluar/<herramienta>/` y su análisis en `docs/competencia/<herramienta>.md`.

**Cómo se llena.** Una capacidad por renglón, y el renglón se escribe **una vez**: si una
herramienta nueva trae algo que no está en la lista, se agrega el renglón y se marca en todas las
demás. Nunca se deduce una casilla: lo que no se vio se marca `❓`, no `➖`.

| | |
|---|---|
| ✅ | Lo tiene |
| ◐ | Parcial, o lo resuelve por otro camino |
| ➖ | No lo tiene |
| ❓ | No consta: no se vio en el material evaluado |

**Herramientas evaluadas hasta ahora**

| Col. | Herramienta | Material | Precio |
|---|---|---|---|
| **Nexo** | Nexo Pilates v2 (lo nuestro) | el repo | infraestructura: Netlify + Supabase |
| **FitCo** | FitCo LATAM, `fitcoapp.net` v6.0.0 | demo grabada de 42 min, 1-dic-2026 | 999 – 6,999 MXN/mes + imp., trimestral |
| **Spazio** | SpazioFit | demo grabada de 30 min, 1-dic-2026, **sin transcripción** | no se vio |
| **Fitune** | Fitune, `fitune.io` (británica, >8 años) | demo de 57 min **con transcripción** + grabación, 1-dic-2026 | 1,299 / 2,499 / 3,999 MXN/mes + IVA · **+2% de plataforma en el plan chico** · pasarela 2.97% + $3 + IVA |
| **Core** | CoreAccess, `coreaccess.fit` (mexicana, desde marzo 2026, ~70 estudios) | demo de 46 min **con transcripción** + grabación, 2-dic-2026 | 599 / 1,299 / 2,499 MXN/mes · **+2% / +1% / 0% de plataforma según el plan**, más la pasarela · anual: 10 meses por 12 |
| **PR360** | Pilates Reformer 360°, Quadri Editores | promocional de 2:18 min, 30-nov-2026 | 499 MXN/mes |

**Ojo con las columnas cortas.** De PR360 solo se vio un promocional de dos minutos y de SpazioFit
media hora de demo sin transcripción, así que las dos tienen mucho `❓`. Un `❓` no es un `➖`; es
que no nos consta. Donde sí hay evidencia de ausencia —el menú lateral completo de SpazioFit, o
una pregunta que el vendedor contestó que no— va `➖` y se dice en la nota.

**Las columnas no se suman.** Contar palomitas no dice cuál herramienta conviene: una demo larga
deja más casillas llenas que una corta, y media docena de las capacidades de esta lista no le
sirven de nada a un estudio con un local. La lista es para buscar huecos concretos, no para dar
un marcador.

**Qué hacer con esta lista.** El comparativo es el inventario; la lista priorizada de lo que
conviene traerse, con esfuerzo y orden, está en [`que-incorporar.md`](que-incorporar.md).

---

## 1 · Agenda y programación

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Calendario por día / semana / mes / año | ✅ | ✅ | ◐ | ✅ | ◐ | ◐ | De Spazio solo se vio la vista semanal |
| Vista de ocupación del periodo | ✅ | ✅ | ❓ | ❓ | ◐ | ❓ | |
| Ocupación del día en números (reservas, capacidad, %) | ◐ | ✅ | ✅ | ❓ | ❓ | ❓ | Nexo la pinta; FitCo y Spazio la dan como cifra |
| Filtros por disciplina, instructor y sala | ✅ | ✅ | ◐ | ❓ | ❓ | ❓ | Spazio: por coach y por clase |
| Programación repetida de una clase | ✅ | ✅ | ✅ | ❓ | ✅ | ◐ | |
| Validación de empalmes de toda la serie antes de crear | ✅ | ❓ | ❓ | ❓ | ❓ | ❓ | **Nexo por delante** |
| Cupo por categoría y por sala | ✅ | ✅ | ✅ | ❓ | ✅ | ✅ | |
| Mapa de sala con lugar asignado | ✅ | ❓ | ✅ | ✅ | ✅ | ➖ | |
| Editor del mapa (filas, columnas, lugares inhabilitados) | ✅ | ❓ | ✅ | ❓ | ◐ | ❓ | |
| Estado de la clase (abierta / dictada / cancelada) | ◐ | ✅ | ✅ | ❓ | ◐ | ❓ | Nexo: `cancelada` + check-in del instructor |
| Notas libres por clase | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Mostrar u ocultar la clase en web y en app | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | Solo aplica con web pública |

## 2 · Reservas y asistencia

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Reserva por la alumna desde su portal | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | |
| La alumna elige su lugar al reservar | ✅ | ❓ | ✅ | ✅ | ✅ | ❓ | |
| Lista de espera | ✅ | ✅ | ❓ | ❓ | ❓ | ✅ | |
| Pre-registro y confirmación con plazo | ✅ | ❓ | ❓ | ❓ | ❓ | ❓ | `min_confirma` configurable |
| **Ventana de apertura de la reserva (minutos antes y después)** | ➖ | ❓ | ✅ | ❓ | ✅ | ❓ | Spazio: por clase, en el alta |
| **Plazo mínimo para cancelar desde la app, configurable** | ➖ | ❓ | ✅ | ❓ | ◐ | ❓ | Spazio: N horas antes, por paquete |
| Invitados con tope de clases | ✅ | ❓ | ◐ | ❓ | ✅ | ❓ | Spazio: «reservar para un amigo», sin ficha de invitado |
| Pase de lista | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | |
| Navegar entre clases sin salir del pase de lista | ➖ | ✅ | ✅ | ❓ | ❓ | ❓ | |
| Alta de alumna desde el pase de lista | ◐ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Banderas por alumna en el pase de lista | ◐ | ✅ | ❓ | ❓ | ◐ | ◐ | Nexo: solo salud. FitCo: ocho |
| Aviso de doble reserva a la misma hora | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Aviso de créditos agotados al reservar | ✅ | ✅ | ❓ | ❓ | ❓ | ✅ | |
| Credencial con QR | ✅ | ❓ | ✅ | ✅ | ✅ | ➖ | |
| Check-in escaneando, con registro de hora y vía | ✅ | ❓ | ◐ | ✅ | ◐ | ➖ | Nexo: `qr`, `codigo` o `manual`. Spazio: QR y código, no se vio el registro |
| Tolerancia configurable para la llegada | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Penalización por no-show o cancelación tardía | ◐ | ✅ | ✅ | ❓ | ✅ | ❓ | Nexo: la clase se descuenta al reservar. Spazio: **multa en dinero al acumular N faltas** |
| Check-in del instructor | ✅ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Registro de salida del personal | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |

## 3 · Alumnas y expediente

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Ficha con datos fiscales (CURP, RFC, CP) | ✅ | ❓ | ❓ | ❓ | ❓ | ❓ | |
| Contacto de emergencia | ✅ | ❓ | ❓ | ❓ | ❓ | ❓ | |
| Foto | ✅ | ✅ | ❓ | ✅ | ✅ | ❓ | |
| Expediente clínico separado del resto | ✅ | ➖ | ➖ | ✅ | ❓ | ❓ | FitCo: solo «alerta en el perfil». Spazio: no existe el módulo |
| Bandera de salud para el instructor, **sin diagnóstico** | ✅ | ◐ | ➖ | ❓ | ❓ | ❓ | **Nexo por delante**: separación por RLS |
| Mapa del cuerpo con zonas marcadas | ✅ | ➖ | ➖ | ✅ | ❓ | ❓ | |
| Permiso médico adjunto | ✅ | ❓ | ➖ | ✅ | ❓ | ❓ | |
| Composición corporal y rendimiento por fecha | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | Descartado: es de gimnasio de fuerza |
| Nivel de la alumna (principiante / intermedio) | ➖ | ❓ | ❓ | ✅ | ❓ | ❓ | |
| Origen: referido, redes sociales, referencia | ➖ | ✅ | ❓ | ❓ | ◐ | ✅ | |
| Prospectos (contactos que aún no son alumnas) | ➖ | ✅ | ❓ | ❓ | ✅ | ✅ | |
| Historial de clases tomadas, canceladas y faltas | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | |
| Historial de movimientos de créditos | ◐ | ❓ | ✅ | ❓ | ◐ | ◐ | |
| Cumpleaños del mes | ✅ | ✅ | ❓ | ❓ | ◐ | ❓ | |

## 4 · Planes, paquetes y créditos

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Paquete de N clases con vigencia | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | |
| Congelamiento de días | ✅ | ✅ | ❓ | ❓ | ✅ | ❓ | |
| Membresía ilimitada | ◐ | ✅ | ✅ | ✅ | ✅ | ❓ | Nexo: con el centinela `999`, no con una columna de tipo |
| Columna de tipo de plan | ➖ | ✅ | ✅ | ❓ | ✅ | ✅ | Spazio: créditos, membresía e inscripción son productos distintos |
| **Costo en créditos distinto por tipo de clase** | ✅ | ➖ | ❓ | ❓ | ➖ | ❓ | **Nexo por delante**; FitCo lo resuelve al revés |
| **Restringir el paquete a ciertos tipos de clase** | ◐ | ◐ | ✅ | ❓ | ✅ | ❓ | Nexo lo resuelve por precio en créditos, no por prohibición |
| Reparto de sesiones por disciplina dentro del plan | ➖ | ✅ | ➖ | ❓ | ❓ | ❓ | Descartado: elegimos créditos |
| **Límite de reservas por día y por semana** | ➖ | ❓ | ✅ | ❓ | ✅ | ❓ | |
| **Límite de reservas activas a la vez** | ➖ | ❓ | ✅ | ❓ | ❓ | ❓ | Por cliente y total |
| **Restringir el paquete por días de la semana y por horas** | ➖ | ❓ | ✅ | ❓ | ◐ | ❓ | El paquete de horario valle |
| **La vigencia arranca en la primera reserva, no en la compra** | ➖ | ❓ | ✅ | ❓ | ✅ | ❓ | |
| **Reservar lugares para un acompañante con el mismo paquete** | ◐ | ❓ | ✅ | ❓ | ◐ | ❓ | Nexo lo resuelve con invitados |
| Plan de prueba, contado y reportado aparte | ➖ | ✅ | ✅ | ❓ | ✅ | ❓ | |
| Clase suelta distinguible de un paquete | ◐ | ✅ | ✅ | ✅ | ✅ | ✅ | Nexo: un paquete de 1 |
| Suscripción con cobro recurrente | ➖ | ✅ | ✅ | ❓ | ✅ | ✅ | Spazio: casilla «cargo domiciliado» en el propio paquete |
| Descuento por domiciliación | ➖ | ❓ | ❓ | ❓ | ❓ | ❓ | Pedido del estudio, 24-nov |
| Vigencia mensual (vence el día del mes) | ➖ | ✅ | ❓ | ❓ | ✅ | ❓ | |
| Matrícula o inscripción obligatoria | ➖ | ✅ | ✅ | ❓ | ✅ | ❓ | **El estudio no cobra inscripción** (1-dic-2026) |
| Impuesto por plan | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Orden de los planes en la vitrina | ➖ | ✅ | ❓ | ❓ | ◐ | ❓ | |
| **Membresía promocional activa pero oculta de la vitrina** | ➖ | ❓ | ❓ | ✅ | ✅ | ❓ | Se vende mientras dura la promoción; al ocultarla, quien compró conserva el precio |

## 5 · Cobro, caja y dinero

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Punto de venta en el estudio | ✅ | ✅ | ◐ | ✅ | ✅ | ✅ | Spazio: solo vende planes |
| Inventario con stock | ✅ | ✅ | ➖ | ❓ | ✅ | ➖ | Spazio: no hay productos en el menú |
| Tipo de venta por producto (presencial / en línea) | ➖ | ✅ | ❓ | ❓ | ◐ | ❓ | |
| Cupones con analítica de uso | ✅ | ✅ | ◐ | ❓ | ◐ | ❓ | Spazio: hay columna de cupón en ventas, no se vio el módulo |
| Pagos parciales y cartera por cobrar | ✅ | ✅ | ❓ | ❓ | ✅ | ◐ | |
| Corrección y eliminación de pagos | ✅ | ❓ | ❓ | ❓ | ❓ | ❓ | |
| Egresos | ✅ | ✅ | ➖ | ✅ | ✅ | ◐ | Spazio: no está en el menú |
| Tipo y folio de comprobante en el egreso | ➖ | ✅ | ➖ | ❓ | ❓ | ❓ | |
| Corte de caja | ➖ | ✅ | ❓ | ✅ | ❓ | ◐ | |
| Facturación | ◐ | ❓ | ❓ | ❓ | ❓ | ◐ | Nexo: solo la marca `requiere_factura` |
| Reembolsos registrados | ◐ | ❓ | ❓ | ✅ | ❓ | ❓ | Nexo: corrección y eliminación del pago |

## 6 · Venta en línea y web pública

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Horario público, sin iniciar sesión | ➖ | ✅ | ❓ | ❓ | ✅ | ✅ | |
| Reserva desde la web pública | ➖ | ✅ | ❓ | ❓ | ◐ | ✅ | |
| Widget incrustable en el sitio propio del estudio | ➖ | ✅ | ❓ | ➖ | ❓ | ◐ | |
| Sitio hospedado por la herramienta | ➖ | ✅ | ❓ | ❓ | ✅ | ✅ | |
| Registro de la alumna en línea | ➖ | ✅ | ❓ | ❓ | ✅ | ✅ | Llega con la Etapa 4 |
| Venta de paquetes en línea | ➖ | ✅ | ✅ | ❓ | ✅ | ✅ | Spazio: tienda dentro de la app de la alumna |
| Cobro con tarjeta | ➖ | ✅ | ◐ | ❓ | ✅ | ✅ | Spazio: la suscripción domiciliada lo supone; no se vio la pasarela |
| **Pago presencial con reserva bloqueada hasta pagar** | ➖ | ✅ | ❓ | ❓ | ✅ | ❓ | La idea más aprovechable: no necesita pasarela |
| Ficha pública del estudio para mandar por WhatsApp | ➖ | ✅ | ❓ | ❓ | ❓ | ✅ | |
| **Reserva desde Google Maps (Google Business)** | ➖ | ❓ | ❓ | ✅ | ❓ | ❓ | Corta el camino: ni Instagram ni sitio de por medio |
| Kiosko para la recepción | ✅ | ❓ | ❓ | ❓ | ◐ | ❓ | |
| App instalable (PWA) | ➖ | ✅ | ◐ | ✅ | ✅ | ✅ | Nexo no tiene manifiesto |
| App de marca en las tiendas | ➖ | ✅ | ❓ | ➖ | ➖ | ➖ | |

## 7 · Comunicación

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Enlaces de WhatsApp prearmados | ✅ | ❓ | ❓ | ✅ | ❓ | ❓ | |
| Plantillas de mensaje editables, fuera del código | ➖ | ✅ | ❓ | ✅ | ◐ | ✅ | |
| Editor de correo con campos combinados | ➖ | ✅ | ❓ | ❓ | ◐ | ✅ | Etapa 8 |
| **Campañas segmentadas a prospectos que no han comprado** | ➖ | ✅ | ❓ | ✅ | ◐ | ❓ | |
| Campañas por WhatsApp | ➖ | ❓ | ❓ | ◐ | ➖ | ❓ | Fitune: en pruebas, «dos semanas, máximo tres» |
| Recordatorios automáticos encadenados | ➖ | ✅ | ❓ | ❓ | ◐ | ❓ | Etapa 8 |
| Avisos del estudio a las alumnas | ✅ | ❓ | ➖ | ✅ | ✅ | ❓ | Spazio: no está en el menú |
| Encuesta a las alumnas (NPS u otra) | ➖ | ◐ | ❓ | ❓ | ◐ | ❓ | La de FitCo es a los administradores, no a las alumnas |

## 8 · Reportes y dirección

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Tablero con ingresos del día y del mes | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | |
| **Tasa de asistencia global, y su equivalente en dinero** | ◐ | ❓ | ❓ | ✅ | ◐ | ❓ | Nexo tiene el % por alumna, no el del estudio |
| Meta mensual con avance | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| P&L mensual | ✅ | ✅ | ➖ | ❓ | ✅ | ◐ | Sin egresos no hay P&L |
| Histórico por mes | ✅ | ✅ | ❓ | ❓ | ◐ | ✅ | |
| Periodo comparado con % de crecimiento | ➖ | ✅ | ❓ | ❓ | ✅ | ❓ | |
| Ticket promedio | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Producto más vendido | ◐ | ✅ | ❓ | ✅ | ❓ | ❓ | |
| Ventas por plan | ◐ | ✅ | ◐ | ❓ | ❓ | ✅ | |
| **Mapa de calor de demanda por día y hora** | ➖ | ❓ | ✅ | ❓ | ✅ | ✅ | Contesta a qué hora abrir clase |
| **Ocupación media por tipo de clase** | ◐ | ❓ | ✅ | ❓ | ✅ | ❓ | |
| **Ranking de alumnas por asistencias y por cancelaciones** | ➖ | ❓ | ✅ | ❓ | ◐ | ✅ | |
| **Altas de clientes por semana** | ➖ | ✅ | ✅ | ❓ | ✅ | ✅ | |
| Próximas renovaciones y clientes sin renovar | ◐ | ✅ | ❓ | ❓ | ◐ | ◐ | Nexo: alerta de paquetes por vencer |
| Conversión de clase de prueba a membresía | ➖ | ✅ | ❓ | ❓ | ❓ | ❓ | Depende del plan de prueba |
| Cancelaciones y faltas | ✅ | ✅ | ✅ | ❓ | ✅ | ✅ | |
| Alertas de inasistencia y reincidentes | ✅ | ❓ | ❓ | ✅ | ❓ | ❓ | |
| Nómina / pago a instructores | ✅ | ✅ | ➖ | ✅ | ✅ | ✅ | Spazio: no está en el menú |
| Exportación a CSV | ✅ | ✅ | ✅ | ❓ | ❓ | ✅ | Spazio: CSV, Excel, PDF e impresión en las tablas |
| **Reportes personalizados con filtros** | ➖ | ❓ | ❓ | ✅ | ❓ | ❓ | Fitune filtra por servicio, entrenador, fecha y forma de pago |

## 9 · Instructores

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Portal propio con sus clases | ✅ | ❓ | ❓ | ✅ | ✅ | ✅ | |
| Pase de lista desde el portal | ✅ | ❓ | ❓ | ✅ | ✅ | ✅ | |
| Especialidades por instructor | ✅ | ✅ | ✅ | ❓ | ❓ | ❓ | |
| Color por instructor en la agenda | ✅ | ✅ | ❓ | ❓ | ❓ | ❓ | |
| Pago por hora y por salario | ◐ | ✅ | ➖ | ❓ | ✅ | ✅ | |
| Dispersión de la nómina desde la plataforma | ➖ | ❓ | ➖ | ➖ | ❓ | ❓ | En Fitune está en desarrollo |
| Calificación del instructor por la alumna | ➖ | ✅ | ❓ | ❓ | ◐ | ❓ | |

## 10 · Plataforma

| Capacidad | Nexo | FitCo | Spazio | Fitune | Core | PR360 | Nota |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| Roles diferenciados | ✅ | ✅ | ◐ | ✅ | ✅ | ✅ | De Spazio se vieron administración y alumna |
| Permisos por renglón (RLS), no por pantalla | ✅ | ➖ | ❓ | ➖ | ❓ | ❓ | **Nexo por delante**; obligado por la LFPDPPP |
| Matriz de permisos editable | ➖ | ❓ | ❓ | ✅ | ✅ | ❓ | Descartado a propósito |
| Multiestablecimiento | ➖ | ✅ | ✅ | ❓ | ✅ | ❓ | Descartado: un solo estudio |
| Respaldo exportable e importable | ✅ | ❓ | ❓ | ❓ | ◐ | ◐ | |
| Identidad visual del estudio en toda la app | ✅ | ◐ | ◐ | ◐ | ✅ | ✅ | Nexo: seis temas derivados del manual de marca |
| **Gamificación: rachas y ranking visibles para la alumna** | ➖ | ❓ | ❓ | ✅ | ✅ | ❓ | **Pedido de Eneas.** Excluyente de la multa por falta |
| Integración con pases corporativos (Total Pass, Wellhub, Fitpass) | ➖ | ❓ | ❓ | ✅ | ✅ | ❓ | Decisión de negocio, no de software |
| Videoteca on-demand | ➖ | ✅ | ❓ | ➖ | ✅ | ✅ | Descartado |
| Clases en vivo | ➖ | ✅ | ❓ | ➖ | ❓ | ❓ | Descartado |
| CRM con agentes de IA | ➖ | ✅ | ❓ | ➖ | ◐ | ❓ | Descartado |
| Onboarding guiado dentro del producto | ➖ | ✅ | ❓ | ➖ | ✅ | ❓ | Descartado: es de un SaaS multicliente |
| El dato es del estudio, sin renta mensual | ✅ | ➖ | ➖ | ➖ | ➖ | ➖ | La razón de fondo de construir en vez de rentar |

---

## Cómo se lee este comparativo

**Nexo gana donde importa en este negocio**: expediente clínico con permisos por renglón, créditos
por tipo de clase, validación de empalmes, mapa de sala y la identidad de la marca en toda la app.
No son casualidades: son las cosas que un producto hecho para **este** estudio puede hacer y uno
hecho para muchos no.

**Nexo pierde en todo lo que mira hacia afuera**: horario público, reserva y cobro desde la web,
correo con plantillas y recordatorios. Es coherente con la historia del proyecto —se portó primero
la operación interna— y es donde está el siguiente salto.

**Y pierde en las reglas del paquete.** Es el hallazgo de SpazioFit y no se parece al anterior: no
es una pantalla que falte, son condiciones que hoy en Nexo están implícitas en el código o no
existen. Plazo de cancelación, topes de reserva, horario valle, vigencia que arranca al reservar,
multa por falta. Un estudio chico defiende su cupo con eso.

**Las tres miran hacia lados distintos.** FitCo quiere ser el sistema completo del centro;
SpazioFit afina las reglas del paquete; Fitune se ocupa de traer gente de afuera y que no se vaya
—sitio, app de marca, pasarela, campañas, prospectos, rachas— y su operación interna es la más
floja de las tres: no lleva inventario, no tiene credencial con QR y no se le vio expediente.

**El tamaño del competidor no predice de quién se aprende.** FitCo es el más grande y aportó más
candidatas, pero la pantalla mejor diseñada de las cuatro herramientas es el formulario de paquete
de SpazioFit, que es la más chica.

**Donde las cuatro coinciden, el hueco es real.** Suscripción con cobro recurrente y app
instalable las traen las tres que pudimos ver con detalle. Eso pesa más que cualquier
recomendación de vendedor.

**Lo que marca `➖` en las cinco columnas no existe en el mercado que vimos**, y eso también es
información: no todo lo que falta es urgente.
