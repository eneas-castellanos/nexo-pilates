# -*- coding: utf-8 -*-
# Genera docs/mockups/iconos.html: comparativa de 4 familias de iconos sobre el
# inventario real de Nexo Pilates. Todo el SVG queda inline en el HTML.
import os, html

# ---------------------------------------------------------------- inventario
# (clave, etiqueta, emoji actual, grupo)
INV = [
 ("inicio","Inicio","\U0001F3E0","nav"),
 ("agenda","Agenda","\U0001F4C5","nav"),
 ("alumnos","Alumnos","\U0001F465","nav"),
 ("invitados","Invitados","\U0001F91D","nav"),
 ("profesores","Profesores","\U0001F9D8","nav"),
 ("paquetes","Paquetes","\U0001F39F","nav"),
 ("salas","Salas","\U0001F6CB","nav"),
 ("pos","Punto de venta","\U0001F6D2","nav"),
 ("pagos","Pagos","\U0001F4B3","nav"),
 ("reportes","Reportes","\U0001F4CA","nav"),
 ("editar","Editar","✏️","accion"),
 ("borrar","Borrar","\U0001F5D1️","accion"),
 ("confirmar","Confirmar","✔️","accion"),
 ("cerrar","Cerrar","✕","accion"),
 ("agregar","Agregar","+","accion"),
 ("exportar","Exportar","⬇️","accion"),
 ("asistio","Asistió","✓","estado"),
 ("falta","Falta","⛔","estado"),
 ("pendiente","Pendiente","⏳","estado"),
 ("salud","Alerta de salud","\U0001FA7A","estado"),
 ("cumple","Cumpleaños","\U0001F382","estado"),
 ("checkin","Check-in","\U0001F6AA","portal"),
 ("creditos","Créditos","\U0001F39F","portal"),
 ("historial","Historial","\U0001F553","portal"),
]
EXTRA = ["menu"]   # simbolos que se dibujan pero no entran en la tabla comparativa
GRUPOS = {"nav":"Navegación de la barra lateral","accion":"Acciones de fila",
          "estado":"Estados","portal":"Portales (alumno, profesor, kiosko)"}

# ------------------------------------------------- F1 · Trazo fino (redondeado)
F1 = {
"inicio":["M3.9 10.3 12 4l8.1 6.3V19.6a1 1 0 0 1-1 1h-4.6v-5.8h-5v5.8H4.9a1 1 0 0 1-1-1Z"],
"agenda":["M5.7 5.3h12.6a2.3 2.3 0 0 1 2.3 2.3v10.7a2.3 2.3 0 0 1-2.3 2.3H5.7a2.3 2.3 0 0 1-2.3-2.3V7.6a2.3 2.3 0 0 1 2.3-2.3Z",
          "M3.4 10.1h17.2","M8.3 3.4v3.8","M15.7 3.4v3.8"],
"alumnos":["M9.3 5.3a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6Z",
           "M3.7 20.4c0-3.1 2.5-5.6 5.6-5.6s5.6 2.5 5.6 5.6",
           "M16.6 6.4a3.1 3.1 0 0 1 0 6","M18 15.1c1.6.8 2.6 2.4 2.6 4.2"],
"invitados":["M9.8 5.2a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 0 1 0-6.8Z",
             "M3.8 20.5c0-3.3 2.7-6 6-6s6 2.7 6 6","M18.5 9v5.2","M15.9 11.6h5.2"],
"profesores":["M12 3.3a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2Z","M12 8.5v5.6",
              "m12 14.1-3.6 6.4","m12 14.1 3.6 6.4","M7.7 11.2 12 12.5l4.3-1.3"],
"paquetes":["M5.3 7.6h13.4a1.8 1.8 0 0 1 1.8 1.8v1.3a1.5 1.5 0 0 0 0 2.6v1.3a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8v-1.3a1.5 1.5 0 0 0 0-2.6V9.4a1.8 1.8 0 0 1 1.8-1.8Z",
            ('M14.4 8.3v7.4', 'stroke-dasharray="1.5 1.9"')],
"salas":["M5.2 4.6h13.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2V6.6a2 2 0 0 1 2-2Z",
         "M7 7.6h3.4a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1Z",
         "M7 13h3.4a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1Z",
         "M13.6 7.6H17a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-3.4a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1Z",
         "M13.6 13H17a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-3.4a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1Z"],
"pos":["M9.6 18.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z",
       "M17.6 18.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z",
       "M2.6 3.9h2.4l2.6 11.2h11.2","M6.4 7.6h14l-1.7 6.1H7.8"],
"pagos":["M5.1 5.6h13.8a2.3 2.3 0 0 1 2.3 2.3v8.2a2.3 2.3 0 0 1-2.3 2.3H5.1a2.3 2.3 0 0 1-2.3-2.3V7.9a2.3 2.3 0 0 1 2.3-2.3Z",
         "M2.8 10.2h18.4","M6.3 14.6h3.8"],
"reportes":["M3.8 20.5h16.4",
            "M6.5 12.8h1.6a.9.9 0 0 1 .9.9v5.4H5.6v-5.4a.9.9 0 0 1 .9-.9Z",
            "M11.2 7.4h1.6a.9.9 0 0 1 .9.9v10.8h-3.4V8.3a.9.9 0 0 1 .9-.9Z",
            "M15.9 10.2h1.6a.9.9 0 0 1 .9.9v8h-3.4v-8a.9.9 0 0 1 .9-.9Z"],
"editar":["M16.3 4a2.1 2.1 0 0 1 3 0l.8.8a2.1 2.1 0 0 1 0 3L8.5 19.4l-4.6 1.1 1.1-4.6Z","M14.8 5.5l3.8 3.8"],
"borrar":["M3.9 6.7h16.2","M8.6 6.7V4.6a1.2 1.2 0 0 1 1.2-1.2h4.4a1.2 1.2 0 0 1 1.2 1.2v2.1",
          "M6 6.7l.9 12.9a1.4 1.4 0 0 0 1.4 1.3h7.4a1.4 1.4 0 0 0 1.4-1.3l.9-12.9",
          "M10.3 10.6v6.3","M13.7 10.6v6.3"],
"confirmar":["M4.6 12.8 9.4 17.6 19.4 6.4"],
"cerrar":["M5.8 5.8 18.2 18.2","M18.2 5.8 5.8 18.2"],
"agregar":["M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z","M12 7.9v8.2","M7.9 12h8.2"],
"exportar":["M12 3.7v10.6","m7.9 10.2 4.1 4.1 4.1-4.1",
            "M4.1 16.5v2.5a1.4 1.4 0 0 0 1.4 1.4h13a1.4 1.4 0 0 0 1.4-1.4v-2.5"],
"asistio":["M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z","m8.1 12.4 2.9 2.9 5-5.8"],
"falta":["M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z","M9.2 9.2 14.8 14.8","M14.8 9.2 9.2 14.8"],
"pendiente":["M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z","M12 7.3V12l3.3 2.1"],
"salud":["M12 20.3S4.2 15.7 4.2 10.4A4.1 4.1 0 0 1 12 8.5a4.1 4.1 0 0 1 7.8 1.9c0 5.3-7.8 9.9-7.8 9.9Z",
         "M7.2 12.4h2.3l1.3-2.3 1.9 4 1.3-1.7h2.8"],
"cumple":["M6.4 13.2h11.2a1.6 1.6 0 0 1 1.6 1.6v5.7H4.8v-5.7a1.6 1.6 0 0 1 1.6-1.6Z",
          "M3.9 20.5h16.2","M4.8 16.4c1.4 0 1.4 1.3 2.9 1.3s1.4-1.3 2.9-1.3 1.4 1.3 2.9 1.3 1.4-1.3 2.9-1.3 1.4 1.3 2.8 1.3",
          "M12 13.2V9.2",
          "M12 8.2a1.1 1.1 0 0 0 1.1-1.1c0-.9-1.1-2-1.1-2s-1.1 1.1-1.1 2A1.1 1.1 0 0 0 12 8.2Z"],
"checkin":["M13.6 3.6h4.6a1.6 1.6 0 0 1 1.6 1.6v13.6a1.6 1.6 0 0 1-1.6 1.6h-4.6",
           "m10.4 8.2 3.8 3.8-3.8 3.8","M14.2 12H4.2"],
"creditos":["M8.6 4.8a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6Z","M8.6 7.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Z",
            "M15.4 9.6a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6Z","M15.4 12.3a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Z"],
"menu":["M3.8 7h16.4","M3.8 12h16.4","M3.8 17h16.4"],
"historial":["M4.5 5.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z","M8.6 7h12",
             "M4.5 10.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z","M8.6 12h12",
             "M4.5 15.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z","M8.6 17h12"],
}

