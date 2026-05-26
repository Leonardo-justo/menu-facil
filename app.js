const SESSION_KEY = "menu-facil-session";
const BUSINESS_KEY = "menu-facil-business";
const CATEGORIES_KEY = "menu-facil-categories";
const PRODUCTS_KEY = "menu-facil-products";
const ORDERS_KEY = "menu-facil-orders";

const credentials = [
  { email: "dono@menu.local", password: "admin123", role: "owner" },
  { email: "admin@menu.local", password: "admin123", role: "client" },
];

const seedBusiness = {
  name: "Burger House",
  slug: "burger-house",
  phone: "5511999999999",
  address: "Av. Central, 400 - Centro",
  open: "18:00",
  close: "23:30",
};

const seedCategories = [
  { id: createId(), name: "Burgers", description: "Sanduiches artesanais", active: true },
  { id: createId(), name: "Combos", description: "Pedido completo", active: true },
  { id: createId(), name: "Bebidas", description: "Geladas para acompanhar", active: true },
];

const seedProducts = [
  {
    id: createId(),
    categoryId: seedCategories[0].id,
    name: "Classic Smash",
    description: "Pao brioche, burger 120g, queijo, picles e molho da casa.",
    price: 28.9,
    prep: 18,
    image: "",
    active: true,
    featured: true,
  },
  {
    id: createId(),
    categoryId: seedCategories[1].id,
    name: "Combo Duplo",
    description: "Dois burgers, batata media e duas bebidas.",
    price: 74.9,
    prep: 25,
    image: "",
    active: true,
    featured: true,
  },
  {
    id: createId(),
    categoryId: seedCategories[2].id,
    name: "Limonada da Casa",
    description: "Limao, hortela e gelo.",
    price: 12,
    prep: 5,
    image: "",
    active: true,
    featured: false,
  },
];

const state = {
  business: loadValue(BUSINESS_KEY, seedBusiness),
  categories: loadValue(CATEGORIES_KEY, seedCategories),
  products: loadValue(PRODUCTS_KEY, seedProducts),
  orders: loadValue(ORDERS_KEY, []),
  cart: [],
  role: localStorage.getItem(SESSION_KEY) || "",
  section: "dashboard",
  selectedCategory: "all",
};

const views = {
  login: document.querySelector("#login-view"),
  platform: document.querySelector("#platform-view"),
  admin: document.querySelector("#admin-view"),
  public: document.querySelector("#public-view"),
};

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;
  const account = credentials.find((item) => item.email === email && item.password === password);

  if (!account) {
    document.querySelector("#login-error").textContent = "E-mail ou senha invalidos.";
    return;
  }

  state.role = account.role;
  localStorage.setItem(SESSION_KEY, account.role);
  document.querySelector("#login-error").textContent = "";
  if (account.role === "owner") {
    showPlatform();
  } else {
    showAdmin();
  }
});

document.querySelector("#logout-button").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  state.role = "";
  showLogin();
});
document.querySelector("#platform-logout-button").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  state.role = "";
  showLogin();
});
document.querySelector("#open-client-panel").addEventListener("click", showAdmin);

document.querySelectorAll(".nav-button").forEach((button) => {
  button.addEventListener("click", () => setSection(button.dataset.section));
});

document.querySelector("#open-public-button").addEventListener("click", openPublicMenu);
document.querySelector("#back-to-admin").addEventListener("click", showAdmin);
document.querySelector("#copy-public-link").addEventListener("click", copyPublicLink);
document.querySelector("#clear-cart").addEventListener("click", () => {
  state.cart = [];
  renderCart();
});

document.querySelector("#category-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.categories.push({
    id: createId(),
    name: document.querySelector("#category-name").value.trim(),
    description: document.querySelector("#category-description").value.trim(),
    active: true,
  });
  saveValue(CATEGORIES_KEY, state.categories);
  event.target.reset();
  render();
});

