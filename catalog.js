const catalogGrid = document.getElementById("catalog-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("package-search");
const sortSelect = document.getElementById("package-sort");

const cartCountEl = document.getElementById("cart-count");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const clearCartBtn = document.getElementById("clear-cart-btn");

const CART_STORAGE_KEY = "docnow_cart";

let allPackages = [];
let activeCategory = "All";
let searchQuery = "";
let sortOrder = "default";
let cart = loadCart();

function loadCart() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(amount) {
  return "PKR " + Number(amount).toLocaleString();
}

function addToCart(pkgId) {
  const pkg = allPackages.find((item) => item.id === pkgId);
  if (!pkg) return;

  const existing = cart.find((item) => item.id === pkgId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: pkg.id,
      name: pkg.name,
      price: Number(pkg.price),
      qty: 1
    });
  }

  saveCart();
  renderCart();
  applyFiltersAndSort();
}

function updateQty(pkgId, change) {
  const item = cart.find((entry) => entry.id === pkgId);
  if (!item) return;

  item.qty += change;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== pkgId);
  }

  saveCart();
  renderCart();
  applyFiltersAndSort();
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalItems;
  cartTotalEl.textContent = formatPrice(totalPrice);
  clearCartBtn.style.display = cart.length ? "inline-block" : "none";

  if (!cart.length) {
    cartItemsEl.innerHTML = "<p class='empty-cart'>Your cart is empty. Add a health package to get started.</p>";
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>${formatPrice(item.price)} x ${item.qty}</span>
        </div>
        <div class="cart-item-actions">
          <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const change = btn.dataset.action === "inc" ? 1 : -1;
      updateQty(btn.dataset.id, change);
    });
  });
}

function renderPackages(items) {
  if (!items.length) {
    catalogGrid.innerHTML = "<p class='empty-state'>No matching health packages found. Try another filter or search term.</p>";
    return;
  }

  catalogGrid.innerHTML = items
    .map((pkg) => {
      const inCart = cart.find((entry) => entry.id === pkg.id);
      return `
        <article class="package-card ${inCart ? "selected" : ""}">
          <span class="badge">${pkg.category}</span>
          <h2>${pkg.name}</h2>
          <p class="pkg-duration">${pkg.duration}</p>
          <p class="pkg-desc">${pkg.description}</p>
          <div class="pkg-footer">
            <strong class="pkg-price">${formatPrice(pkg.price)}</strong>
            <button type="button" class="btn-primary add-cart-btn" data-id="${pkg.id}">
              ${inCart ? `In Cart (${inCart.qty}) +` : "Add to Cart"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".add-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.id);
    });
  });
}

function applyFiltersAndSort() {
  let result = [...allPackages];

  if (activeCategory !== "All") {
    result = result.filter((pkg) => pkg.category === activeCategory);
  }

  if (searchQuery.trim() !== "") {
    const q = searchQuery.trim().toLowerCase();
    result = result.filter(
      (pkg) =>
        pkg.name.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q)
    );
  }

  if (sortOrder === "price-asc") {
    result.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortOrder === "price-desc") {
    result.sort((a, b) => Number(b.price) - Number(a.price));
  }

  renderPackages(result);
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    applyFiltersAndSort();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  applyFiltersAndSort();
});

sortSelect.addEventListener("change", (e) => {
  sortOrder = e.target.value;
  applyFiltersAndSort();
});

clearCartBtn.addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
  applyFiltersAndSort();
});

renderCart();

fetch("products.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("Could not load products.json");
    }
    return response.json();
  })
  .then((data) => {
    allPackages = data;
    applyFiltersAndSort();
  })
  .catch((error) => {
    catalogGrid.innerHTML = "<p class='empty-state'>Run this project via Live Server so products.json can load properly.</p>";
    console.error(error);
  });