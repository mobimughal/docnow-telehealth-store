const catalogGrid = document.getElementById("catalogGrid");
const categorySelect = document.getElementById("categorySelect");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resultsCount = document.getElementById("resultsCount");

const cartCounter = document.getElementById("cartCounter");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const closeCartBtn = document.getElementById("closeCartBtn");
const drawerItems = document.getElementById("drawerItems");
const drawerTotal = document.getElementById("drawerTotal");
const clearCartBtn = document.getElementById("clearCartBtn");

const openCheckoutBtn = document.getElementById("openCheckoutBtn");
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
const checkoutForm = document.getElementById("checkoutForm");
const receiptContainer = document.getElementById("receiptContainer");

let allPackages = [];
let cartItems = JSON.parse(localStorage.getItem("docnowCart") || "[]");

function saveCart() {
  localStorage.setItem("docnowCart", JSON.stringify(cartItems));
  updateCartUI();
}

function updateCartUI() {
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (cartCounter) {
    cartCounter.textContent = `Cart: ${totalQty} ${totalQty === 1 ? "item" : "items"}`;
  }
  if (drawerTotal) {
    drawerTotal.textContent = `$${totalPrice}`;
  }

  if (!drawerItems) return;

  if (!cartItems.length) {
    drawerItems.innerHTML = `<p style="color:#64748b; font-size:0.9rem;">Your cart is empty. Add a health package to get started.</p>`;
    return;
  }

  drawerItems.innerHTML = cartItems
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${item.price} x ${item.qty} = $${item.price * item.qty}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
          <span style="font-weight:700; font-size:0.88rem;">${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>
    `
    )
    .join("");

  drawerItems.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      const target = cartItems.find((i) => i.id === id);
      if (!target) return;

      if (action === "inc") {
        target.qty += 1;
      } else {
        target.qty -= 1;
        if (target.qty <= 0) {
          cartItems = cartItems.filter((i) => i.id !== id);
        }
      }
      saveCart();
    });
  });
}

function addToCart(pkg) {
  const existing = cartItems.find((item) => item.id === pkg.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.push({ id: pkg.id, name: pkg.name, price: pkg.price, qty: 1 });
  }
  saveCart();
}

function populateCategories(packages) {
  const uniqueCategories = [...new Set(packages.map((item) => item.category))];
  uniqueCategories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });
}

function applyFilters() {
  const selectedCategory = categorySelect.value;
  const query = searchInput.value.trim().toLowerCase();
  const sortOrder = sortSelect.value;

  let filtered = allPackages.filter((pkg) => {
    const matchesCategory = selectedCategory === "All" || pkg.category === selectedCategory;
    const matchesSearch =
      pkg.name.toLowerCase().includes(query) ||
      pkg.description.toLowerCase().includes(query) ||
      pkg.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (sortOrder === "low-high") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortOrder === "high-low") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  renderPackages(filtered);
}

function renderPackages(packagesToShow) {
  resultsCount.textContent = `Showing ${packagesToShow.length} ${packagesToShow.length === 1 ? "package" : "packages"}`;

  if (!packagesToShow.length) {
    catalogGrid.innerHTML = `<p style="color:#475569;">No health packages match your search or filter.</p>`;
    return;
  }

  catalogGrid.innerHTML = packagesToShow
    .map(
      (pkg) => `
      <article class="package-card">
        <img src="${pkg.image}" alt="${pkg.name}">
        <div class="package-body">
          <span class="package-category">${pkg.category}</span>
          <h2 class="package-title">${pkg.name}</h2>
          <p class="package-desc">${pkg.description}</p>
          <div class="package-footer">
            <span class="package-price">$${pkg.price}</span>
            <button type="button" class="btn-add" data-add-id="${pkg.id}">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  document.querySelectorAll("[data-add-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.addId);
      const pkg = allPackages.find((item) => item.id === id);
      if (pkg) {
        addToCart(pkg);
      }
    });
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

categorySelect.addEventListener("change", applyFilters);
searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);

cartCounter.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
clearCartBtn.addEventListener("click", () => {
  cartItems = [];
  saveCart();
});

if (openCheckoutBtn) {
  openCheckoutBtn.addEventListener("click", () => {
    if (!cartItems.length) {
      alert("Your cart is empty. Please add at least one package first.");
      return;
    }
    closeCart();
    checkoutForm.style.display = "flex";
    receiptContainer.style.display = "none";
    checkoutModal.classList.add("open");
  });
}

if (closeCheckoutBtn) {
  closeCheckoutBtn.addEventListener("click", () => {
    checkoutModal.classList.remove("open");
  });
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const phone = document.getElementById("patientPhone").value.trim();
    const date = document.getElementById("bookingDate").value;
    const payment = document.getElementById("paymentMethod").value;
    const totalPaid = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const bookingId = "DN-" + Math.floor(1000 + Math.random() * 9000);
    const bookedPackages = cartItems.map((i) => `${i.name} (x${i.qty})`).join(", ");

    checkoutForm.style.display = "none";
    receiptContainer.style.display = "block";
    receiptContainer.innerHTML = `
      <div class="receipt-box">
        <p style="font-weight:800; color:#0f766e; margin-bottom:6px;">Booking Confirmed!</p>
        <p><strong>Booking ID:</strong> ${bookingId}</p>
        <p><strong>Patient:</strong> ${name} (${phone})</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Packages:</strong> ${bookedPackages}</p>
        <p><strong>Total:</strong> $${totalPaid} (${payment})</p>
      </div>
    `;

    cartItems = [];
    saveCart();
    checkoutForm.reset();
  });
}

async function loadCatalog() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error("Could not fetch products.json");
    }
    allPackages = await response.json();
    populateCategories(allPackages);
    applyFilters();
    updateCartUI();
  } catch (err) {
    catalogGrid.innerHTML = `<p style="color:#b91c1c;">Unable to load products.json. Make sure Live Server is running.</p>`;
  }
}

loadCatalog();