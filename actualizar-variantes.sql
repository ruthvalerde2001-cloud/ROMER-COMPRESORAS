-- ACTUALIZACIÓN: medidas, materiales y códigos por producto.
-- Ejecutar en Supabase > SQL Editor. No borra productos ni fotos. Se puede ejecutar más de una vez.

create table if not exists public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  measure text not null default '',
  material text not null default '',
  code text not null default '',
  price numeric check (price >= 0),
  img text not null default '',
  pos int not null default 0,
  active boolean not null default true
);
create unique index if not exists variants_code_unico on public.variants (upper(code)) where active and code <> '';

alter table public.variants enable row level security;
drop policy if exists "Todos ven variantes activas" on public.variants;
create policy "Todos ven variantes activas" on public.variants for select to anon using (active);
drop policy if exists "Con sesion se editan variantes" on public.variants;
create policy "Con sesion se editan variantes" on public.variants for all to authenticated using (true) with check (true);
grant select on public.variants to anon;
grant select, insert, update, delete on public.variants to authenticated;

-- Cada producto ya registrado recibe una opción inicial
insert into public.variants (product_id)
select p.id from public.products p
where not exists (select 1 from public.variants v where v.product_id = p.id);
