const catalogGrid = document.getElementById("catalogGrid");
const categorySelect = document.getElementById("categorySelect");
const resultsCount = document.getElementById("resultsCount");
const cartCounter = document.getElementById("cartCounter");

let allPackages = [];
let cartItems = JSON.parse(localStorage.getItem("docnowCart") || "[]");

function updateCartBadge() {
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  cartCounter.textContent = `Cart: ${totalQty} ${totalQty === 1 ? "item" : "items"}`;
}

function addToCart(pkg) {
  const existing = cartItems.find((item) => item.id === pkg.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.push({ id: pkg.id, name: pkg.name, price: pkg.price, qty: 1 });
  }
  localStorage.setItem("docnowCart", JSON.stringify(cartItems));
  updateCartBadge();
}

function populateCategories(packages) {
  const uniqueCategories = [...new Set(packages.map((item) => item.category))];
  uniqueCategories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
}

function renderPackages(packagesToShow) {
  resultsCount.textContent = `Showing ${packagesToShow.length} ${packagesToShow.length === 1 ? "package" : "packages"}`;

  if (packagesToShow.length === 0) {
    catalogGrid.innerHTML = `<p style="color:#64748b;">No health packages found for this category.</p>`;
    return;
  }

  catalogGrid.innerHTML = packagesToShow
    .map(
      (pkg) => `
      <article class="package-card">
        <img src="${pkg.image}" alt="${pkg.name}" />
        <div class="package-body">
          <span class="package-category">${pkg.category}</span>
          <h3 class="package-title">${pkg.name}</h3>
          <p class="package-desc">${pkg.description}</p>
          <div class="package-footer">
            <span class="package-price">$${pkg.price}</span>
            <button type="button" class="btn btn-primary" style="padding: 8px 14px; font-size: 0.85rem;" data-id="${pkg.id}">
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  document.querySelectorAll("[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const selectedPkg = allPackages.find((item) => item.id === id);
      if (selectedPkg) {
        addToCart(selectedPkg);
      }
    });
  });
}

categorySelect.addEventListener("change", () => {
  const chosen = categorySelect.value;
  if (chosen === "All") {
    renderPackages(allPackages);
  } else {
    const filtered = allPackages.filter((pkg) => pkg.category === chosen);
    renderPackages(filtered);
  }
});

async function loadCatalog() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error("Failed to load products.json");
    }
    allPackages = await response.json();
    populateCategories(allPackages);
    renderPackages(allPackages);
    updateCartBadge();
  } catch (error) {
    catalogGrid.innerHTML = `<p style="color:#dc2626;">Could not load catalog data. Please run using Live Server.</p>`;
  }
}

loadCatalog();