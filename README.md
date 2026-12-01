# 🔥 GrillMaster POS – Burger Shop Point of Sale System

A responsive web-based POS system for a fast-food burger shop, built with **HTML, CSS and JavaScript**.
All data is saved in the browser using **localStorage**.

## Features
- **New Order (POS)** – select burgers, fries and drinks by category, search the menu, change quantities
- **Automatic totals** – subtotal, discount (%), and final total
- **Order summary / receipt** – shown after placing an order, printable
- **Orders CRUD** – create (POS), view receipt, edit items, change status (Pending / Preparing / Completed / Cancelled), delete
- **Products CRUD** – add, edit, delete menu items (name, category, price, icon)
- **Customers CRUD** – add, edit, delete customers
- **Dashboard** – today's sales, today's orders, product and customer counts, recent orders
- **Fully responsive** – desktop sidebar, mobile bottom navigation, tables turn into cards on phones

## Project structure
```
index.html          All pages (Dashboard, POS, Orders, Products, Customers)
css/style.css       Styles + responsive design
js/storage.js       localStorage helpers, ID generator, sample data
js/utils.js         Money format, toast, modal, receipt
js/pos.js           POS screen – menu, cart, totals, place/update order
js/products.js      Products CRUD
js/customers.js     Customers CRUD
js/orders.js        Orders list, status update, edit, delete
js/app.js           Page navigation, dashboard, app start
```

## Run locally
Open `index.html` in a browser (or use the VS Code **Live Server** extension).

## Live demo
https://YOUR-USERNAME.github.io/grillmaster-pos/