document.querySelector("#product-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.products.push({
    id: createId(),
    name: document.querySelector("#product-name").value.trim(),
    description: document.querySelector("#product-description").value.trim(),
    categoryId: document.querySelector("#product-category").value,
    price: Number(document.querySelector("#product-price").value),
    prep: Number(document.querySelector("#product-prep").value),
    image: document.querySelector("#product-image").value.trim(),
    active: true,
    featured: false,
  });
  saveValue(PRODUCTS_KEY, state.products);
  event.target.reset();
  document.querySelector("#product-price").value = "0.00";
  document.querySelector("#product-prep").value = 20;
  render();
});

document.querySelector("#business-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.business = {
    name: document.querySelector("#business-name").value.trim(),
    slug: slugify(document.querySelector("#business-slug").value),
    phone: onlyDigits(document.querySelector("#business-phone").value),
    address: document.querySelector("#business-address").value.trim(),
    open: document.querySelector("#business-open").value,
    close: document.querySelector("#business-close").value,
  };
  saveValue(BUSINESS_KEY, state.business);
  render();
});

document.querySelector("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (state.cart.length === 0) {
    window.alert("Adicione pelo menos um item ao pedido.");
    return;
  }
  const orderType = document.querySelector("#order-type").value;
  const address = document.querySelector("#customer-address").value.trim();
  if (orderType === "Entrega" && !address) {
    window.alert("Informe o endereco para entrega.");
    return;
  }

  const order = {
    id: createId(),
    customer: document.querySelector("#customer-name").value.trim(),
    phone: onlyDigits(document.querySelector("#customer-phone").value),
    type: orderType,
    address,
    paymentMethod: document.querySelector("#payment-method").value,
    note: document.querySelector("#order-note").value.trim(),
    items: structuredClone(state.cart),
    total: cartTotal(),
    status: "received",
    createdAt: new Date().toISOString(),
  };

  state.orders.unshift(order);
  saveValue(ORDERS_KEY, state.orders);
  const link = whatsappLink(state.business.phone, orderMessage(order));
  window.open(link, "_blank", "noopener,noreferrer");
  state.cart = [];
  event.target.reset();
  render();
  showPublic();
});

document.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  const id = event.target.dataset.id;
  if (!action) return;

  if (action === "select-category") {
    state.selectedCategory = id;
    renderPublicMenu();
  }

  if (action === "add-cart") {
    addToCart(id);
  }

  if (action === "remove-cart") {
    removeFromCart(id);
  }

  if (action === "toggle-product") {
    const product = state.products.find((item) => item.id === id);
    product.active = !product.active;
    saveValue(PRODUCTS_KEY, state.products);
    render();
  }

  if (action === "feature-product") {
    const product = state.products.find((item) => item.id === id);
    product.featured = !product.featured;
    saveValue(PRODUCTS_KEY, state.products);
    render();
  }

  if (action === "toggle-category") {
    const category = state.categories.find((item) => item.id === id);
    category.active = !category.active;
    saveValue(CATEGORIES_KEY, state.categories);
    render();
  }
});

document.addEventListener("change", (event) => {
  if (event.target.dataset.action !== "status") return;
  const order = state.orders.find((item) => item.id === event.target.dataset.id);
  if (!order) return;
  order.status = event.target.value;
  saveValue(ORDERS_KEY, state.orders);
  render();
});

if (location.hash.startsWith("#menu")) {
  showPublic();
} else if (localStorage.getItem(SESSION_KEY) === "owner") {
  showPlatform();
} else if (localStorage.getItem(SESSION_KEY) === "client") {
  showAdmin();
} else {
  showLogin();
}

function showLogin() {
  views.login.classList.remove("is-hidden");
  views.platform.classList.add("is-hidden");
  views.admin.classList.add("is-hidden");
  views.public.classList.add("is-hidden");
}

function showPlatform() {
  history.replaceState(null, "", location.pathname);
  views.login.classList.add("is-hidden");
  views.platform.classList.remove("is-hidden");
  views.admin.classList.add("is-hidden");
  views.public.classList.add("is-hidden");
  renderOwnerDashboard();
}

