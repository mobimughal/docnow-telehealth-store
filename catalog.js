const catalogGrid = document.getElementById("catalogGrid");
const categorySelect = document.getElementById("categorySelect");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const savedFilterBtn = document.getElementById("savedFilterBtn");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const goalBar = document.getElementById("goalBar");
const resultsCount = document.getElementById("resultsCount");

const bookingsBtn = document.getElementById("bookingsBtn");
const bookingsModal = document.getElementById("bookingsModal");
const closeBookingsBtn = document.getElementById("closeBookingsBtn");
const bookingsList = document.getElementById("bookingsList");

const cartCounter = document.getElementById("cartCounter");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const closeCartBtn = document.getElementById("closeCartBtn");
const drawerItems = document.getElementById("drawerItems");
const drawerSubtotal = document.getElementById("drawerSubtotal");
const discountRow = document.getElementById("discountRow");
const discountLabel = document.getElementById("discountLabel");
const drawerDiscount = document.getElementById("drawerDiscount");
const drawerTotal = document.getElementById("drawerTotal");
const clearCartBtn = document.getElementById("clearCartBtn");

const promoInput = document.getElementById("promoInput");
const applyPromoBtn = document.getElementById("applyPromoBtn");
const promoStatus = document.getElementById("promoStatus");

const detailsModal = document.getElementById("detailsModal");
const closeDetailsBtn = document.getElementById("closeDetailsBtn");
const detailCategory = document.getElementById("detailCategory");
const detailTitle = document.getElementById("detailTitle");
const detailDesc = document.getElementById("detailDesc");
const detailPrice = document.getElementById("detailPrice");
const detailAddToCartBtn = document.getElementById("detailAddToCartBtn");

const openCheckoutBtn = document.getElementById("openCheckoutBtn");
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
const checkoutForm = document.getElementById("checkoutForm");
const receiptContainer = document.getElementById("receiptContainer");
const toastBanner = document.getElementById("toastBanner");

const PROMO_CODES = {
  DOCNOW10: 0.1,
  HEALTH20: 0.2
};
const MAX_ITEM_QTY = 10;

let allPackages = [];
let selectedDetailPackage = null;
let showSavedOnly = false;
let appliedPromo = null;
let toastTimer = null;

let cartItems = JSON.parse(localStorage.getItem("docnowCart") || "[]");
let savedIds = JSON.parse(localStorage.getItem("docnowSavedPackages") || "[]");
let bookingsHistory = JSON.parse(localStorage.getItem("docnowBookings") || "[]");

function showToast(message) {
  if (!toastBanner) return;
  toastBanner.textContent = message;
  toastBanner.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBanner.classList.remove("show");
  }, 2400);
}

function getTotals() {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const rate = appliedPromo ? PROMO_CODES[appliedPromo] || 0 : 0;
  const discount = Math.round(subtotal * rate);
  const finalTotal = Math.max(0, subtotal - discount);
  return { subtotal, discount, finalTotal };
}

function saveCart() {
  localStorage.setItem("docnowCart", JSON.stringify(cartItems));
  updateCartUI();
}

function saveWishlist() {
  localStorage.setItem("docnowSavedPackages", JSON.stringify(savedIds));
  updateSavedFilterUI();
  applyFilters();
}

function saveBookings() {
  localStorage.setItem("docnowBookings", JSON.stringify(bookingsHistory));
  updateBookingsUI();
}

function updateBookingsUI() {
  if (bookingsBtn) {
    bookingsBtn.textContent = `Bookings (${bookingsHistory.length})`;
  }

  if (!bookingsList) return;

  if (!bookingsHistory.length) {
    bookingsList.innerHTML = `<p style="color:#64748b; font-size:0.9rem; margin-top:12px;">No bookings yet. Complete a checkout to see your booking history here.</p>`;
    return;
  }

  bookingsList.innerHTML = bookingsHistory
    .map(
      (b) => `
      <div class="booking-history-item">
        <p style="font-weight:800; color:#0f766e; margin-bottom:4px;">${b.bookingId} — ${b.date}</p>
        <p><strong>Patient:</strong> ${b.name} (${b.phone})</p>
        <p><strong>Packages:</strong> ${b.packages}</p>
        <p><strong>Total Paid:</strong> $${b.total} (${b.payment})</p>
      </div>
    `
    )
    .join("");
}

