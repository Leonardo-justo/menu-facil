"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppShell, ButtonLink, EmptyState, MetricCard, Panel, PrimaryButton } from "@/components/ui/AppShell";
import { money, qrCodeUrl, whatsappLink } from "@/lib/format";
import { useMenuStore } from "@/lib/menu-store";
import type { OrderStatus } from "@/types/menu";

type Section = "dashboard" | "products" | "categories" | "orders" | "settings";

export function RestaurantPanel() {
  const store = useMenuStore();
  const [section, setSection] = useState<Section>("dashboard");
  const nav = [
    { label: "Dashboard", active: section === "dashboard", onClick: () => setSection("dashboard") },
    { label: "Produtos", active: section === "products", onClick: () => setSection("products") },
    { label: "Categorias", active: section === "categories", onClick: () => setSection("categories") },
    { label: "Pedidos", active: section === "orders", onClick: () => setSection("orders") },
    { label: "Link e QR", active: section === "settings", onClick: () => setSection("settings") },
  ];

  return (
    <AppShell
      eyebrow="Menu Facil"
      title={store.restaurant.name}
      nav={nav}
      action={<Link className="rounded-card border border-line px-4 py-3 text-center font-black" href="/">Sair</Link>}
    >
      <header className="mb-6 flex items-start justify-between gap-4 max-md:flex-col">
        <div>
          <p className="font-bold text-muted">Painel do restaurante</p>
          <h2 className="text-5xl font-black tracking-tight max-md:text-3xl">{sectionTitle(section)}</h2>
        </div>
        <ButtonLink href={`/cardapio/${store.restaurant.slug}`}>Abrir cardapio</ButtonLink>
      </header>

      {section === "dashboard" && <Dashboard store={store} />}
      {section === "products" && <Products store={store} />}
      {section === "categories" && <Categories store={store} />}
      {section === "orders" && <Orders store={store} />}
      {section === "settings" && <Settings store={store} />}
    </AppShell>
  );
}

function sectionTitle(section: Section) {
  return {
    dashboard: "Dashboard",
    products: "Produtos",
    categories: "Categorias",
    orders: "Pedidos",
    settings: "Link e QR",
  }[section];
}

