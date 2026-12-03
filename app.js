const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const currency = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
const safeText = (text) => String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

let toastTimeout;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2400);
}

// Menu de navegação em telas pequenas.
const menuToggle = $("#menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
  $("#main-nav").classList.toggle("open", !isOpen);
});
$$('#main-nav a').forEach((link) => link.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  $("#main-nav").classList.remove("open");
}));

// Filtros da vitrine.
$$('.category-tab').forEach((button) => button.addEventListener("click", () => {
  $$('.category-tab').forEach((tab) => tab.classList.toggle("active", tab === button));
  const filter = button.dataset.filter;
  $$('.product-card').forEach((card) => {
    const visible = filter === "todos" || card.dataset.category === filter;
    card.classList.toggle("hidden", !visible);
  });
}));

// Sacola local de demonstração, sem envio de pedido ou armazenamento externo.
const cart = new Map();
const drawer = $("#cart-drawer");
const backdrop = $("#cart-backdrop");
function openCart() {
  drawer.classList.add("open");
  backdrop.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-is-open");
  $("#close-cart").focus();
}
function closeCart() {
  drawer.classList.remove("open");
  backdrop.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-is-open");
  $("#open-cart").focus();
}
$("#open-cart").addEventListener("click", openCart);
$("#close-cart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
$("#back-to-cookies").addEventListener("click", () => {
  closeCart();
  $("#cookies").scrollIntoView({ behavior: "smooth" });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && drawer.classList.contains("open")) closeCart();
});

function addItem(item, quantity = 1) {
  const current = cart.get(item.id);
  if (current) current.quantity += quantity;
  else cart.set(item.id, { ...item, quantity });
  renderCart();
  showToast(`${item.name} ${quantity > 1 ? "entrou na" : "foi para a"} sacola.`);
}
function renderCart() {
  const list = $("#cart-items");
  const items = [...cart.values()];
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  $("#cart-count").textContent = String(totalCount);
  $("#drawer-count").textContent = `(${totalCount})`;
  $("#cart-total").textContent = currency(total);
  if (!items.length) {
    list.innerHTML = '<div class="cart-empty"><span>🍪</span><strong>Tá vazia por enquanto.</strong><p>Tem cookie ali embaixo esperando por você.</p><button id="back-to-cookies">VER A FORNADA ↓</button></div>';
    $("#back-to-cookies").addEventListener("click", () => {
      closeCart();
      $("#cookies").scrollIntoView({ behavior: "smooth" });
    });
    return;
  }
  list.innerHTML = items.map((item) => `
    <div class="cart-row" data-cart-id="${safeText(item.id)}">
      <span class="cart-thumb" style="background-position:${item.position}" aria-hidden="true"></span>
      <div class="cart-row-info"><strong>${safeText(item.name)}</strong><small>${currency(item.price)} cada</small>
        <div class="quantity-control"><button data-quantity="minus" aria-label="Diminuir quantidade de ${safeText(item.name)}">−</button><span>${item.quantity}</span><button data-quantity="plus" aria-label="Aumentar quantidade de ${safeText(item.name)}">+</button></div>
      </div>
      <span class="cart-row-total">${currency(item.price * item.quantity)}</span>
    </div>`).join("");
}

const positions = ["left top", "right top", "left bottom", "right bottom"];
$("#product-grid").addEventListener("click", (event) => {
  const button = event.target.closest(".quick-add");
  if (!button) return;
  const card = button.closest(".product-card");
  addItem({
    id: card.dataset.id,
    name: card.dataset.name,
    price: Number(card.dataset.price),
    position: positions[Number(card.dataset.image)],
  });
});
$("#cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const row = button.closest("[data-cart-id]");
  const item = cart.get(row.dataset.cartId);
  if (!item) return;
  if (button.dataset.quantity === "plus") item.quantity += 1;
  else if (item.quantity > 1) item.quantity -= 1;
  else cart.delete(row.dataset.cartId);
  renderCart();
});

$("#gift-button").addEventListener("click", () => {
  addItem({ id: "caixa-da-casa", name: "Caixa da Casa · 6 cookies", price: 84, position: "left top" });
  openCart();
});
$("#checkout-button").addEventListener("click", () => {
  if (!cart.size) {
    showToast("Coloca um cookie na sacola primeiro.");
    return;
  }
  showToast("Protótipo demonstrativo: o pedido não foi enviado.");
});

// Inscrição ilustrativa para a lista de novidades.
$("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#email-input");
  if (!input.checkValidity()) {
    input.reportValidity();
    return;
  }
  showToast("Pronto. A próxima carta da fornada vai ser boa.");
  input.value = "";
});
