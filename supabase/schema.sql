create table if not exists restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  phone text not null,
  address text not null,
  open_time time not null,
  close_time time not null,
  plan_price numeric(10, 2) not null default 59,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  name text not null,
  description text not null,
  active boolean not null default true
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  category_id uuid not null references categories(id),
  name text not null,
  description text not null,
  price numeric(10, 2) not null,
  prep integer not null,
  image text,
  active boolean not null default true,
  featured boolean not null default false
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  customer text not null,
  phone text not null,
  order_type text not null,
  address text,
  payment_method text not null,
  note text,
  items jsonb not null,
  total numeric(10, 2) not null,
  status text not null default 'received',
  created_at timestamptz not null default now()
);
