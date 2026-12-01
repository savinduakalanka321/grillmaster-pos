// =============================================================
// customers.js – Customers CRUD (Create, Read, Update, Delete)
// =============================================================

const customersTable = document.getElementById("customersTable");
const customerSearch = document.getElementById("customerSearch");

// ---------- READ ----------
function renderCustomers() {
  const search = customerSearch.value.trim().toLowerCase();
  const orders = DB.get("orders");
  const customers = DB.get("customers").filter(c =>
    c.name.toLowerCase().includes(search) || c.phone.includes(search)
  );

  customersTable.innerHTML = `
    <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Email</th><th>Orders</th><th class="right">Actions</th></tr></thead>
    <tbody>
      ${customers.length === 0 ? `<tr><td colspan="6" class="empty">No customers found.</td></tr>` : ""}
      ${customers.map(c => {
        const orderCount = orders.filter(o => o.customerId === c.id).length;
        const isWalkIn = c.id === "C001";     // Walk-in customer එක delete කරන්න දෙන්නේ නෑ
        return `
        <tr>
          <td data-label="ID">${c.id}</td>
          <td data-label="Name"><b>${escapeHtml(c.name)}</b></td>
          <td data-label="Phone">${escapeHtml(c.phone)}</td>
          <td data-label="Email">${escapeHtml(c.email)}</td>
          <td data-label="Orders">${orderCount}</td>
          <td class="right actions">
            ${isWalkIn ? `<small class="muted">Default</small>` : `
            <button class="btn btn-sm btn-ghost" data-edit="${c.id}">✏️ Edit</button>
            <button class="btn btn-sm btn-danger" data-delete="${c.id}">🗑 Delete</button>`}
          </td>
        </tr>`;
      }).join("")}
    </tbody>`;
}

customerSearch.addEventListener("input", renderCustomers);

// ---------- Add / Edit form ----------
function openCustomerForm(customer = null) {
  const isEdit = customer !== null;
  const c = customer || { name: "", phone: "", email: "" };

  openModal(isEdit ? "Edit Customer" : "Add Customer", `
    <form id="customerForm" class="form">
      <label class="label">Full name</label>
      <input class="input" name="name" value="${escapeHtml(c.name)}" required>

      <label class="label">Phone number</label>
      <input class="input" name="phone" value="${escapeHtml(c.phone)}" pattern="0[0-9]{9}"
             title="10 digits, starting with 0 (e.g. 0771234567)" required>

      <label class="label">Email (optional)</label>
      <input class="input" name="email" type="email" value="${c.email === "-" ? "" : escapeHtml(c.email)}">

      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Customer"}</button>
      </div>
    </form>
  `);

  document.getElementById("customerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const data = {
      name: form.get("name").trim(),
      phone: form.get("phone").trim(),
      email: form.get("email").trim() || "-"
    };

    const customers = DB.get("customers");
    if (isEdit) {
      // UPDATE
      const index = customers.findIndex(x => x.id === customer.id);
      customers[index] = { ...customers[index], ...data };

      // ඒ customer ගේ පරණ orders වල නමත් update කරනවා
      const orders = DB.get("orders");
      orders.forEach(o => { if (o.customerId === customer.id) o.customerName = data.name; });
      DB.set("orders", orders);
      toast("Customer updated!");
    } else {
      // CREATE
      customers.push({ id: nextId("C", customers), ...data });
      toast("Customer added!");
    }
    DB.set("customers", customers);
    closeModal();
    renderCustomers();
  });
}

document.getElementById("addCustomerBtn").addEventListener("click", () => openCustomerForm());

// ---------- Edit / Delete ----------
customersTable.addEventListener("click", (e) => {
  const editId = e.target.closest("[data-edit]")?.dataset.edit;
  const deleteId = e.target.closest("[data-delete]")?.dataset.delete;

  if (editId) {
    openCustomerForm(DB.get("customers").find(c => c.id === editId));
  }

  if (deleteId) {
    // DELETE (පරණ orders වල customer නම එහෙම්මම තියෙනවා)
    if (!confirm("Delete this customer? Their past orders will be kept.")) return;
    DB.set("customers", DB.get("customers").filter(c => c.id !== deleteId));
    toast("Customer deleted", "error");
    renderCustomers();
  }
});
