// =============================================================
// storage.js – දත්ත save කරන / load කරන කොටස (localStorage)
// =============================================================
// Backend/database එකක් නැති නිසා browser එකේ localStorage එකේ
// products, customers, orders JSON විදිහට save කරනවා.
// Page එක refresh කළත් දත්ත නැති වෙන්නේ නෑ.

const memoryStore = {};   // localStorage වැඩ නොකරන browser වලට backup එකක්

const DB = {
  // key එකෙන් array එකක් ගන්නවා (උදා: DB.get("products"))
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return memoryStore[key] || [];
  },

  // array එක save කරනවා
  set(key, value) {
    memoryStore[key] = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* ignore */ }
  }
};

// ---------- අලුත් ID එකක් හදන function එක ----------
// උදා: nextId("P", products) → "P013"
function nextId(prefix, list) {
  const numbers = list.map(item => parseInt(item.id.slice(1), 10) || 0);
  const max = numbers.length ? Math.max(...numbers) : 0;
  return prefix + String(max + 1).padStart(3, "0");
}

// ---------- පළමු වතාවට open කරද්දී sample data දානවා ----------
function seedData() {
  if (DB.get("products").length === 0) {
    DB.set("products", [
      { id: "P001", name: "Classic Beef Burger",   category: "Burgers", price: 1250, emoji: "🍔" },
      { id: "P002", name: "Double Cheese Burger",  category: "Burgers", price: 1650, emoji: "🍔" },
      { id: "P003", name: "Crispy Chicken Burger", category: "Burgers", price: 1100, emoji: "🍗" },
      { id: "P004", name: "Spicy Devilled Burger", category: "Burgers", price: 1350, emoji: "🌶️" },
      { id: "P005", name: "Veggie Garden Burger",  category: "Burgers", price: 950,  emoji: "🥬" },
      { id: "P006", name: "Regular Fries",         category: "Fries",   price: 450,  emoji: "🍟" },
      { id: "P007", name: "Large Fries",           category: "Fries",   price: 650,  emoji: "🍟" },
      { id: "P008", name: "Cheesy Loaded Fries",   category: "Fries",   price: 850,  emoji: "🧀" },
      { id: "P009", name: "Coca-Cola",             category: "Drinks",  price: 300,  emoji: "🥤" },
      { id: "P010", name: "Iced Coffee",           category: "Drinks",  price: 550,  emoji: "🧋" },
      { id: "P011", name: "Chocolate Milkshake",   category: "Drinks",  price: 750,  emoji: "🥛" },
      { id: "P012", name: "Fresh Lime Juice",      category: "Drinks",  price: 400,  emoji: "🍋" }
    ]);
  }

  if (DB.get("customers").length === 0) {
    DB.set("customers", [
      { id: "C001", name: "Walk-in Customer", phone: "-",          email: "-" },
      { id: "C002", name: "Nimal Perera",     phone: "0771234567", email: "nimal@gmail.com" },
      { id: "C003", name: "Sachini Silva",    phone: "0719876543", email: "sachini@gmail.com" }
    ]);
  }
}
