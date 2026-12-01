// =============================================================
// pos.js – New Order (POS) screen එක
// Burgers, fries, drinks තෝරලා cart එකට දාලා total එක හදන කොටස
// =============================================================

let cart = [];                 // cart එකේ items: { productId, name, price, emoji, qty }
let activeCategory = "All";    // තෝරලා තියෙන category tab එක
let editingOrderId = null;     // පරණ order එකක් edit කරනවා නම් ඒකේ ID එක

const menuGrid       = document.getElementById("menuGrid");
const menuSearch     = document.getElementById("menuSearch");
const cartItemsBox   = document.getElementById("cartItems");
const customerSelect = document.getElementById("customerSelect");
const discountInput  = document.getElementById("discountInput");
const editBanner     = document.getElementById("editBanner");

// ---------- Menu එක පෙන්නනවා (category + search filter එක්ක) ----------
function renderMenu() {
  const search = menuSearch.value.trim().toLowerCase();
  const products = DB.get("products").filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    p.name.toLowerCase().includes(search)
  );

  if (products.length === 0) {
    menuGrid.innerHTML = `<p class="empty">No items found.</p>`;
    return;
  }

  menuGrid.innerHTML = products.map(p => `
    <button class="menu-item" data-id="${p.id}">
      <span class="menu-emoji">${p.emoji}</span>
      <span class="menu-name">${escapeHtml(p.name)}</span>
      <span class="menu-price">${money(p.price)}</span>
    </button>
  `).join("");
}

// Category tab click කළාම
document.getElementById("categoryTabs").addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (!tab) return;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  tab.classList.add("active");
  activeCategory = tab.dataset.cat;
  renderMenu();
});

menuSearch.addEventListener("input", renderMenu);

// Menu item එකක් click කළාම cart එකට add කරනවා
menuGrid.addEventListener("click", (e) => {
  const item = e.target.closest(".menu-item");
  if (item) addToCart(item.dataset.id);
});

// ---------- Cart functions ----------
function addToCart(productId) {
  const product = DB.get("products").find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.productId === productId);
  if (existing) {
    existing.qty++;                       // දැනටමත් තියෙනවා නම් qty එක වැඩි කරනවා
  } else {
    cart.push({ productId: product.id, name: product.name, price: product.price, emoji: product.emoji, qty: 1 });
  }
  renderCart();
}

function changeQty(productId, change) {
  const item = cart.find(i => i.productId === productId);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.productId !== productId);   // 0 වුණොත් අයින් කරනවා
  }
  renderCart();
}

// Cart එකේ + / − / 🗑 buttons
cartItemsBox.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.action === "plus")   changeQty(id, 1);
  if (btn.dataset.action === "minus")  changeQty(id, -1);
  if (btn.dataset.action === "remove") changeQty(id, -Infinity);
});

// ---------- Total එක ගණනය කිරීම ----------
function calculateTotals() {
  // reduce → හැම item එකකම price × qty එකතු කරනවා
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  let discountPercent = Number(discountInput.value) || 0;
  discountPercent = Math.min(Math.max(discountPercent, 0), 100);   // 0–100 අතර තියාගන්නවා

  const discount = subtotal * discountPercent / 100;
  const total = subtotal - discount;
  return { subtotal, discountPercent, discount, total };
}

function renderCart() {
  if (cart.length === 0) {
    cartItemsBox.innerHTML = `<p class="empty">🛒 No items yet.<br>Tap a menu item to add it.</p>`;
  } else {
    cartItemsBox.innerHTML = cart.map(item => `
      <div class="cart-item">
        <span class="cart-emoji">${item.emoji}</span>
        <div class="cart-info">
          <p>${escapeHtml(item.name)}</p>
          <small>${money(item.price)}</small>
        </div>
        <div class="qty">
          <button data-action="minus" data-id="${item.productId}">−</button>
          <span>${item.qty}</span>
          <button data-action="plus" data-id="${item.productId}">+</button>
        </div>
        <button class="icon-btn danger" data-action="remove" data-id="${item.productId}" title="Remove">🗑</button>
      </div>
    `).join("");
  }

  const t = calculateTotals();
  document.getElementById("subtotal").textContent = money(t.subtotal);
  document.getElementById("discountAmount").textContent = "- " + money(t.discount);
  document.getElementById("total").textContent = money(t.total);

  // Mobile floating button එක
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById("fabCount").textContent = count;
  document.getElementById("fabTotal").textContent = money(t.total);
}