# ------------------------- F2 · Trazo Nexo (geométrico) — (d, cuerpo?) por path
# cuerpo=True → en la variante dúo tono (F4) ese path lleva el relleno pálido.
F2 = {
"inicio":[("M5.2 10.4V20.4h13.6V10.4",1),("M3 11.6 12 4.4l9 7.2",0),("M9.8 20.4v-6.4h4.4v6.4",0)],
"agenda":[("M3 6.6h18V21H3Z",1),("M3 11.2h18",0),("M7.6 3.4v3.2",0),("M16.4 3.4v3.2",0)],
"alumnos":[("M9.2 4.6a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 0 1 0-6.8Z",1),
           ("M3 20.6v-1.4c0-2.8 2.8-4.6 6.2-4.6s6.2 1.8 6.2 4.6v1.4Z",1),
           ("M16.8 6.4a2.8 2.8 0 0 1 0 5.6",0),("M18.4 15c1.6.7 2.6 2.1 2.6 4v1.6",0)],
"invitados":[("M9.6 4.8a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z",1),
             ("M3.2 20.6v-1.2c0-2.9 2.9-4.8 6.4-4.8s6.4 1.9 6.4 4.8v1.2Z",1),
             ("M18.6 9.2v5.2",0),("M16 11.8h5.2",0)],
"profesores":[("M12 3.6a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4Z",1),("M12 9v5.4",0),
              ("M12 14.4 8.2 20.6",0),("M12 14.4l3.8 6.2",0),("M7.4 11.2h9.2",0)],
"paquetes":[("M3 8h18v2.6a1.4 1.4 0 0 0 0 2.8V16H3v-2.6a1.4 1.4 0 0 0 0-2.8Z",1),
            (("M14.2 8.4v7.2",'stroke-dasharray="1.6 2"'),0),("M6.4 10.8h4.2",0),("M6.4 13.2h4.2",0)],
"salas":[("M3 5h18v14H3Z",1),("M5.8 8h4.4v3.2H5.8Z",0),("M5.8 12.8h4.4V16H5.8Z",0),
         ("M13.8 8h4.4v3.2h-4.4Z",0),("M13.8 12.8h4.4V16h-4.4Z",0)],
"pos":[("M7 8.4h13.4l-1.8 5.6H8.2Z",1),("M3 4.4h3l2.6 11h11",0),
       ("M9.8 18.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z",1),
       ("M17.6 18.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z",1)],
"pagos":[("M2.4 6h19.2v12H2.4Z",1),("M2.4 10.4h19.2",0),("M5.8 14.4h4.4",0)],
"reportes":[("M5.6 14.2h3.4v6.4H5.6Z",1),("M10.3 8.4h3.4v12.2h-3.4Z",1),
            ("M15 11.4h3.4v9.2H15Z",1),("M3 20.6h18",0)],
"editar":[("M15.8 4.4 19.6 8.2 8.4 19.4l-5 1.2 1.2-5Z",1),("M14 6.2l3.8 3.8",0)],
"borrar":[("M5.8 6.4 6.8 20.6h10.4L18.2 6.4Z",1),("M3.4 6.4h17.2",0),
          ("M8.6 6.4V3.4h6.8v3",0),("M10.2 10.4v6.2",0),("M13.8 10.4v6.2",0)],
"confirmar":[("M4 12.4 9.2 17.6 20 6.8",0)],
"cerrar":[("M5.2 5.2 18.8 18.8",0),("M18.8 5.2 5.2 18.8",0)],
"agregar":[("M3.6 3.6h16.8v16.8H3.6Z",1),("M12 7.6v8.8",0),("M7.6 12h8.8",0)],
"exportar":[("M3.4 16.6v4h17.2v-4",1),("M12 3.4v10.8",0),("M7.4 9.8 12 14.4l4.6-4.6",0)],
"asistio":[("M3.6 3.6h16.8v16.8H3.6Z",1),("M7.6 12.2 10.8 15.4 16.4 8.6",0)],
"falta":[("M3.6 3.6h16.8v16.8H3.6Z",1),("M8.6 8.6 15.4 15.4",0),("M15.4 8.6 8.6 15.4",0)],
"pendiente":[("M12 3.6a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8Z",1),("M12 7v5h4.2",0)],
"salud":[("M12 20.6 4.4 13V9.8l3.4-3.4h2.6L12 8.2l1.6-1.8h2.6l3.4 3.4V13Z",1),
         ("M7 12.6h2.4l1.4-2.4 1.8 4 1.2-1.6h3.2",0)],
"cumple":[("M5.4 13.8h13.2v6.8H5.4Z",1),("M3.6 20.6h16.8",0),("M5.4 17.4l2.2-1.6 2.2 1.6 2.2-1.6 2.2 1.6 2.2-1.6 2.2 1.6",0),
          ("M12 13.8V9.4",0),("M10.4 7.8h3.2",0)],
"checkin":[("M14.6 3.6h6v16.8h-6Z",1),("M9 8.4 12.6 12 9 15.6",0),("M12.6 12H3.4",0)],
"creditos":[("M8.6 4.6a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Z",1),("M8.6 7.3a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Z",0),
            ("M15.4 9.6a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Z",1),("M15.4 12.3a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Z",0)],
"menu":[("M3.4 6.8h17.2",0),("M3.4 12h17.2",0),("M3.4 17.2h17.2",0)],
"historial":[("M3.4 5.8h3v3h-3Z",1),("M8.6 7.3h12",0),("M3.4 10.6h3v3h-3Z",1),
             ("M8.6 12.1h12",0),("M3.4 15.4h3v3h-3Z",1),("M8.6 16.9h12",0)],
}

