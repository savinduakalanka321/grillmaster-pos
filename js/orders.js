// =============================================================
// orders.js – Orders CRUD
//   CREATE → POS page එකේ "Place Order"   (pos.js)
//   READ   → මේ table එක + "View" receipt එක
//   UPDATE → Status එක වෙනස් කිරීම + "Edit" (items වෙනස් කරන්න POS එකට load කරනවා)
//   DELETE → "Delete" button එක
// =============================================================

const ordersTable       = document.getElementById("ordersTable");
const orderSearch       = document.getElementById("orderSearch");
const orderStatusFilter = document.getElementById("orderStatusFilter");

const STATUSES = ["Pending", "Preparing", "Completed", "Cancelled"];

// ---------- READ ----------
function renderOrders() {
  const search = orderSearch.value.trim().toLowerCase();
  const status = orderStatusFilter.value;

  const orders = DB.get("orders")
    .filter(o =>
      (o.id.toLowerCase().includes(search) || o.customerName.toLowerCase().includes(search)) &&
      (status === "All" || o.status === status))
    .reverse();                                  // අලුත්ම orders උඩින්

  ordersTable.innerHTML = `
    <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th class="right">Actions</th></tr></thead>
    <tbody>
      ${orders.length === 0 ? `<tr><td colspan="7" class="empty">No orders yet. Create one from "New Order".</td></tr>` : ""}
      ${orders.map(o => `
        <tr>
          <td data-label="Order"><b>${o.id}</b></td>
          <td data-label="Date">${formatDate(o.date)}</td>
          <td data-label="Customer">${escapeHtml(o.customerName)}</td>
          <td data-label="Items">${o.items.reduce((s, i) => s + i.qty, 0)}</td>
          <td data-label="Total"><b>${money(o.total)}</b></td>
          <td data-label="Status">
            <select class="status-select status ${o.status.toLowerCase()}" data-status="${o.id}">
              ${STATUSES.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td class="right actions">
            <button class="btn btn-sm btn-ghost" data-view="${o.id}">👁 View</button>
            <button class="btn btn-sm btn-ghost" data-edit="${o.id}">✏️ Edit</button>
            <button class="btn btn-sm btn-danger" data-delete="${o.id}">🗑</button>
          </td>
        </tr>`).join("")}
    </tbody>`;
}

orderSearch.addEventListener("input", renderOrders);
orderStatusFilter.addEventListener("change", renderOrders);

// ---------- View / Edit / Delete buttons ----------
ordersTable.addEventListener("click", (e) => {
  const viewId   = e.target.closest("[data-view]")?.dataset.view;
  const editId   = e.target.closest("[data-edit]")?.dataset.edit;
  const deleteId = e.target.closest("[data-delete]")?.dataset.delete;

  if (viewId) {
    const order = DB.get("orders").find(o => o.id === viewId);
    openModal("Order Summary", buildReceipt(order));
  }

  if (editId) {
    loadOrderIntoCart(editId);          // pos.js එකේ තියෙන function එක
  }

  if (deleteId) {
    if (!confirm(`Delete order ${deleteId}? This cannot be undone.`)) return;
    DB.set("orders", DB.get("orders").filter(o => o.id !== deleteId));
    toast("Order deleted", "error");
    renderOrders();
  }
});

// ---------- UPDATE: Status dropdown එක වෙනස් කළාම ----------
ordersTable.addEventListener("change", (e) => {
  const id = e.target.dataset.status;
  if (!id) return;

  const orders = DB.get("orders");
  const order = orders.find(o => o.id === id);
  order.status = e.target.value;
  DB.set("orders", orders);

  e.target.className = "status-select status " + order.status.toLowerCase();
  toast(`Order ${id} → ${order.status}`);
});
