"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { EmptyState, Panel, PrimaryButton } from "@/components/ui/AppShell";
import { money, whatsappLink } from "@/lib/format";
import { useMenuStore } from "@/lib/menu-store";
import type { Order } from "@/types/menu";

export function PublicMenu({ slug }: { slug: string }) {
  const store = useMenuStore();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const visibleProducts = useMemo(
    () => store.activeProducts.filter((product) => selectedCategory === "all" || product.categoryId === selectedCategory),
    [selectedCategory, store.activeProducts],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!store.cart.length) {
      window.alert("Adicione pelo menos um item ao pedido.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const type = String(form.get("type")) as Order["type"];
    const address = String(form.get("address"));
    if (type === "Entrega" && !address.trim()) {
      window.alert("Informe o endereco de entrega.");
      return;
    }
    const order = store.addOrder({
      customer: String(form.get("customer")),
      phone: String(form.get("phone")),
      type,
      address,
      paymentMethod: String(form.get("paymentMethod")) as Order["paymentMethod"],
      note: String(form.get("note")),
    });
    window.open(whatsappLink(store.restaurant.phone, orderMessage(store.restaurant.name, order)), "_blank", "noopener,noreferrer");
    event.currentTarget.reset();
  }

  if (slug !== store.restaurant.slug) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-6">
        <Panel>
          <h1 className="text-3xl font-black">Cardapio nao encontrado</h1>
          <Link className="mt-4 inline-flex font-black text-brand" href="/">
            Voltar
          </Link>
        </Panel>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas p-6">
      <header className="mb-5 grid grid-cols-[180px_minmax(0,1fr)] gap-5 max-md:grid-cols-1">
        <Link className="rounded-card border border-line bg-white px-4 py-3 text-center font-black" href="/painel">
          Voltar ao painel
        </Link>
        <div>
          <p className="text-xs font-black uppercase text-brand">Cardapio digital</p>
          <h1 className="mt-1 text-6xl font-black leading-none max-md:text-4xl">{store.restaurant.name}</h1>
          <p className="mt-2 text-muted">
            {store.restaurant.address} - {store.restaurant.open} as {store.restaurant.close}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-[210px_minmax(0,1fr)_340px] gap-4 max-xl:grid-cols-1">
        <Panel className="self-start">
          <h2 className="text-xl font-black">Categorias</h2>
          <div className="mt-4 grid gap-2">
            <button className={filterClass(selectedCategory === "all")} onClick={() => setSelectedCategory("all")}>
              Todos
            </button>
            {store.activeCategories.map((category) => (
              <button key={category.id} className={filterClass(selectedCategory === category.id)} onClick={() => setSelectedCategory(category.id)}>
                {category.name}
              </button>
            ))}
          </div>
        </Panel>

        <section className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
          {visibleProducts.length ? (
            visibleProducts.map((product) => (
              <article key={product.id} className="grid gap-4 rounded-card border border-line bg-white p-4">
                <div className="grid min-h-36 place-items-center rounded-card bg-gradient-to-br from-brand to-green text-3xl font-black text-white">
                  {product.image ? <img className="h-40 w-full rounded-card object-cover" src={product.image} alt={product.name} /> : product.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">{product.name}</h2>
                    <p className="text-sm text-muted">{product.description}</p>
                  </div>
                  <strong className="whitespace-nowrap text-brand">{money(product.price)}</strong>
                </div>
                <p className="text-sm font-bold text-muted">Preparo medio: {product.prep} min</p>
                <button className="min-h-11 rounded-card bg-brand px-4 font-black text-white" onClick={() => store.addToCart(product)}>
                  Adicionar
                </button>
              </article>
            ))
          ) : (
            <EmptyState>Nenhum produto disponivel nesta categoria.</EmptyState>
          )}
        </section>

        <Panel className="self-start">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black">Pedido</h2>
            <button className="rounded-card border border-line px-3 py-2 text-sm font-black" onClick={store.clearCart}>
              Limpar
            </button>
          </div>
          <div className="grid gap-3">
            {store.cart.length ? (
              store.cart.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <strong>
                      {item.quantity}x {item.name}
                    </strong>
                    <p className="text-sm text-muted">{money(item.price * item.quantity)}</p>
                  </div>
                  <button className="rounded-card border border-line px-3 py-1 font-black" onClick={() => store.removeFromCart(item.id)}>
                    -
                  </button>
                </div>
              ))
            ) : (
              <EmptyState>Seu pedido esta vazio.</EmptyState>
            )}
          </div>
          <div className="my-4 flex items-center justify-between border-t border-line pt-4">
            <span className="font-black">Total</span>
            <strong className="text-2xl">{money(store.cartTotal)}</strong>
          </div>
          <form onSubmit={submit} className="grid gap-3">
            <label>
              Nome
              <input name="customer" required />
            </label>
            <label>
              WhatsApp
              <input name="phone" required placeholder="5511999999999" />
            </label>
            <label>
              Tipo
              <select name="type">
                <option>Retirada</option>
                <option>Entrega</option>
                <option>Mesa</option>
              </select>
            </label>
            <label>
              Endereco de entrega
              <input name="address" placeholder="Rua, numero, bairro, complemento" />
            </label>
            <label>
              Forma de pagamento
              <select name="paymentMethod">
                <option>Pix</option>
                <option>Cartao de credito</option>
                <option>Cartao de debito</option>
                <option>Dinheiro</option>
              </select>
            </label>
            <label>
              Observacao
              <textarea name="note" rows={3} />
            </label>
            <PrimaryButton>Enviar pelo WhatsApp</PrimaryButton>
          </form>
        </Panel>
      </section>
    </main>
  );
}

function filterClass(active: boolean) {
  return active
    ? "rounded-card border border-brand/30 bg-brand/10 px-4 py-3 text-left font-black text-brand"
    : "rounded-card border border-line bg-white px-4 py-3 text-left font-black";
}

function orderMessage(restaurant: string, order: Order) {
  return [
    `Novo pedido - ${restaurant}`,
    "",
    `Cliente: ${order.customer}`,
    `WhatsApp: ${order.phone}`,
    `Tipo: ${order.type}`,
    `Pagamento: ${order.paymentMethod}`,
    `Endereco: ${order.address || "Nao informado"}`,
    "",
    "Itens:",
    ...order.items.map((item) => `- ${item.quantity}x ${item.name} (${money(item.price * item.quantity)})`),
    "",
    `Total: ${money(order.total)}`,
    order.note ? `Observacao: ${order.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