function Dashboard({ store }: { store: ReturnType<typeof useMenuStore> }) {
  const featured = store.activeProducts.filter((product) => product.featured);
  return (
    <>
      <div className="grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-md:grid-cols-1">
        <MetricCard label="Produtos ativos" value={store.metrics.activeProducts} />
        <MetricCard label="Categorias" value={store.metrics.activeCategories} />
        <MetricCard label="Pedidos recebidos" value={store.metrics.totalOrders} tone="amber" />
        <MetricCard label="Ticket medio" value={money(store.metrics.averageTicket)} tone="green" />
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] gap-4 max-lg:grid-cols-1">
        <Panel>
          <h3 className="mb-4 text-lg font-black">Produtos em destaque</h3>
          <div className="grid gap-3">
            {featured.length ? (
              featured.map((product) => (
                <div key={product.id} className="rounded-card border border-line p-3">
                  <strong>{product.name}</strong>
                  <p className="text-sm text-muted">{money(product.price)}</p>
                </div>
              ))
            ) : (
              <EmptyState>Marque produtos como destaque.</EmptyState>
            )}
          </div>
        </Panel>
        <Panel>
          <h3 className="mb-4 text-lg font-black">Resumo por categoria</h3>
          <div className="grid gap-3">
            {store.categories.map((category) => (
              <div key={category.id} className="rounded-card border border-line p-3">
                <strong>{category.name}</strong>
                <p className="text-sm text-muted">
                  {store.products.filter((product) => product.categoryId === category.id).length} itens cadastrados
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}

function Products({ store }: { store: ReturnType<typeof useMenuStore> }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    store.addProduct({
      name: String(form.get("name")),
      description: String(form.get("description")),
      categoryId: String(form.get("categoryId")),
      price: Number(form.get("price")),
      prep: Number(form.get("prep")),
      image: String(form.get("image")),
    });
    event.currentTarget.reset();
  }

  return (
    <div className="grid grid-cols-[380px_minmax(0,1fr)] gap-4 max-lg:grid-cols-1">
      <Panel>
        <h3 className="mb-4 text-lg font-black">Novo produto</h3>
        <form onSubmit={submit} className="grid gap-3">
          <label>
            Nome
            <input name="name" required />
          </label>
          <label>
            Descricao
            <textarea name="description" rows={3} required />
          </label>
          <label>
            Categoria
            <select name="categoryId">
              {store.activeCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Preco
              <input name="price" type="number" min={0} step="0.01" defaultValue="0.00" />
            </label>
            <label>
              Preparo
              <input name="prep" type="number" min={5} step={5} defaultValue={20} />
            </label>
          </div>
          <label>
            URL da imagem
            <input name="image" placeholder="https://..." />
          </label>
          <PrimaryButton>Salvar produto</PrimaryButton>
        </form>
      </Panel>
      <Panel>
        <h3 className="mb-4 text-lg font-black">Produtos</h3>
        <div className="grid gap-3">
          {store.products.map((product) => (
            <div key={product.id} className="flex items-center justify-between gap-3 rounded-card border border-line p-3">
              <div>
                <strong>{product.name}</strong>
                <p className="text-sm text-muted">
                  {money(product.price)} - {product.active ? "ativo" : "pausado"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="rounded-card bg-brand px-3 py-2 text-sm font-black text-white" onClick={() => store.toggleProduct(product.id)}>
                  {product.active ? "Pausar" : "Ativar"}
                </button>
                <button className="rounded-card border border-line px-3 py-2 text-sm font-black" onClick={() => store.toggleFeatured(product.id)}>
                  {product.featured ? "Remover destaque" : "Destacar"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Categories({ store }: { store: ReturnType<typeof useMenuStore> }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    store.addCategory({ name: String(form.get("name")), description: String(form.get("description")) });
    event.currentTarget.reset();
  }

  return (
    <div className="grid grid-cols-[360px_minmax(0,1fr)] gap-4 max-lg:grid-cols-1">
      <Panel>
        <h3 className="mb-4 text-lg font-black">Nova categoria</h3>
        <form onSubmit={submit} className="grid gap-3">
          <label>
            Nome
            <input name="name" required />
          </label>
          <label>
            Descricao curta
            <input name="description" required />
          </label>
          <PrimaryButton>Salvar categoria</PrimaryButton>
        </form>
      </Panel>
      <Panel>
        <h3 className="mb-4 text-lg font-black">Categorias</h3>
        <div className="grid gap-3">
          {store.categories.map((category) => (
            <div key={category.id} className="flex items-center justify-between gap-3 rounded-card border border-line p-3">
              <div>
                <strong>{category.name}</strong>
                <p className="text-sm text-muted">{category.description}</p>
              </div>
              <button className="rounded-card bg-brand px-3 py-2 text-sm font-black text-white" onClick={() => store.toggleCategory(category.id)}>
                {category.active ? "Pausar" : "Ativar"}
              </button>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Orders({ store }: { store: ReturnType<typeof useMenuStore> }) {
  return (
    <Panel>
      <h3 className="mb-4 text-lg font-black">Pedidos recebidos</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="border-b border-line p-3">Cliente</th>
              <th className="border-b border-line p-3">Tipo</th>
              <th className="border-b border-line p-3">Pagamento</th>
              <th className="border-b border-line p-3">Total</th>
              <th className="border-b border-line p-3">Status</th>
              <th className="border-b border-line p-3">Contato</th>
            </tr>
          </thead>
          <tbody>
            {store.orders.map((order) => (
              <tr key={order.id}>
                <td className="border-b border-line p-3">
                  <strong>{order.customer}</strong>
                  <p className="text-sm text-muted">{order.address || "Sem endereco"}</p>
                </td>
                <td className="border-b border-line p-3">{order.type}</td>
                <td className="border-b border-line p-3">{order.paymentMethod}</td>
                <td className="border-b border-line p-3">{money(order.total)}</td>
                <td className="border-b border-line p-3">
                  <select value={order.status} onChange={(event) => store.updateOrderStatus(order.id, event.target.value as OrderStatus)}>
                    <option value="received">Recebido</option>
                    <option value="preparing">Preparando</option>
                    <option value="ready">Pronto</option>
                    <option value="delivered">Entregue</option>
                    <option value="canceled">Cancelado</option>
                  </select>
                </td>
                <td className="border-b border-line p-3">
                  <a className="font-black text-brand" href={whatsappLink(order.phone, "Ola, recebemos seu pedido.")} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!store.orders.length && <div className="mt-4"><EmptyState>Nenhum pedido recebido ainda.</EmptyState></div>}
    </Panel>
  );
}

function Settings({ store }: { store: ReturnType<typeof useMenuStore> }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    store.updateRestaurant({
      name: String(form.get("name")),
      slug: String(form.get("slug")),
      phone: String(form.get("phone")),
      address: String(form.get("address")),
      open: String(form.get("open")),
      close: String(form.get("close")),
    });
  }

  const publicLink = typeof window === "undefined" ? `/cardapio/${store.restaurant.slug}` : `${window.location.origin}/cardapio/${store.restaurant.slug}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-4 max-lg:grid-cols-1">
      <Panel>
        <h3 className="mb-4 text-lg font-black">Dados do restaurante</h3>
        <form onSubmit={submit} className="grid gap-3">
          <label>
            Nome
            <input name="name" defaultValue={store.restaurant.name} />
          </label>
          <label>
            Slug
            <input name="slug" defaultValue={store.restaurant.slug} />
          </label>
          <label>
            WhatsApp
            <input name="phone" defaultValue={store.restaurant.phone} />
          </label>
          <label>
            Endereco
            <input name="address" defaultValue={store.restaurant.address} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Abre
              <input name="open" type="time" defaultValue={store.restaurant.open} />
            </label>
            <label>
              Fecha
              <input name="close" type="time" defaultValue={store.restaurant.close} />
            </label>
          </div>
          <PrimaryButton>Salvar dados</PrimaryButton>
        </form>
      </Panel>
      <Panel>
        <h3 className="mb-4 text-lg font-black">Link e QR Code</h3>
        <p className="rounded-card border border-line bg-canvas p-3 text-sm font-bold text-muted">{publicLink}</p>
        <img className="mt-4 h-48 w-48 rounded-card border border-line" src={qrCodeUrl(publicLink)} alt="QR Code do cardapio" />
      </Panel>
    </div>
  );
}
