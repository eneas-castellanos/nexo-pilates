-- La nómina se suma, no se elige · Bloque B 11 (correr después del 15)
--
-- Hoy a un instructor se le paga **por clase o fijo**, una cosa o la otra:
-- `profesores.pago_tipo` es un selector de dos opciones y `pago_monto` el
-- número. Eso deja fuera los dos modelos que el estudio quiere y que ninguno
-- cabe en ese selector: **monto por asistente** —llenar la clase vale más que
-- darla— y **porcentaje del ingreso** que generaron sus clases.
--
-- Y sobre todo deja fuera la forma en que se paga de verdad: **sumando**. «Fijo
-- de $3,000 más $80 por asistente» no es una tercera opción del selector, es la
-- suma de dos. Por eso cada modelo es su propia columna y el pago es la suma de
-- las que estén llenas, en vez de un `pago_tipo` con cada vez más valores.
--
-- **TODO NULO = NO SE LE PAGA NADA**, igual que hoy con `pago_tipo` sin definir.

alter table profesores add column if not exists pago_fijo       numeric(10,2);
alter table profesores add column if not exists pago_clase      numeric(10,2);
alter table profesores add column if not exists pago_asistente  numeric(10,2);
alter table profesores add column if not exists pago_pct        numeric(5,2);

comment on column profesores.pago_fijo is
  'Salario fijo del mes, se pague una clase o veinte. Nulo = no lleva fijo.';
comment on column profesores.pago_clase is
  'Por cada clase impartida. Nulo = no lleva pago por clase.';
comment on column profesores.pago_asistente is
  'Por cada persona que asistió a sus clases. Es lo que alinea al instructor con llenar la sala: una clase de dos y una de diez no cuestan lo mismo de dar, pero tampoco valen lo mismo.';
comment on column profesores.pago_pct is
  'Porcentaje del ingreso de sus clases, de 0 a 100. El ingreso de una clase se deriva: el precio de cada paquete entre sus créditos, por los créditos que la clase costó. Para el ilimitado el precio se reparte entre los créditos que esa compra lleva usados, así que su cifra se mueve mientras el paquete está vivo; se calcula al cerrar el mes, que es cuando ya no se mueve.';

do $$ begin
  alter table profesores add constraint profesores_pago_pct_ck
    check (pago_pct is null or (pago_pct >= 0 and pago_pct <= 100));
exception when duplicate_object then null; end $$;

-- Migrar lo que ya estaba. Sin esto, correr este archivo le dejaría la nómina
-- en cero a quien ya la tenía capturada, y nadie se daría cuenta hasta el día
-- de pagar.
update profesores set pago_clase = pago_monto
  where pago_tipo = 'clase'   and pago_monto is not null and pago_clase is null;
update profesores set pago_fijo = pago_monto
  where pago_tipo = 'mensual' and pago_monto is not null and pago_fijo  is null;

-- `pago_tipo` y `pago_monto` **se quedan** por ahora: son la constancia de lo
-- que había antes de migrar, y borrarlos en el mismo archivo que los lee es
-- cómo se pierde el dato si algo salió mal. Se quitan en otro pase, cuando el
-- mes ya se haya cerrado con las columnas nuevas.

-- ------------------------------------------------------------
-- Los bonos
--
-- Un bono es de UN mes y lleva un porqué: «cubrió tres clases de Sofía»,
-- «sacó la certificación». No es una columna del instructor, porque no es una
-- propiedad suya sino un hecho de un mes; y lleva concepto porque un monto sin
-- razón, tres meses después, no se puede ni defender ni repetir.
-- ------------------------------------------------------------
create table if not exists profesor_bonos (
  id          uuid primary key default gen_random_uuid(),
  profesor_id uuid not null references profesores(id) on delete cascade,
  mes         text not null check (mes ~ '^\d{4}-\d{2}$'),
  concepto    text not null,
  monto       numeric(10,2) not null,
  creado_en   timestamptz not null default now()
);
create index if not exists profesor_bonos_mes on profesor_bonos (mes, profesor_id);

alter table profesor_bonos enable row level security;
alter table profesor_bonos force row level security;

-- La nómina es solo del admin, igual que `pago_tipo`: el instructor no ve la
-- de nadie, **ni la suya** por esta vía —para eso está su recibo—, y por eso no
-- hay política de lectura para él. Mismo criterio que mantiene a
-- `profesores_publico` sin las columnas de pago.
drop policy if exists profesor_bonos_admin on profesor_bonos;
create policy profesor_bonos_admin on profesor_bonos
  for all to authenticated using (es_admin()) with check (es_admin());

select 'nómina al día' as estado,
       (select count(*) from information_schema.columns
         where table_schema = 'public' and table_name = 'profesores'
           and column_name in ('pago_fijo','pago_clase','pago_asistente','pago_pct')) as columnas,
       (select count(*) from information_schema.tables
         where table_schema = 'public' and table_name = 'profesor_bonos')             as tabla,
       (select count(*) from profesores where pago_fijo is not null or pago_clase is not null) as migrados;