# ------------------------------------------------------- F3 · Sólido (relleno)
F3 = {
"inicio":["M11.3 3.2a1.1 1.1 0 0 1 1.4 0l8.3 6.6a1 1 0 0 1 .4.8v9.1a1.3 1.3 0 0 1-1.3 1.3h-4.9v-5.6a1.1 1.1 0 0 0-1.1-1.1h-3.8a1.1 1.1 0 0 0-1.1 1.1V21H3.9a1.3 1.3 0 0 1-1.3-1.3v-9.1a1 1 0 0 1 .4-.8Z"],
"agenda":["M7.4 2.6a1.1 1.1 0 0 1 1.1 1.1v1.2h7v-1.2a1.1 1.1 0 0 1 2.2 0v1.2h.8a3 3 0 0 1 3 3v1H2.5v-1a3 3 0 0 1 3-3h.8V3.7a1.1 1.1 0 0 1 1.1-1.1Z",
          "M2.5 10.9h19v7.2a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3Z"],
"alumnos":["M8.8 4.4a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2Z",
           "M8.8 13.2c-3.6 0-6.4 2.2-6.4 5.2v1.1a1.1 1.1 0 0 0 1.1 1.1h10.6a1.1 1.1 0 0 0 1.1-1.1v-1.1c0-3-2.8-5.2-6.4-5.2Z",
           "M17 5.9a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8Z",
           "M16.6 13.4c2.9.1 5 2.2 5 4.9v.9a1 1 0 0 1-1 1h-2.9v-1.8a7.7 7.7 0 0 0-1.1-5Z"],
"invitados":["M9.6 4.6a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4Z",
             "M9.6 13.4c-3.7 0-6.6 2.3-6.6 5.4v1a1.1 1.1 0 0 0 1.1 1.1h11a1.1 1.1 0 0 0 1.1-1.1v-1c0-3.1-2.9-5.4-6.6-5.4Z",
             "M18.6 8.1a1 1 0 0 1 1 1v1.4h1.4a1 1 0 0 1 0 2h-1.4v1.4a1 1 0 0 1-2 0v-1.4h-1.4a1 1 0 0 1 0-2h1.4V9.1a1 1 0 0 1 1-1Z"],
"profesores":["M12 3.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6Z",
              "M7.6 10.2a1.1 1.1 0 0 0-.3 2.2l3.6 1.1v1.1l-3.6 5.9a1.2 1.2 0 0 0 2 1.2l2.7-4.5 2.7 4.5a1.2 1.2 0 0 0 2-1.2l-3.6-5.9v-1.1l3.6-1.1a1.1 1.1 0 0 0-.3-2.2Z"],
"paquetes":["M4.8 7.4h8.4v1.5h1.6V7.4h4.4a2 2 0 0 1 2 2v1.3a1.4 1.4 0 0 0 0 2.6v1.3a2 2 0 0 1-2 2h-4.4v-1.5h-1.6v1.5H4.8a2 2 0 0 1-2-2v-1.3a1.4 1.4 0 0 0 0-2.6V9.4a2 2 0 0 1 2-2Zm8.4 3.6v2h1.6v-2Z"],
"salas":["M4.8 4.4h14.4a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H4.8a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Zm1.4 3.2a1 1 0 0 0-1 1v1.2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V8.6a1 1 0 0 0-1-1Zm0 5.4a1 1 0 0 0-1 1v1.2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V14a1 1 0 0 0-1-1Zm7.6-5.4a1 1 0 0 0-1 1v1.2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V8.6a1 1 0 0 0-1-1Zm0 5.4a1 1 0 0 0-1 1v1.2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V14a1 1 0 0 0-1-1Z"],
"pos":["M2.6 3a1.1 1.1 0 0 0 0 2.2h1.8l2.5 10.6a1.1 1.1 0 0 0 1.1.9h11a1.1 1.1 0 0 0 0-2.2H8.9l-.4-1.6h10.2a1.1 1.1 0 0 0 1.1-.8l1.6-5.7a1.1 1.1 0 0 0-1.1-1.4H6.2L5.7 3.9A1.1 1.1 0 0 0 4.6 3Z",
       "M9.6 17.8a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z",
       "M17.6 17.8a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z"],
"pagos":["M5 5.4h14a2.6 2.6 0 0 1 2.6 2.6v1.1H2.4V8A2.6 2.6 0 0 1 5 5.4Z",
         "M2.4 11.3h19.2V16a2.6 2.6 0 0 1-2.6 2.6H5A2.6 2.6 0 0 1 2.4 16Zm3.4 3a1 1 0 0 0 0 2h3.4a1 1 0 0 0 0-2Z"],
"reportes":["M3.8 19.4h16.4a1.1 1.1 0 0 1 0 2.2H3.8a1.1 1.1 0 0 1 0-2.2Z",
            "M6.3 12.4h2a1.1 1.1 0 0 1 1.1 1.1v4.4H5.2v-4.4a1.1 1.1 0 0 1 1.1-1.1Z",
            "M11 6.6h2a1.1 1.1 0 0 1 1.1 1.1v10.2H9.9V7.7A1.1 1.1 0 0 1 11 6.6Z",
            "M15.7 9.8h2a1.1 1.1 0 0 1 1.1 1.1v7H14.6v-7a1.1 1.1 0 0 1 1.1-1.1Z"],
"editar":["M16.1 3.4a2.4 2.4 0 0 1 3.4 0l1.1 1.1a2.4 2.4 0 0 1 0 3.4l-1.4 1.4-4.5-4.5Z",
          "M13.2 6.3l4.5 4.5-9.3 9.3-5.5 1.2 1.2-5.5Z"],
"borrar":["M9.8 2.6h4.4a1.4 1.4 0 0 1 1.4 1.4v1.6h4.5a1.1 1.1 0 0 1 0 2.2H3.9a1.1 1.1 0 0 1 0-2.2h4.5V4a1.4 1.4 0 0 1 1.4-1.4Z",
          "M5.6 9.4h12.8l-.9 10.3a1.8 1.8 0 0 1-1.8 1.6H8.3a1.8 1.8 0 0 1-1.8-1.6Zm3.6 2.4a.9.9 0 0 0-.9.9v5.1a.9.9 0 0 0 1.8 0v-5.1a.9.9 0 0 0-.9-.9Zm5.6 0a.9.9 0 0 0-.9.9v5.1a.9.9 0 0 0 1.8 0v-5.1a.9.9 0 0 0-.9-.9Z"],
"confirmar":["M19.9 5.7a1.4 1.4 0 0 1 .1 2L10.5 18.8a1.4 1.4 0 0 1-2 .1l-4.8-4.5a1.4 1.4 0 0 1 1.9-2l3.7 3.5 8.6-10.1a1.4 1.4 0 0 1 2-.1Z"],
"cerrar":["M5.9 4.3 12 10.4l6.1-6.1a1.4 1.4 0 0 1 2 2L14 12.4l6.1 6.1a1.4 1.4 0 0 1-2 2L12 14.4l-6.1 6.1a1.4 1.4 0 0 1-2-2l6.1-6.1L3.9 6.3a1.4 1.4 0 0 1 2-2Z"],
"agregar":["M12 2.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4Zm0 4a1.2 1.2 0 0 0-1.2 1.2v2.8H8a1.2 1.2 0 0 0 0 2.4h2.8v2.8a1.2 1.2 0 0 0 2.4 0v-2.8H16a1.2 1.2 0 0 0 0-2.4h-2.8V8A1.2 1.2 0 0 0 12 6.8Z"],
"exportar":["M12 2.6a1.2 1.2 0 0 1 1.2 1.2v7.6l2.2-2.2a1.2 1.2 0 0 1 1.7 1.7l-4.2 4.2a1.2 1.2 0 0 1-1.7 0L7 10.9a1.2 1.2 0 0 1 1.7-1.7l2.1 2.2V3.8A1.2 1.2 0 0 1 12 2.6Z",
            "M3 15.6a1.2 1.2 0 0 1 1.2 1.2v2h15.6v-2a1.2 1.2 0 0 1 2.4 0v2.2a2 2 0 0 1-2 2H3.8a2 2 0 0 1-2-2v-2.2A1.2 1.2 0 0 1 3 15.6Z"],
"asistio":["M12 2.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4Zm4.7 5.6a1.2 1.2 0 0 0-1.7.2l-4.3 5-2.1-2.1a1.2 1.2 0 0 0-1.7 1.7l3 3a1.2 1.2 0 0 0 1.8-.1l5.2-6a1.2 1.2 0 0 0-.2-1.7Z"],
"falta":["M12 2.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4Zm3.4 5a1.2 1.2 0 0 0-.8.4L12 10.8 9.4 8.2a1.2 1.2 0 0 0-1.7 1.7l2.6 2.6-2.6 2.6a1.2 1.2 0 0 0 1.7 1.7l2.6-2.6 2.6 2.6a1.2 1.2 0 0 0 1.7-1.7L13.7 12.5l2.6-2.6a1.2 1.2 0 0 0-.9-2.1Z"],
"pendiente":["M12 2.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4Zm0 3.6a1.2 1.2 0 0 0-1.2 1.2v5a1.2 1.2 0 0 0 .6 1l3.2 2a1.2 1.2 0 0 0 1.2-2l-2.6-1.7V7.6A1.2 1.2 0 0 0 12 6.4Z"],
"salud":[("M7.9 4.1a5 5 0 0 1 4.1 2.2 5 5 0 0 1 9.1 2.8c0 3-2.3 5.6-4.6 7.5a30 30 0 0 1-3.9 2.8 1.2 1.2 0 0 1-1.2 0 30 30 0 0 1-3.9-2.8C5.2 14.7 2.9 12.1 2.9 9.1a5 5 0 0 1 5-5Zm3 4.3a1 1 0 0 0-1 1v1.4H8.5a1 1 0 0 0-1 1v2.2a1 1 0 0 0 1 1h1.4v1.4a1 1 0 0 0 1 1h2.2a1 1 0 0 0 1-1V15h1.4a1 1 0 0 0 1-1v-2.2a1 1 0 0 0-1-1h-1.4V9.4a1 1 0 0 0-1-1Z", "evenodd")],
"cumple":["M12 2.4c.6.6 1.8 2 1.8 3.2a1.8 1.8 0 0 1-3.6 0c0-1.2 1.2-2.6 1.8-3.2Z",
          "M11 8.2h2v4.4h-2Z",
          "M7 13.4h10a2 2 0 0 1 2 2v3.2H5v-3.2a2 2 0 0 1 2-2Z",
          "M3.9 19.6h16.2a1.1 1.1 0 0 1 0 2.2H3.9a1.1 1.1 0 0 1 0-2.2Z"],
"checkin":["M13.4 2.8h4.8a2 2 0 0 1 2 2v14.4a2 2 0 0 1-2 2h-4.8a1.1 1.1 0 0 1 0-2.2h4.6V5h-4.6a1.1 1.1 0 0 1 0-2.2Z",
           "M10.1 7.2a1.2 1.2 0 0 1 1.7 0l4 4a1.2 1.2 0 0 1 0 1.7l-4 4a1.2 1.2 0 0 1-1.7-1.7l1.9-1.9H4.2a1.2 1.2 0 0 1 0-2.4h7.8l-1.9-1.9a1.2 1.2 0 0 1 0-1.8Z"],
"creditos":[("M8.6 4.4a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Zm0 3a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2Z", "evenodd"),
            ("M15.4 9.4a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Zm0 3a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2Z", "evenodd")],
"menu":["M3.8 5.9h16.4a1.1 1.1 0 0 1 0 2.2H3.8a1.1 1.1 0 0 1 0-2.2Z",
        "M3.8 10.9h16.4a1.1 1.1 0 0 1 0 2.2H3.8a1.1 1.1 0 0 1 0-2.2Z",
        "M3.8 15.9h16.4a1.1 1.1 0 0 1 0 2.2H3.8a1.1 1.1 0 0 1 0-2.2Z"],
"historial":["M4.5 5.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z","M9 5.9h11a1.1 1.1 0 0 1 0 2.2H9a1.1 1.1 0 0 1 0-2.2Z",
             "M4.5 10.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z","M9 10.9h11a1.1 1.1 0 0 1 0 2.2H9a1.1 1.1 0 0 1 0-2.2Z",
             "M4.5 15.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z","M9 15.9h11a1.1 1.1 0 0 1 0 2.2H9a1.1 1.1 0 0 1 0-2.2Z"],
}