function showAdmin() {
  history.replaceState(null, "", location.pathname);
  views.login.classList.add("is-hidden");
  views.platform.classList.add("is-hidden");
  views.admin.classList.remove("is-hidden");
  views.public.classList.add("is-hidden");
  render();
}

function showPublic() {
  views.login.classList.add("is-hidden");
  views.platform.classList.add("is-hidden");
  views.admin.classList.add("is-hidden");
  views.public.classList.remove("is-hidden");
  renderPublicMenu();
}

function openPublicMenu() {
  location.hash = `menu/${state.business.slug}`;
  showPublic();
}

function setSection(section) {
  state.section = section;
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.section === section);
  });
  document.querySelectorAll(".view-section").forEach((element) => {
    element.classList.toggle("is-hidden", element.id !== `${section}-section`);
  });
  const title = {
    dashboard: "Dashboard",
    products: "Produtos",
    categories: "Categorias",
    orders: "Pedidos",
    settings: "Link e QR",
  }[section];
  document.querySelector("#section-title").textContent = title;
}

function render() {
  document.querySelector("#business-title").textContent = state.business.name;
  renderSelects();
  renderDashboard();
  renderProducts();
  renderCategories();
  renderOrders();
  renderSettings();
  setSection(state.section);
}

function renderOwnerDashboard() {
  const month = new Date().toISOString().slice(0, 7);
  const monthOrders = state.orders.filter((order) => order.createdAt?.startsWith(month));
  const activeClients = 1;
  const ticket = 59;
  const mrr = activeClients * ticket;
  const publicLink = publicUrl();
  const pitch = `Ola, preparei um cardapio digital para ${state.business.name}. O cliente acessa por QR Code, monta o pedido e envia pelo WhatsApp: ${publicLink}`;

  document.querySelector("#owner-active-clients").textContent = activeClients;
  document.querySelector("#owner-month-orders").textContent = monthOrders.length;
  document.querySelector("#owner-mrr").textContent = money(mrr);
  document.querySelector("#platform-public-link").href = publicLink;
  document.querySelector("#platform-whatsapp-pitch").href = whatsappLink(state.business.phone, pitch);
  document.querySelector("#owner-client-list").innerHTML = miniItem(
    state.business.name,
    `${state.business.address} - ${state.products.length} produtos cadastrados`,
    "ativo",
  );
}

function renderSelects() {
  const options = state.categories
    .filter((category) => category.active)
    .map((category) => `<option value="${category.id}">${escapeHTML(category.name)}</option>`)
    .join("");
  document.querySelector("#product-category").innerHTML = options;
}

function renderDashboard() {
  const activeProducts = state.products.filter((product) => product.active);
  const totalOrders = state.orders.length;
  const revenue = state.orders.reduce((sum, order) => sum + order.total, 0);
  const average = totalOrders === 0 ? 0 : revenue / totalOrders;

  document.querySelector("#metric-products").textContent = activeProducts.length;
  document.querySelector("#metric-categories").textContent = state.categories.filter((category) => category.active).length;
  document.querySelector("#metric-orders").textContent = totalOrders;
  document.querySelector("#metric-ticket").textContent = money(average);

  const featured = activeProducts.filter((product) => product.featured).slice(0, 5);
  document.querySelector("#featured-products").innerHTML = featured.length
    ? featured
        .map((product) =>
          miniItem(product.name, product.description, money(product.price)),
        )
        .join("")
    : emptyState("Marque produtos como destaque.");

  document.querySelector("#category-summary").innerHTML = state.categories.length
    ? state.categories
        .map((category) => {
          const count = activeProducts.filter((product) => product.categoryId === category.id).length;
          return miniItem(category.name, category.description, `${count} itens`);
        })
        .join("")
    : emptyState("Cadastre categorias para organizar o cardapio.");
}

