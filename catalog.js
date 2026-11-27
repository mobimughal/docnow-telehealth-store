const catalogGrid = document.getElementById("catalog-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("package-search");
const sortSelect = document.getElementById("package-sort");
const selectedSummary = document.getElementById("selected-summary");

let allPackages = [];
let activeCategory = "All";
let searchQuery = "";
let sortOrder = "default";
let selectedPackageId = null;

function formatPrice(amount) {
  return "PKR " + Number(amount).toLocaleString();
}

function renderSelectedSummary() {
  const chosen = allPackages.find((pkg) => pkg.id === selectedPackageId);
  if (!chosen) {
    selectedSummary.hidden = true;
    selectedSummary.innerHTML = "";
    return;
  }

  selectedSummary.hidden = false;
  selectedSummary.innerHTML = `
    <div>
      <strong>Selected Package:</strong> ${chosen.name} (${chosen.duration}) — <span>${formatPrice(chosen.price)}</span>
    </div>
    <button type="button" id="clear-selection" class="clear-btn">Clear</button>
  `;

  document.getElementById("clear-selection").addEventListener("click", () => {
    selectedPackageId = null;
    renderSelectedSummary();
    applyFiltersAndSort();
  });
}

function renderPackages(items) {
  if (!items.length) {
    catalogGrid.innerHTML = "<p class='empty-state'>No matching health packages found. Try another filter or search term.</p>";
    return;
  }

  catalogGrid.innerHTML = items
    .map((pkg) => {
      const isSelected = pkg.id === selectedPackageId;
      return `
        <article class="package-card ${isSelected ? "selected" : ""}">
          <span class="badge">${pkg.category}</span>
          <h2>${pkg.name}</h2>
          <p class="pkg-duration">${pkg.duration}</p>
          <p class="pkg-desc">${pkg.description}</p>
          <div class="pkg-footer">
            <strong class="pkg-price">${formatPrice(pkg.price)}</strong>
            <button type="button" class="btn-primary select-pkg-btn" data-id="${pkg.id}">
              ${isSelected ? "Selected" : "Select Package"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".select-pkg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedPackageId = btn.dataset.id;
      renderSelectedSummary();
      applyFiltersAndSort();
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