# -------------------------------------------------------------------- familias
FAMILIAS = [
 {"id":"f1","nombre":"Trazo fino","lema":"Linea de 1.5 px, remates y uniones redondeadas, mas detalle. El estandar discreto: no compite con nada.",
  "attrs":'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"'},
 {"id":"f2","nombre":"Trazo Nexo","lema":"Linea de 1.95 px, remates planos y uniones en angulo, dibujo geometrico y ancho: la expandida de la marca traducida a icono.",
  "attrs":'fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="butt" stroke-linejoin="miter"'},
 {"id":"f3","nombre":"Solido arena","lema":"Siluetas rellenas, sin linea, esquinas generosas. Maxima legibilidad a 20 px, de pie y a plena luz.",
  "attrs":'fill="currentColor" stroke="none"'},
 {"id":"f4","nombre":"Duo tono marca","lema":"El dibujo geometrico de Trazo Nexo en dos capas: relleno palido del par semantico mas linea de 1.6 px en cobalto.",
  "attrs":'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="butt" stroke-linejoin="miter"'},
]

def parte(e):
    """Normaliza una entrada: 'd'  |  ('d', 'atributos extra')."""
    if isinstance(e, tuple):
        d, ex = e
        return d, ('fill-rule="evenodd"' if ex == "evenodd" else ex)
    return e, ""

