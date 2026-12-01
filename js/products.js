// =============================================================
// products.js – Products CRUD (Create, Read, Update, Delete)
// =============================================================

const productsTable = document.getElementById("productsTable");
const productSearch = document.getElementById("productSearch");

// ---------- READ: products table එක පෙන්නනවා ----------
function renderProducts() {
  const search = productSearch.value.trim().toLowerCase();
  const products = DB.get("products").filter(p =>
    p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search)
  );

  productsTable.innerHTML = `
    <thead><tr><th>ID</th><th>Item</th><th>Category</th><th>Price</th><th class="right">Actions</th></tr></thead>
    <tbody>
      ${products.length === 0 ? `<tr><td colspan="5" class="empty">No products found.</td></tr>` : ""}
      ${products.map(p => `
        <tr>
          <td data-label="ID">${p.id}</td>
          <td data-label="Item"><span class="cell-emoji">${p.emoji}</span> ${escapeHtml(p.name)}</td>
          <td data-label="Category"><span class="badge">${p.category}</span></td>
          <td data-label="Price">${money(p.price)}</td>
          <td class="right actions">
            <button class="btn btn-sm btn-ghost" data-edit="${p.id}">✏️ Edit</button>
            <button class="btn btn-sm btn-danger" data-delete="${p.id}">🗑 Delete</button>
          </td>
        </tr>`).join("")}
    </tbody>`;
}

productSearch.addEventListener("input", renderProducts);

// ---------- Add / Edit form එක (එකම form එක දෙකටම) ----------
function openProductForm(product = null) {
  const isEdit = product !== null;
  const p = product || { name: "", category: "Burgers", price: "", emoji: "🍔" };

  openModal(isEdit ? "Edit Product" : "Add Product", `
    <form id="productForm" class="form">
      <label class="label">Product name</label>
      <input class="input" name="name" value="${escapeHtml(p.name)}" required>

      <label class="label">Category</label>
      <select class="input" name="category">
        ${["Burgers", "Fries", "Drinks"].map(c =>
          `<option ${c === p.category ? "selected" : ""}>${c}</option>`).join("")}
      </select>

      <div class="form-row">
        <div>
          <label class="label">Price (Rs.)</label>
          <input class="input" name="price" type="number" min="1" step="0.01" value="${p.price}" required>
        </div>
        <div>
          <label class="label">Icon (emoji)</label>
          <input class="input" name="emoji" value="${p.emoji}" maxlength="4" required>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Product"}</button>
      </div>
    </form>
  `);

  document.getElementById("productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target);           // form එකේ values ගන්නවා
    const data = {
      name: form.get("name").trim(),
      category: form.get("category"),
      price: Number(form.get("price")),
      emoji: form.get("emoji").trim() || "🍔"
    };

    const products = DB.get("products");
    if (isEdit) {
      // UPDATE
      const index = products.findIndex(x => x.id === product.id);
      products[index] = { ...products[index], ...data };
      toast("Product updated!");
    } else {
      // CREATE
      products.push({ id: nextId("P", products), ...data });
      toast("Product added!");
    }
    DB.set("products", products);
    closeModal();
    renderProducts();
  });
}

document.getElementById("addProductBtn").addEventListener("click", () => openProductForm());

// ---------- Edit / Delete buttons (event delegation) ----------
productsTable.addEventListener("click", (e) => {
  const editId = e.target.closest("[data-edit]")?.dataset.edit;
  const deleteId = e.target.closest("[data-delete]")?.dataset.delete;

  if (editId) {
    const product = DB.get("products").find(p => p.id === editId);
    openProductForm(product);
  }

  if (deleteId) {
    // DELETE
    if (!confirm("Are you sure you want to delete this product?")) return;
    DB.set("products", DB.get("products").filter(p => p.id !== deleteId));
    cart = cart.filter(i => i.productId !== deleteId);   // cart එකේ තිබුණොත් ඒකෙනුත් අයින් කරනවා
    toast("Product deleted", "error");
    renderProducts();
  }
});
