// =============================================================
// app.js – Navigation (පිටු මාරු කිරීම), Dashboard, සහ app එක පටන් ගැනීම
// =============================================================

// හැම page එකක්ම open කරද්දී run වෙන්න ඕනේ function එක
const pageRenderers = {
  dashboard: renderDashboard,
  pos: renderPOS,
  orders: renderOrders,
  products: renderProducts,
  customers: renderCustomers
};

// ---------- Page එකක් පෙන්නන function එක ----------
function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById("page-" + name).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(b =>
    b.classList.toggle("active", b.dataset.page === name));

  pageRenderers[name]();                 // අලුත්ම data එක්ක page එක හදනවා
  window.scrollTo({ top: 0 });
}

// Sidebar buttons සහ "+ New Order" වගේ buttons
document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-page], [data-goto]");
  if (navBtn) showPage(navBtn.dataset.page || navBtn.dataset.goto);
});

// ---------- Dashboard ----------
function renderDashboard() {
  const orders = DB.get("orders");
  const today = new Date().toDateString();

  // අද දවසේ cancel නොකරපු orders
  const todayOrders = orders.filter(o =>
    new Date(o.date).toDateString() === today && o.status !== "Cancelled");
  const todaySales = todayOrders.reduce((sum, o) => sum + o.total, 0);

  document.getElementById("todayText").textContent = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  document.getElementById("statSales").textContent = money(todaySales);
  document.getElementById("statOrders").textContent = todayOrders.length;
  document.getElementById("statProducts").textContent = DB.get("products").length;
  document.getElementById("statCustomers").textContent = DB.get("customers").length;

  const recent = orders.slice(-5).reverse();
  document.getElementById("recentTable").innerHTML = `
    <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
    <tbody>
      ${recent.length === 0 ? `<tr><td colspan="4" class="empty">No orders yet.</td></tr>` : ""}
      ${recent.map(o => `
        <tr>
          <td data-label="Order"><b>${o.id}</b></td>
          <td data-label="Customer">${escapeHtml(o.customerName)}</td>
          <td data-label="Total">${money(o.total)}</td>
          <td data-label="Status"><span class="status ${o.status.toLowerCase()}">${o.status}</span></td>
        </tr>`).join("")}
    </tbody>`;
}

// ---------- App එක පටන් ගන්නවා ----------
seedData();          // පළමු වතාවට sample data
showPage("dashboard");