def simbolos():
    """Sprite inline: un <symbol> por icono y familia."""
    out = []
    for f in FAMILIAS:
        fid = f["id"]
        for clave in [k for k, *_ in INV] + EXTRA:
            if fid in ("f1", "f3"):
                fuente = F1 if fid == "f1" else F3
                cuerpo = "".join(
                    f'<path d="{d}" {ex}/>' for d, ex in map(parte, fuente[clave]))
            elif fid == "f2":
                cuerpo = "".join(
                    f'<path d="{d}" {ex}/>' for d, ex in (parte(e) for e, _ in F2[clave]))
            else:
                trozos = []
                for e, es in F2[clave]:
                    d, ex = parte(e)
                    relleno = 'fill="currentColor" fill-opacity=".17"' if es else ""
                    trozos.append(f'<path d="{d}" {relleno} {ex}/>')
                cuerpo = "".join(trozos)
            out.append(f'<symbol id="{fid}-{clave}" viewBox="0 0 24 24">{cuerpo}</symbol>')
    return "\n".join(out)

def ico(fid, clave, px, extra=""):
    f = next(x for x in FAMILIAS if x["id"] == fid)
    return (f'<svg class="ico {fid}{(" " + extra) if extra else ""}" width="{px}" height="{px}" '
            f'viewBox="0 0 24 24" {f["attrs"]} aria-hidden="true"><use href="#{fid}-{clave}"/></svg>')