function toggleSavedPackage(pkg) {
  if (savedIds.includes(pkg.id)) {
    savedIds = savedIds.filter((itemId) => itemId !== pkg.id);
    showToast(`Removed "${pkg.name}" from saved`);
  } else {
    savedIds.push(pkg.id);
    showToast(`Saved "${pkg.name}" to wishlist`);
  }
  saveWishlist();
}

function updateSavedFilterUI() {
  if (!savedFilterBtn) return;
  savedFilterBtn.textContent = `Saved (${savedIds.length})`;
  savedFilterBtn.classList.toggle("active", showSavedOnly);
}

function updateCartUI() {
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const { subtotal, discount, finalTotal } = getTotals();

  if (cartCounter) {
    cartCounter.textContent = `Cart: ${totalQty} ${totalQty === 1 ? "item" : "items"}`;
  }
  if (drawerSubtotal) drawerSubtotal.textContent = `$${subtotal}`;
  if (drawerTotal) drawerTotal.textContent = `$${finalTotal}`;

  if (discountRow && discountLabel && drawerDiscount) {
    if (appliedPromo && discount > 0) {
      discountRow.style.display = "flex";
      discountLabel.textContent = `Promo (${appliedPromo})`;
      drawerDiscount.textContent = `-$${discount}`;
    } else {
      discountRow.style.display = "none";
    }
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
        <div class="cart-item-top">
          <div>
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">$${item.price} each</div>
          </div>
          <button type="button" class="btn-remove-item" data-remove-id="${item.id}">Remove</button>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
            <span style="font-weight:700; font-size:0.88rem;">${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
          </div>
          <strong style="font-size:0.9rem;">$${item.price * item.qty}</strong>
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
        if (target.qty >= MAX_ITEM_QTY) {
          showToast(`Max ${MAX_ITEM_QTY} units per package`);
          return;
        }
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

  drawerItems.querySelectorAll(".btn-remove-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.removeId);
      const removed = cartItems.find((i) => i.id === id);
      cartItems = cartItems.filter((i) => i.id !== id);
      saveCart();
      if (removed) {
        showToast(`Removed "${removed.name}" from cart`);
      }
    });
  });
}

function addToCart(pkg) {
  const existing = cartItems.find((item) => item.id === pkg.id);
  if (existing) {
    if (existing.qty >= MAX_ITEM_QTY) {
      showToast(`Max ${MAX_ITEM_QTY} units per package`);
      return;
    }
    existing.qty += 1;
  } else {
    cartItems.push({ id: pkg.id, name: pkg.name, price: pkg.price, qty: 1 });
  }
  saveCart();
  showToast(`Added "${pkg.name}" to cart`);
}

function openDetailsModal(pkg) {
  selectedDetailPackage = pkg;
  detailCategory.textContent = pkg.category;
  detailTitle.textContent = pkg.name;
  detailDesc.textContent = pkg.description;
  detailPrice.textContent = `$${pkg.price}`;
  detailsModal.classList.add("open");
}

function closeDetailsModal() {
  detailsModal.classList.remove("open");
  selectedDetailPackage = null;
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
    const matchesSaved = !showSavedOnly || savedIds.includes(pkg.id);
    return matchesCategory && matchesSearch && matchesSaved;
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
    .map((pkg) => {
      const isSaved = savedIds.includes(pkg.id);
      return `
      <article class="package-card">
        <img src="${pkg.image}" alt="${pkg.name}">
        <div class="package-body">
          <span class="package-category">${pkg.category}</span>
          <h2 class="package-title">${pkg.name}</h2>
          <p class="package-desc">${pkg.description}</p>
          <div class="card-actions">
            <button type="button" class="btn-details" data-detail-id="${pkg.id}">View Details</button>
            <button type="button" class="btn-save ${isSaved ? "saved" : ""}" data-save-id="${pkg.id}">
              ${isSaved ? "Saved" : "Save"}
            </button>
          </div>
          <div class="package-footer">
            <span class="package-price">$${pkg.price}</span>
            <button type="button" class="btn-add" data-add-id="${pkg.id}">Add to Cart</button>
          </div>
        </div>
      </article>
    `;
    })
    .join("");

  document.querySelectorAll("[data-detail-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.detailId);
      const pkg = allPackages.find((item) => item.id === id);
      if (pkg) {
        openDetailsModal(pkg);
      }
    });
  });

  document.querySelectorAll("[data-save-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.saveId);
      const pkg = allPackages.find((item) => item.id === id);
      if (pkg) {
        toggleSavedPackage(pkg);
      }
    });
  });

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