function renderProducts() {
  const rows = state.products.map((product) => {
    const category = findCategory(product.categoryId);
    return `
      <tr>
        <td>
          <strong>${escapeHTML(product.name)}</strong>
          <div class="muted">${escapeHTML(product.description)}</div>
        </td>
        <td>${escapeHTML(category?.name || "Sem categoria")}</td>
        <td>${money(product.price)}</td>
        <td>${product.active ? "Ativo" : "Pausado"}</td>
        <td>
          <div class="inline-actions">
            <button class="small-button" data-action="toggle-product" data-id="${product.id}" type="button">${product.active ? "Pausar" : "Ativar"}</button>
            <button class="small-button" data-action="feature-product" data-id="${product.id}" type="button">${product.featured ? "Remover destaque" : "Destacar"}</button>
          </div>
        </td>
      </tr>
    `;
  });

  document.querySelector("#products-table").innerHTML = rows.length
    ? rows.join("")
    : `<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>`;
}

function renderCategories() {
  document.querySelector("#categories-list").innerHTML = state.categories.length
    ? state.categories
        .map((category) =>
          miniItem(
            category.name,
            category.description,
            category.active ? "ativa" : "pausada",
            `<button class="small-button" data-action="toggle-category" data-id="${category.id}" type="button">${category.active ? "Pausar" : "Ativar"}</button>`,
          ),
        )
        .join("")
    : emptyState("Nenhuma categoria cadastrada.");
}

function renderOrders() {
  const rows = state.orders.map((order) => `
    <tr>
      <td>
        <strong>${escapeHTML(order.customer)}</strong>
        <div class="muted">${new Date(order.createdAt).toLocaleString("pt-BR")}</div>
      </td>
      <td>${escapeHTML(order.type)}<div class="muted">${escapeHTML(order.paymentMethod || "Pagamento nao informado")}</div></td>
      <td>${money(order.total)}</td>
      <td>
        <select data-action="status" data-id="${order.id}">
          ${statusOptions(order.status)}
        </select>
      </td>
      <td><a href="${whatsappLink(order.phone, "Ola, recebemos seu pedido.")}" target="_blank" rel="noreferrer">WhatsApp</a></td>
    </tr>
  `);

  document.querySelector("#orders-table").innerHTML = rows.length
    ? rows.join("")
    : `<tr><td colspan="5">Nenhum pedido recebido ainda.</td></tr>`;
}

function renderSettings() {
  document.querySelector("#business-name").value = state.business.name;
  document.querySelector("#business-slug").value = state.business.slug;
  document.querySelector("#business-phone").value = state.business.phone;
  document.querySelector("#business-address").value = state.business.address;
  document.querySelector("#business-open").value = state.business.open;
  document.querySelector("#business-close").value = state.business.close;
  document.querySelector("#public-link-box").textContent = publicUrl();
  document.querySelector("#qr-code").src = qrCodeUrl(publicUrl());
}

function renderPublicMenu() {
  document.querySelector("#public-business-name").textContent = state.business.name;
  document.querySelector("#public-business-address").textContent =
    `${state.business.address} - ${state.business.open} as ${state.business.close}`;
  renderPublicCategories();
  renderPublicProducts();
  renderCart();
}

function renderPublicCategories() {
  const buttons = [
    `<button class="filter-button ${state.selectedCategory === "all" ? "is-active" : ""}" data-action="select-category" data-id="all" type="button">Todos</button>`,
    ...state.categories
      .filter((category) => category.active)
      .map((category) => `<button class="filter-button ${state.selectedCategory === category.id ? "is-active" : ""}" data-action="select-category" data-id="${category.id}" type="button">${escapeHTML(category.name)}</button>`),
  ];
  document.querySelector("#public-category-buttons").innerHTML = buttons.join("");
}

function renderPublicProducts() {
  const products = state.products
    .filter((product) => product.active)
    .filter((product) => state.selectedCategory === "all" || product.categoryId === state.selectedCategory);

  document.querySelector("#public-products").innerHTML = products.length
    ? products.map(productCard).join("")
    : emptyState("Nenhum produto disponivel nesta categoria.");
}