# ------------------------------------------------------------------ fragmentos
# Isotipo de marca, recortado de public/isotipo.svg, para la barra movil.
ISOTIPO = (
  '<svg class="iso" width="27" height="26" viewBox="1352 647 184 177" aria-hidden="true">'
  '<path fill="#fff" d="M 1452.21 761.24 C 1496.32 757.98 1531.45 728.89 1535.21 692.39 L 1481.75 692.39'
  ' C 1478.14 726.84 1462.59 752.75 1443.94 752.75 C 1425.31 752.75 1409.76 726.84 1406.15 692.39'
  ' L 1352.70 692.39 C 1356.49 729.19 1392.14 758.44 1436.75 761.30 L 1352.36 824.16 L 1417.85 824.16'
  ' L 1444.52 791.59 L 1471.20 824.16 L 1536.70 824.16 Z M 1452.21 761.24 "/>'
  '<path fill="#507ABC" d="M 1465.71 668.59 C 1465.71 680.77 1456.23 690.63 1444.53 690.63'
  ' C 1432.83 690.63 1423.35 680.77 1423.35 668.59 C 1423.35 656.42 1432.83 646.55 1444.53 646.55'
  ' C 1456.23 646.55 1465.71 656.42 1465.71 668.59 "/></svg>')

NAV_CTX = [("inicio","Inicio",0,"7"),("agenda","Agenda",0,""),("alumnos","Alumnos",1,""),
           ("paquetes","Paquetes de Clases",0,""),("reportes","Reportes",0,"")]

def ctx_sidebar(fid):
    filas = []
    for clave, tx, activo, badge in NAV_CTX:
        b = f'<span class="badge">{badge}</span>' if badge else ""
        filas.append(f'<div class="nav-btn{" active" if activo else ""}">{ico(fid,clave,22,"sobre-marino")}'
                     f'<span>{tx}</span>{b}</div>')
    return ('<div class="frag sidebar"><div class="marca">NEXO<small>PILATES</small></div>'
            + "".join(filas) + '</div>')

def ctx_tarjeta(fid):
    filas = [("10 clases Reformer","$1,800","ok","Activo"),
             ("Clase suelta Funcional","$260","ambar","Por cobrar")]
    tr = "".join(
        f'<tr><td class="nom">{n}</td><td class="mon">{m}</td>'
        f'<td><span class="chip {c}">{ico(fid,"asistio" if c=="ok" else "pendiente",14,"en-chip")}{t}</span></td>'
        f'<td class="acciones">'
        f'<button class="btn mini ghost" title="Editar">{ico(fid,"editar",20)}</button>'
        f'<button class="btn mini ghost peligro" title="Borrar">{ico(fid,"borrar",20)}</button>'
        f'</td></tr>' for n, m, c, t in filas)
    return ('<div class="frag tarjeta"><div class="tit-frag">Paquetes de clases</div>'
            f'<table><thead><tr><th>Paquete</th><th>Precio</th><th>Estado</th><th></th></tr></thead>'
            f'<tbody>{tr}</tbody></table>'
            '<div class="pie-frag">'
            f'<button class="btn">{ico(fid,"agregar",18)}<span>Nuevo paquete</span></button>'
            f'<button class="btn sec">{ico(fid,"exportar",18)}<span>Exportar</span></button>'
            '</div></div>')

def ctx_movil(fid):
    barra = ("".join(ico(fid,c,24,"sobre-marino") for c in ["inicio","agenda","alumnos"]))
    tira = "".join(f'<div class="celda-44">{ico(fid,c,44)}<span>{l}</span></div>'
                   for c, l in [("agenda","Agenda"),("checkin","Check-in"),("creditos","Créditos"),
                                ("historial","Historial"),("pos","Venta"),("salud","Salud")])
    return ('<div class="frag movil">'
            f'<div class="barra-movil">{ISOTIPO}{barra}'
            f'<span class="hamb">{ico(fid,"menu",24,"sobre-marino")}</span></div>'
            f'<div class="tira-44">{tira}</div></div>')

def tabla_comparativa():
    partes = []
    for g, titulo in GRUPOS.items():
        filas = []
        for clave, lbl, emo, gr in INV:
            if gr != g: continue
            celdas = "".join(f'<td class="c-{f["id"]}">{ico(f["id"],clave,24)}</td>' for f in FAMILIAS)
            filas.append(f'<tr><th scope="row">{lbl}</th><td class="hoy">{emo}</td>{celdas}</tr>')
        partes.append(f'<tr class="sep"><th colspan="6">{titulo}</th></tr>' + "".join(filas))
    enc = "".join(f'<th>{f["nombre"]}</th>' for f in FAMILIAS)
    return ('<table class="comp"><thead><tr><th class="w-nom">Icono</th><th>Hoy</th>'
            + enc + '</tr></thead><tbody>' + "".join(partes) + '</tbody></table>')

def bloque_familia(f):
    fid = f["id"]
    acc = "".join(ico(fid,c,20) for c,_l,_e,g in INV if g == "accion")
    nav = "".join(ico(fid,c,26) for c,_l,_e,g in INV if g == "nav")
    est = "".join(ico(fid,c,22) for c,_l,_e,g in INV if g == "estado")
    accd = "".join(ico(fid,c,20,"sobre-marino") for c,_l,_e,g in INV if g == "accion")
    navd = "".join(ico(fid,c,26,"sobre-marino") for c,_l,_e,g in INV if g == "nav")
    estd = "".join(ico(fid,c,22,"sobre-marino") for c,_l,_e,g in INV if g == "estado")
    return f'''
<section class="familia" id="{fid}">
  <h3><span class="etq">{f["nombre"]}</span></h3>
  <p class="lema-fam">{f["lema"]}</p>
  <div class="tiras">
    <div class="tira claro">
      <div class="et">Fondo lienzo · acciones de fila 20 px</div><div class="row">{acc}</div>
      <div class="et">Navegación 26 px</div><div class="row">{nav}</div>
      <div class="et">Estados 22 px</div><div class="row">{est}</div>
    </div>
    <div class="tira marino">
      <div class="et">Fondo marino (barra lateral) · 20 px</div><div class="row">{accd}</div>
      <div class="et">Navegación 26 px</div><div class="row">{navd}</div>
      <div class="et">Estados 22 px</div><div class="row">{estd}</div>
    </div>
  </div>
  <div class="contexto">
    {ctx_sidebar(fid)}
    {ctx_tarjeta(fid)}
  </div>
  <div class="contexto movil-ctx">{ctx_movil(fid)}</div>
</section>'''