if (goalBar) {
  goalBar.querySelectorAll(".goal-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      goalBar.querySelectorAll(".goal-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      searchInput.value = chip.dataset.goal || "";
      categorySelect.value = "All";
      showSavedOnly = false;
      updateSavedFilterUI();
      applyFilters();
    });
  });
}

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    categorySelect.value = "All";
    sortSelect.value = "default";
    showSavedOnly = false;
    updateSavedFilterUI();
    if (goalBar) {
      goalBar.querySelectorAll(".goal-chip").forEach((c, idx) => c.classList.toggle("active", idx === 0));
    }
    applyFilters();
    showToast("Filters reset");
  });
}

if (savedFilterBtn) {
  savedFilterBtn.addEventListener("click", () => {
    showSavedOnly = !showSavedOnly;
    updateSavedFilterUI();
    applyFilters();
  });
}

if (bookingsBtn) {
  bookingsBtn.addEventListener("click", () => {
    updateBookingsUI();
    bookingsModal.classList.add("open");
  });
}

if (closeBookingsBtn) {
  closeBookingsBtn.addEventListener("click", () => {
    bookingsModal.classList.remove("open");
  });
}

if (applyPromoBtn) {
  applyPromoBtn.addEventListener("click", () => {
    const code = promoInput.value.trim().toUpperCase();
    if (!code) {
      showToast("Enter a promo code first");
      return;
    }
    if (PROMO_CODES[code]) {
      appliedPromo = code;
      promoStatus.innerHTML = `<span style="color:#0f766e; font-weight:700;">Applied ${code} (${PROMO_CODES[code] * 100}% discount)!</span>`;
      updateCartUI();
      showToast(`Promo code ${code} applied!`);
    } else {
      appliedPromo = null;
      promoStatus.innerHTML = `<span style="color:#b91c1c; font-weight:600;">Invalid code. Try DOCNOW10 or HEALTH20.</span>`;
      updateCartUI();
    }
  });
}

cartCounter.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
clearCartBtn.addEventListener("click", () => {
  cartItems = [];
  appliedPromo = null;
  if (promoInput) promoInput.value = "";
  saveCart();
  showToast("Cart cleared");
});

if (closeDetailsBtn) {
  closeDetailsBtn.addEventListener("click", closeDetailsModal);
}

if (detailAddToCartBtn) {
  detailAddToCartBtn.addEventListener("click", () => {
    if (selectedDetailPackage) {
      addToCart(selectedDetailPackage);
      closeDetailsModal();
      openCart();
    }
  });
}

if (openCheckoutBtn) {
  openCheckoutBtn.addEventListener("click", () => {
    if (!cartItems.length) {
      showToast("Your cart is empty — add a package first");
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
    const { finalTotal } = getTotals();
    const bookingId = "DN-" + Math.floor(1000 + Math.random() * 9000);
    const bookedPackages = cartItems.map((i) => `${i.name} (x${i.qty})`).join(", ");

    bookingsHistory.unshift({
      bookingId,
      name,
      phone,
      date,
      packages: bookedPackages,
      total: finalTotal,
      payment
    });
    saveBookings();

    checkoutForm.style.display = "none";
    receiptContainer.style.display = "block";
    receiptContainer.innerHTML = `
      <div class="receipt-box">
        <p style="font-weight:800; color:#0f766e; margin-bottom:6px;">Booking Confirmed!</p>
        <p><strong>Booking ID:</strong> ${bookingId}</p>
        <p><strong>Patient:</strong> ${name} (${phone})</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Packages:</strong> ${bookedPackages}</p>
        <p><strong>Total Paid:</strong> $${finalTotal} (${payment})</p>
      </div>
    `;

    cartItems = [];
    appliedPromo = null;
    if (promoInput) promoInput.value = "";
    saveCart();
    checkoutForm.reset();
    showToast(`Booking ${bookingId} confirmed!`);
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
    updateSavedFilterUI();
    updateBookingsUI();
    applyFilters();
    updateCartUI();
  } catch (err) {
    catalogGrid.innerHTML = `<p style="color:#b91c1c;">Unable to load products.json. Make sure Live Server is running.</p>`;
  }
}

loadCatalog();