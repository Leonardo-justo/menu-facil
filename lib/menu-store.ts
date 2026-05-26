"use client";

import { useEffect, useMemo, useState } from "react";
import type { CartItem, Category, MenuData, Order, OrderStatus, Product, Restaurant } from "@/types/menu";
import { onlyDigits, slugify } from "@/lib/format";

const STORAGE_KEY = "menu-facil-next-data";
const restaurantId = "burger-house";

const seedData: MenuData = {
  restaurant: {
    id: restaurantId,
    name: "Burger House",
    slug: "burger-house",
    phone: "5511999999999",
    address: "Av. Central, 400 - Centro",
    open: "18:00",
    close: "23:30",
    planPrice: 59,
    active: true,
  },
  categories: [
    { id: "cat-burgers", restaurantId, name: "Burgers", description: "Sanduiches artesanais", active: true },
    { id: "cat-combos", restaurantId, name: "Combos", description: "Pedido completo", active: true },
    { id: "cat-bebidas", restaurantId, name: "Bebidas", description: "Geladas para acompanhar", active: true },
  ],
  products: [
    {
      id: "prd-smash",
      restaurantId,
      categoryId: "cat-burgers",
      name: "Classic Smash",
      description: "Pao brioche, burger 120g, queijo, picles e molho da casa.",
      price: 28.9,
      prep: 18,
      image: "",
      active: true,
      featured: true,
    },
    {
      id: "prd-combo",
      restaurantId,
      categoryId: "cat-combos",
      name: "Combo Duplo",
      description: "Dois burgers, batata media e duas bebidas.",
      price: 74.9,
      prep: 25,
      image: "",
      active: true,
      featured: true,
    },
    {
      id: "prd-limonada",
      restaurantId,
      categoryId: "cat-bebidas",
      name: "Limonada da Casa",
      description: "Limao, hortela e gelo.",
      price: 12,
      prep: 5,
      image: "",
      active: true,
      featured: false,
    },
  ],
  orders: [],
};

function createId(prefix: string) {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadData(): MenuData {
  if (typeof window === "undefined") return seedData;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return seedData;
  }
  return JSON.parse(stored) as MenuData;
}

function saveData(data: MenuData) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useMenuStore() {
  const [data, setData] = useState<MenuData>(seedData);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(loadData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveData(data);
  }, [data, ready]);

  const activeCategories = useMemo(() => data.categories.filter((category) => category.active), [data.categories]);
  const activeProducts = useMemo(() => data.products.filter((product) => product.active), [data.products]);
  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  const metrics = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7);
    const monthOrders = data.orders.filter((order) => order.createdAt.startsWith(month));
    const revenue = data.orders.reduce((sum, order) => sum + order.total, 0);
    const averageTicket = data.orders.length ? revenue / data.orders.length : 0;

    return {
      activeProducts: activeProducts.length,
      activeCategories: activeCategories.length,
      monthOrders: monthOrders.length,
      totalOrders: data.orders.length,
      averageTicket,
      mrr: data.restaurant.active ? data.restaurant.planPrice : 0,
      activeClients: data.restaurant.active ? 1 : 0,
    };
  }, [activeCategories.length, activeProducts.length, data]);

  function updateRestaurant(input: Partial<Restaurant>) {
    setData((current) => ({
      ...current,
      restaurant: {
        ...current.restaurant,
        ...input,
        slug: input.slug ? slugify(input.slug) : current.restaurant.slug,
        phone: input.phone ? onlyDigits(input.phone) : current.restaurant.phone,
      },
    }));
  }

  function addCategory(input: Omit<Category, "id" | "restaurantId" | "active">) {
    setData((current) => ({
      ...current,
      categories: [...current.categories, { ...input, id: createId("cat"), restaurantId: current.restaurant.id, active: true }],
    }));
  }

  function addProduct(input: Omit<Product, "id" | "restaurantId" | "active" | "featured">) {
    setData((current) => ({
      ...current,
      products: [
        ...current.products,
        { ...input, id: createId("prd"), restaurantId: current.restaurant.id, active: true, featured: false },
      ],
    }));
  }

  function toggleCategory(id: string) {
    setData((current) => ({
      ...current,
      categories: current.categories.map((category) => (category.id === id ? { ...category, active: !category.active } : category)),
    }));
  }

  function toggleProduct(id: string) {
    setData((current) => ({
      ...current,
      products: current.products.map((product) => (product.id === id ? { ...product, active: !product.active } : product)),
    }));
  }

  function toggleFeatured(id: string) {
    setData((current) => ({
      ...current,
      products: current.products.map((product) => (product.id === id ? { ...product, featured: !product.featured } : product)),
    }));
  }

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (existing) {
        return current.map((item) => (item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...current, { id: createId("cart"), productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  }

  function removeFromCart(id: string) {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  function clearCart() {
    setCart([]);
  }

  function addOrder(input: Omit<Order, "id" | "restaurantId" | "items" | "total" | "status" | "createdAt">) {
    const order: Order = {
      ...input,
      id: createId("ord"),
      restaurantId: data.restaurant.id,
      phone: onlyDigits(input.phone),
      items: cart,
      total: cartTotal,
      status: "received",
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, orders: [order, ...current.orders] }));
    setCart([]);
    return order;
  }

  function updateOrderStatus(id: string, status: OrderStatus) {
    setData((current) => ({
      ...current,
      orders: current.orders.map((order) => (order.id === id ? { ...order, status } : order)),
    }));
  }

  return {
    ...data,
    activeCategories,
    activeProducts,
    cart,
    cartTotal,
    metrics,
    updateRestaurant,
    addCategory,
    addProduct,
    toggleCategory,
    toggleProduct,
    toggleFeatured,
    addToCart,
    removeFromCart,
    clearCart,
    addOrder,
    updateOrderStatus,
  };
}