CSS = """
:root{
  --verde:#507ABC; --verde-osc:#2E5373; --verde-tinte:#EAF0F8; --bosque:#2B445B;
  --crema:#F7F1E6; --arena:#F2E7D4; --linea:#EEE0C7;
  --tinta:#221E1F; --gris:#6B6862; --blanco:#fff;
  --rojo:#C53621; --rojo-bg:#FBE8E6; --ambar:#89672A; --ambar-bg:#F8EFDA;
  --ok:#4F764F; --ok-bg:#EAF0EA; --azul:#436CAE; --azul-bg:#E8EEF6;
  --morado:#7F4192; --linea-fuerte:#D1C1A5; --arena-sutil:#FBF7F1;
  --radius:16px;
  --sombra:0 1px 2px rgba(38,36,31,.05), 0 8px 24px -8px rgba(38,36,31,.09);
  --display:"Zalando Sans Expanded","Zalando Sans",Montserrat,system-ui,sans-serif;
}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Montserrat,"Avenir Next","Segoe UI",system-ui,sans-serif;background:var(--crema);
  color:var(--tinta);font-size:15px;-webkit-font-smoothing:antialiased;padding:38px 26px 90px}
.hoja{max-width:1100px;margin:0 auto}
h1{font-family:var(--display);font-size:32px;font-weight:600;letter-spacing:.3px;margin-bottom:8px}
h2{font-family:var(--display);font-size:22px;font-weight:600;letter-spacing:.2px;margin:46px 0 6px}
h3{font-family:var(--display);font-size:17px;font-weight:600;margin-bottom:4px}
.sub{color:var(--gris);font-size:14.5px;line-height:1.55;max-width:74ch}
.sub+.sub{margin-top:9px}
.et{font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:.9px;color:var(--gris);margin:14px 0 7px}
.tarjetona{background:var(--blanco);border:1px solid var(--linea);border-radius:var(--radius);
  box-shadow:var(--sombra);padding:22px 24px;margin-top:18px}
.aviso{background:var(--azul-bg);border:1px solid #cedcef;border-radius:12px;padding:13px 16px;
  font-size:13.5px;line-height:1.55;color:#2d4a74;margin-top:16px}

/* ---- tabla comparativa ---- */
table.comp{width:100%;border-collapse:collapse;margin-top:6px}
table.comp th{font-size:10.5px;text-transform:uppercase;letter-spacing:1.1px;color:var(--gris);
  text-align:center;padding:9px 10px;border-bottom:2px solid var(--arena);font-weight:600}
table.comp th.w-nom{text-align:left;width:30%}
table.comp tbody th[scope=row]{text-align:left;text-transform:none;letter-spacing:0;font-size:14px;
  font-weight:500;color:var(--tinta);border-bottom:1px solid var(--linea);padding:7px 10px}
table.comp td{text-align:center;padding:7px 10px;border-bottom:1px solid var(--linea);line-height:1}
table.comp tr.sep th{text-align:left;padding:18px 10px 7px;color:var(--verde-osc);
  border-bottom:1px solid var(--linea);letter-spacing:1.2px}
td.hoy{font-size:20px;background:var(--arena-sutil)}
td.c-f1,td.c-f2,td.c-f4{color:var(--verde-osc)}
td.c-f3{color:var(--verde-osc)}
table.comp tbody tr:hover td,table.comp tbody tr:hover th[scope=row]{background:var(--arena-sutil)}

/* ---- familias ---- */
.familia{margin-top:34px;padding-top:26px;border-top:1px solid var(--linea)}
.etq{display:inline-block;background:var(--verde-osc);color:#fbf9f3;border-radius:20px;
  padding:4px 14px;font-size:13px;letter-spacing:.4px}
.lema-fam{color:var(--gris);font-size:14px;line-height:1.55;max-width:80ch;margin-top:9px}
.tiras{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.tira{border-radius:14px;padding:14px 18px 18px;border:1px solid var(--linea)}
.tira.claro{background:var(--blanco)}
.tira.marino{background:linear-gradient(170deg,#2E5373 0%,#221E1F 100%);border-color:#1b2b3c}
.tira.marino .et{color:rgba(255,255,255,.55)}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:15px;line-height:1}
.tira.claro .row{color:var(--verde-osc)}
.tira.marino .row{color:#fff}
.ico{display:inline-block;flex-shrink:0;vertical-align:middle;overflow:visible}

/* ---- contexto ---- */
.contexto{display:grid;grid-template-columns:236px 1fr;gap:18px;margin-top:20px;align-items:start}
.contexto.movil-ctx{grid-template-columns:1fr}
.frag.sidebar{background:linear-gradient(170deg,#2E5373 0%,#221E1F 100%);border-radius:14px;
  padding:16px 14px;display:flex;flex-direction:column;gap:2px;color:#fff}
.frag.sidebar .marca{font-family:var(--display);font-size:19px;letter-spacing:2.4px;color:#f4f1e8;
  text-align:center;padding-bottom:12px;margin-bottom:8px;border-bottom:1px solid rgba(255,255,255,.14)}
.frag.sidebar .marca small{display:block;font-family:Montserrat,sans-serif;font-size:8.5px;
  letter-spacing:3.2px;opacity:.55;margin-top:3px}
.nav-btn{display:flex;align-items:center;gap:10px;width:100%;color:#e9e6dc;opacity:.68;
  padding:8px 13px;border-radius:10px;font-size:15px;font-weight:500;letter-spacing:.2px}
.nav-btn.active{opacity:1;background:rgba(244,241,232,.13);font-weight:600;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.09)}
.nav-btn .badge{margin-left:auto;background:var(--rojo);color:#fff;border-radius:10px;
  font-size:11px;padding:2px 8px;font-weight:700}
.frag.tarjeta{background:var(--blanco);border:1px solid var(--linea);border-radius:var(--radius);
  box-shadow:var(--sombra);padding:18px 20px}
.tit-frag{font-family:var(--display);font-size:16px;font-weight:600;margin-bottom:12px}
.frag.tarjeta table{width:100%;border-collapse:collapse}
.frag.tarjeta th{font-size:10px;text-transform:uppercase;letter-spacing:1.1px;color:var(--gris);
  text-align:left;padding:8px 10px;border-bottom:2px solid var(--arena);font-weight:600}
.frag.tarjeta td{padding:9px 10px;border-bottom:1px solid var(--linea);font-size:14px}
.frag.tarjeta td.mon{font-variant-numeric:tabular-nums}
.chip{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:3.5px 11px;
  font-size:11.5px;font-weight:600;letter-spacing:.5px;text-transform:uppercase}
.chip.ok{background:var(--ok-bg);color:var(--ok)}
.chip.ambar{background:var(--ambar-bg);color:var(--ambar)}
td.acciones{text-align:right;white-space:nowrap}
.btn{border:none;border-radius:24px;padding:9px 18px;font-size:14px;font-weight:600;
  background:var(--verde-osc);color:#fbf9f3;display:inline-flex;align-items:center;gap:7px;cursor:pointer}
.btn.sec{background:var(--blanco);color:var(--verde-osc);border:1.5px solid var(--linea-fuerte)}
.btn.mini.ghost{background:none;color:var(--gris);padding:5px 7px;border-radius:9px}
.btn.mini.ghost:hover{color:var(--verde-osc);background:var(--arena-sutil)}
.btn.mini.ghost.peligro:hover{color:var(--rojo);background:var(--rojo-bg)}
.pie-frag{display:flex;gap:10px;margin-top:16px}

/* ---- movil ---- */
.frag.movil{max-width:424px;border:1px solid var(--linea);border-radius:18px;overflow:hidden;
  background:var(--blanco);box-shadow:var(--sombra)}
.barra-movil{background:linear-gradient(170deg,#2E5373 0%,#221E1F 100%);color:#fff;
  display:flex;align-items:center;gap:18px;padding:11px 14px}
.barra-movil .iso{flex-shrink:0;opacity:.95}
.barra-movil .hamb{margin-left:auto;opacity:.8}
.tira-44{display:flex;flex-wrap:wrap;gap:6px;padding:16px 12px;color:var(--verde-osc)}
.celda-44{width:60px;display:flex;flex-direction:column;align-items:center;gap:6px;
  padding:10px 2px;border-radius:12px;background:var(--arena-sutil);border:1px solid var(--linea)}
.celda-44 span{font-size:9.5px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;
  color:var(--gris);text-align:center}
.en-chip{vertical-align:-2px}
.pie{margin-top:52px;padding-top:18px;border-top:1px solid var(--linea);color:var(--gris);font-size:13px;line-height:1.6}
@media(max-width:860px){
  .tiras,.contexto{grid-template-columns:1fr}
  body{padding:22px 14px 60px}
}
"""

