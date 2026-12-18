-- ============================================================
-- NEXO PILATES — FASE 3 · Paso 1b: las áreas del estudio
-- Ejecutar DESPUÉS de 01-schema.sql y ANTES de usar la app.
--
-- GENERADO: no editar a mano. El plano vive en src/datos/estudio.js
-- y este archivo se regenera con `npm run sql:salas`.
-- `npm run prueba:salas` falla si se queda atrás.
--
-- Son las instalaciones, no datos de negocio: Pilates Reformer y Área Funcional.
-- Los ids son fijos y los mismos que usa el sandbox, así que un respaldo
-- exportado del navegador se puede importar contra esta base.
-- Las medidas van en metros.
-- ============================================================

insert into salas (id, nombre, tipo, plano, posiciones) values
  ('00000000-0000-4000-8000-5a1a00000001', 'Pilates Reformer', 'reformer',
   '{"ancho":6.6,"alto":5.75,"lado":"izquierdo","pasillo":{"x":2.7,"w":1.2},"nota":"10 camas fijas, 5 de cada lado del pasillo. El instructor no ocupa cama."}'::jsonb,
   '[{"n":1,"x":0.3,"y":0.3,"w":2.4,"h":0.72,"lado":"izq"},{"n":2,"x":0.3,"y":1.4,"w":2.4,"h":0.72,"lado":"izq"},{"n":3,"x":0.3,"y":2.5,"w":2.4,"h":0.72,"lado":"izq"},{"n":4,"x":0.3,"y":3.6,"w":2.4,"h":0.72,"lado":"izq"},{"n":5,"x":0.3,"y":4.7,"w":2.4,"h":0.72,"lado":"izq"},{"n":6,"x":3.9,"y":0.3,"w":2.4,"h":0.72,"lado":"der"},{"n":7,"x":3.9,"y":1.4,"w":2.4,"h":0.72,"lado":"der"},{"n":8,"x":3.9,"y":2.5,"w":2.4,"h":0.72,"lado":"der"},{"n":9,"x":3.9,"y":3.6,"w":2.4,"h":0.72,"lado":"der"},{"n":10,"x":3.9,"y":4.7,"w":2.4,"h":0.72,"lado":"der"}]'::jsonb),
  ('00000000-0000-4000-8000-5a1a00000002', 'Área Funcional', 'funcional',
   '{"ancho":7.1,"alto":4.7,"lado":"derecho","pasillo":null,"nota":"Sin nada fijo al piso: el acomodo se arrastra y cada clase puede usar el suyo.","editable":true}'::jsonb,
   '[{"n":0,"inst":true,"x":3,"y":0.3,"w":1.1,"h":1.1},{"n":1,"x":0.3,"y":1.9,"w":1.1,"h":1.1},{"n":2,"x":1.65,"y":1.9,"w":1.1,"h":1.1},{"n":3,"x":3,"y":1.9,"w":1.1,"h":1.1},{"n":4,"x":4.35,"y":1.9,"w":1.1,"h":1.1},{"n":5,"x":5.7,"y":1.9,"w":1.1,"h":1.1},{"n":6,"x":0.3,"y":3.25,"w":1.1,"h":1.1},{"n":7,"x":1.65,"y":3.25,"w":1.1,"h":1.1},{"n":8,"x":3,"y":3.25,"w":1.1,"h":1.1},{"n":9,"x":4.35,"y":3.25,"w":1.1,"h":1.1},{"n":10,"x":5.7,"y":3.25,"w":1.1,"h":1.1}]'::jsonb)
on conflict (id) do update set
  nombre = excluded.nombre,
  tipo = excluded.tipo,
  plano = excluded.plano,
  posiciones = excluded.posiciones;
