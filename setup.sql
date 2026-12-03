-- ROMER COMPRESORAS: configuración de Supabase (ejecutar UNA sola vez en SQL Editor)

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  cat text not null default 'pistones',
  name text not null,
  brand text default 'Romer',
  code text,
  price numeric,
  old_price numeric,
  featured boolean default false,
  hp text, tank text, psi text, volt text, flow text,
  descr text,
  imgs text[] default '{}',
  created_at timestamptz default now()
);

alter table public.products enable row level security;

drop policy if exists "Todos ven los productos" on public.products;
create policy "Todos ven los productos" on public.products for select using (true);

drop policy if exists "Solo con sesion se edita" on public.products;
create policy "Solo con sesion se edita" on public.products for all to authenticated using (true) with check (true);

-- Carpeta de fotos (publica para que se vean en la web)
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict (id) do nothing;

drop policy if exists "Fotos publicas" on storage.objects;
create policy "Fotos publicas" on storage.objects for select using (bucket_id = 'products');
drop policy if exists "Subir fotos con sesion" on storage.objects;
create policy "Subir fotos con sesion" on storage.objects for insert to authenticated with check (bucket_id = 'products');
drop policy if exists "Editar fotos con sesion" on storage.objects;
create policy "Editar fotos con sesion" on storage.objects for update to authenticated using (bucket_id = 'products');
drop policy if exists "Borrar fotos con sesion" on storage.objects;
create policy "Borrar fotos con sesion" on storage.objects for delete to authenticated using (bucket_id = 'products');

-- Productos de ejemplo (puede borrarlos luego desde el panel)
insert into public.products (cat, name, brand, featured, descr, imgs) values
('pistones','Compresora Romer de pistón con tanque horizontal','Romer',true,'Consulte por potencia, capacidad del tanque y disponibilidad.',array['assets/images/products/romer-p1-1.webp']),
('pistones','Compresora Romer de pistón de mayor capacidad','Romer',false,'Consulte por potencia, capacidad del tanque y disponibilidad.',array['assets/images/products/romer-p2-1.webp']);