PAGINA = """<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nexo Pilates · Familias de iconos</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zalando+Sans+Expanded:wght@500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>%(css)s</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute;visibility:hidden" aria-hidden="true"><defs>
%(simbolos)s
</defs></svg>

<div class="hoja">
  <h1>Iconos de Nexo Pilates</h1>
  <p class="sub">Cuatro familias sobre el <strong>mismo inventario real</strong> de la app, para escoger de un vistazo.
  Hoy la interfaz usa emojis: el barrido de <code>src/</code> (commit <code>82e1fa8</code>,
  19-nov-2026) encontró <strong>81 símbolos distintos en 279 apariciones</strong>, repartidos en 33 archivos. Aquí se comparan los 24 que cargan el trabajo (navegación, acciones de fila,
  estados y portales).</p>
  <p class="sub">Todo el dibujo es <strong>SVG inline</strong> en este archivo — sin imágenes externas ni CDN — y usa
  <code>currentColor</code>, así que cada icono toma el color del texto que lo rodea: marino sobre el lienzo,
  blanco sobre la barra lateral, tinta semántica dentro de un chip. La paleta y las tipografías son las
  oficiales del manual de marca; aquí no se propone ninguna nueva.</p>

  <h2>1 · Las cuatro familias, icono por icono</h2>
  <p class="sub">A 24 px, sobre lienzo, con el emoji actual a la izquierda como referencia.</p>
  <div class="tarjetona">%(tabla)s</div>
  <div class="aviso"><strong>Cómo leer esta tabla.</strong> El emoji de la columna «Hoy» lo dibuja el sistema
  operativo: cambia de forma, de color y de peso entre Mac, Windows, Android y iPhone, y no hay manera de
  alinearlo con la marca. Cualquiera de las cuatro familias resuelve eso; lo que se decide aquí es el
  <em>carácter</em>.</div>

  <h2>2 · Cada familia a los tamaños reales de uso</h2>
  <p class="sub">Acciones de fila a 20 px, navegación a 26 px, estados a 22 px — sobre lienzo y sobre el
  marino de la barra lateral, que es donde más cuesta leer. Debajo, el contexto: un fragmento de barra
  lateral, una tarjeta con botones de acción, y la vista móvil con la tira a 44 px.</p>
%(familias)s

  <div class="pie">
  <p>Mockup generado el 19-nov-2026 para la decisión de iconografía. La recomendación, el plan de
  implementación y el costo por archivo están en <code>docs/mockups/iconos.md</code>.</p>
  <p>Exploración de diseño: todavía no se cambió ningún icono en <code>src/</code>.</p>
  </div>
</div>
</body>
</html>
"""

def main():
    destino = os.path.join("docs", "mockups")
    os.makedirs(destino, exist_ok=True)
    pag = PAGINA % {"css": CSS, "simbolos": simbolos(), "tabla": tabla_comparativa(),
                    "familias": "\n".join(bloque_familia(f) for f in FAMILIAS)}
    ruta = os.path.join(destino, "iconos.html")
    with open(ruta, "w", encoding="utf-8") as fh:
        fh.write(pag)
    print("escrito", ruta, len(pag), "bytes")

if __name__ == "__main__":
    main()
