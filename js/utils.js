// =============================================================
// utils.js – හැම පිටුවකටම පොදු උදව් functions
// =============================================================

// ---------- මුදල් format කිරීම: 1250 → "Rs. 1,250.00" ----------
function money(amount) {
  return "Rs. " + Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ---------- User type කරන text එකේ HTML tags ආරක්ෂිතව පෙන්නන්න ----------
// (කවුරු හරි නමට <script> වගේ දෙයක් දැම්මොත් ඒක run වෙන්නේ නැති වෙන්න)
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

// ---------- දිනය ලස්සනට පෙන්නන්න ----------
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB") + " " +
         d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

// ---------- Toast message (පහළින් පොඩි message එකක්) ----------
function toast(message, type = "success") {
  const box = document.getElementById("toast");
  box.textContent = message;
  box.className = "toast show " + type;
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.remove("show"), 2500);
}

// ---------- Modal (popup window) ----------
function openModal(title, bodyHtml) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("modal").classList.add("open");
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
}

document.getElementById("modalClose").addEventListener("click", closeModal);
// Modal එකෙන් එළියේ (අඳුරු කොටසේ) click කළාමත් close වෙනවා
document.getElementById("modal").addEventListener("click", (e) => {
  if (e.target.id === "modal") closeModal();
});

// ---------- Order Summary / Receipt එකේ HTML එක ----------
function buildReceipt(order) {
  const rows = order.items.map(item => `
    <tr>
      <td>${escapeHtml(item.name)}<br><small>${item.qty} × ${money(item.price)}</small></td>
      <td class="right">${money(item.price * item.qty)}</td>
    </tr>`).join("");

  return `
    <div class="receipt" id="receipt">
      <div class="receipt-head">
        <h3>🔥 GrillMaster</h3>
        <p>No. 25, Galle Road, Colombo 03 · 011 234 5678</p>
      </div>
      <div class="receipt-meta">
        <span>Order: <b>${order.id}</b></span>
        <span>${formatDate(order.date)}</span>
      </div>
      <div class="receipt-meta">
        <span>Customer: <b>${escapeHtml(order.customerName)}</b></span>
        <span class="status ${order.status.toLowerCase()}">${order.status}</span>
      </div>
      <table class="receipt-table">${rows}</table>
      <div class="receipt-totals">
        <div><span>Subtotal</span><span>${money(order.subtotal)}</span></div>
        <div><span>Discount (${order.discountPercent}%)</span><span>- ${money(order.discount)}</span></div>
        <div class="grand"><span>TOTAL</span><span>${money(order.total)}</span></div>
      </div>
      <p class="receipt-thanks">Thank you! Come again 🍔</p>
    </div>
    <div class="modal-actions no-print">
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
      <button class="btn btn-primary" onclick="window.print()">🖨️ Print Receipt</button>
    </div>
  `;
}