discountInput.addEventListener("input", renderCart);

// ---------- Customer dropdown එක ----------
function renderCustomerSelect() {
  const selected = customerSelect.value;
  customerSelect.innerHTML = DB.get("customers").map(c =>
    `<option value="${c.id}">${escapeHtml(c.name)}${c.phone !== "-" ? " (" + escapeHtml(c.phone) + ")" : ""}</option>`
  ).join("");
  if (selected) customerSelect.value = selected;
}

// ---------- Cart එක හිස් කිරීම ----------
function clearCart() {
  cart = [];
  discountInput.value = 0;
  editingOrderId = null;
  editBanner.classList.add("hidden");
  document.getElementById("placeOrderBtn").textContent = "Place Order";
  renderCart();
}

document.getElementById("clearCartBtn").addEventListener("click", clearCart);

// ---------- Order එක Place කිරීම (CREATE) / Update කිරීම (UPDATE) ----------
document.getElementById("placeOrderBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    toast("Please add at least one item!", "error");
    return;
  }

  const customers = DB.get("customers");
  const customer = customers.find(c => c.id === customerSelect.value) || customers[0];
  const totals = calculateTotals();
  const orders = DB.get("orders");

  let order;
  if (editingOrderId) {
    // UPDATE – පරණ order එකේ date/status තියාගෙන items/total වෙනස් කරනවා
    order = orders.find(o => o.id === editingOrderId);
    Object.assign(order, {
      customerId: customer.id,
      customerName: customer.name,
      items: cart.map(i => ({ ...i })),
      ...totals
    });
    toast(`Order ${order.id} updated!`);
  } else {
    // CREATE – අලුත් order එකක්
    order = {
      id: nextId("O", orders),
      date: new Date().toISOString(),
      customerId: customer.id,
      customerName: customer.name,
      items: cart.map(i => ({ ...i })),
      ...totals,
      status: "Pending"
    };
    orders.push(order);
    toast(`Order ${order.id} placed!`);
  }

  DB.set("orders", orders);
  openModal("Order Summary", buildReceipt(order));   // Receipt එක පෙන්නනවා
  clearCart();
});

// ---------- Orders page එකෙන් "Edit" ඔබපු order එක cart එකට load කිරීම ----------
function loadOrderIntoCart(orderId) {
  const order = DB.get("orders").find(o => o.id === orderId);
  if (!order) return;

  cart = order.items.map(i => ({ ...i }));
  editingOrderId = order.id;
  discountInput.value = order.discountPercent;
  renderCustomerSelect();
  customerSelect.value = order.customerId;

  editBanner.innerHTML = `✏️ Editing order <b>${order.id}</b> <button class="link" id="cancelEdit">Cancel</button>`;
  editBanner.classList.remove("hidden");
  document.getElementById("cancelEdit").onclick = clearCart;
  document.getElementById("placeOrderBtn").textContent = "Update Order";

  showPage("pos");
}

// Mobile: floating button එක ඔබුවාම cart එකට scroll වෙනවා
document.getElementById("cartFab").addEventListener("click", () => {
  document.getElementById("cart").scrollIntoView({ behavior: "smooth" });
});

// POS page එක open කරන හැම වෙලාවකම
function renderPOS() {
  renderMenu();
  renderCustomerSelect();
  renderCart();
}