function productCard(product) {
  const image = product.image
    ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />`
    : `<span>${escapeHTML(product.name.slice(0, 2).toUpperCase())}</span>`;

  return `
    <article class="product-card">
      <div class="product-image">${image}</div>
      <header>
        <div>
          <h2>${escapeHTML(product.name)}</h2>
          <p class="muted">${escapeHTML(product.description)}</p>
        </div>
        <strong class="price">${money(product.price)}</strong>
      </header>
      <p class="muted">Preparo medio: ${product.prep} min</p>
      <button data-action="add-cart" data-id="${product.id}" type="button">Adicionar</button>
    </article>
  `;
}

function addToCart(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;
  const item = state.cart.find((cartItem) => cartItem.productId === productId);
  if (item) {
    item.quantity += 1;
  } else {
    state.cart.push({
      id: createId(),
      productId,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }
  renderCart();
}

function removeFromCart(cartItemId) {
  const item = state.cart.find((cartItem) => cartItem.id === cartItemId);
  if (!item) return;
  item.quantity -= 1;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((cartItem) => cartItem.id !== cartItemId);
  }
  renderCart();
}

function renderCart() {
  document.querySelector("#cart-items").innerHTML = state.cart.length
    ? state.cart
        .map((item) => `
          <article class="cart-item">
            <div>
              <strong>${item.quantity}x ${escapeHTML(item.name)}</strong>
              <div class="muted">${money(item.price * item.quantity)}</div>
            </div>
            <button class="small-button ghost-button" data-action="remove-cart" data-id="${item.id}" type="button">-</button>
          </article>
        `)
        .join("")
    : emptyState("Seu pedido esta vazio.");
  document.querySelector("#cart-total").textContent = money(cartTotal());
}

function cartTotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function orderMessage(order) {
  const lines = [
    `Novo pedido - ${state.business.name}`,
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
  ];

  if (order.note) {
    lines.push("", `Observacao: ${order.note}`);
  }

  return lines.join("\n");
}

function statusOptions(current) {
  return [
    ["received", "Recebido"],
    ["preparing", "Preparando"],
    ["ready", "Pronto"],
    ["delivered", "Entregue"],
    ["canceled", "Cancelado"],
  ]
    .map(([value, label]) => `<option value="${value}" ${value === current ? "selected" : ""}>${label}</option>`)
    .join("");
}

function miniItem(title, detail, badge, action = "") {
  return `
    <article class="mini-item">
      <div>
        <strong>${escapeHTML(title)}</strong>
        <div class="muted">${escapeHTML(detail)}</div>
      </div>
      <div class="inline-actions">
        <span class="status-pill">${escapeHTML(badge)}</span>
        ${action}
      </div>
    </article>
  `;
}

function emptyState(message) {
  return `<div class="empty-state">${escapeHTML(message)}</div>`;
}

function findCategory(id) {
  return state.categories.find((category) => category.id === id);
}

function publicUrl() {
  return `${location.origin}${location.pathname}#menu/${state.business.slug}`;
}

function qrCodeUrl(value) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(value)}`;
}

async function copyPublicLink() {
  const link = publicUrl();
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(link);
  }
  document.querySelector("#copy-public-link").textContent = "Link copiado";
  window.setTimeout(() => {
    document.querySelector("#copy-public-link").textContent = "Copiar link";
  }, 1600);
}

function whatsappLink(phone, message) {
  return `https://wa.me/${onlyDigits(phone)}?text=${encodeURIComponent(message)}`;
}

function money(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function onlyDigits(value) {
  return String(value).replace(/\D/g, "");
}

function slugify(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function loadValue(key, fallback) {
  const stored = localStorage.getItem(key);
  if (!stored) {
    saveValue(key, fallback);
    return structuredClone(fallback);
  }
  return JSON.parse(stored);
}

function saveValue(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}
