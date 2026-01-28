// loading screen
window.addEventListener("DOMContentLoaded", () => {
  const loading = document.getElementById("app-loading-overlay");
  if (loading) {
    loading.style.display = "flex";
    loading.style.opacity = "1";
    fetchAllRecipes();
    setTimeout(() => {
      loading.style.opacity = "0";
      setTimeout(() => {
        loading.style.display = "none";
      }, 500);
    }, 2000);
  }
});

const areaButtonsContainer = document.querySelector(".meeeeels");
const recipesGrid = document.getElementById("recipes-grid");
const recipesCount = document.getElementById("recipes-count");
const categoriesGrid = document.getElementById("categories-grid");
const searchInput = document.getElementById("search-input");
const mealDetailsSection = document.getElementById("meal-details");
const searchFiltersSection = document.getElementById("search-filters-section");
const mealCategoriesSection = document.getElementById("meal-categories-section",);
const allRecipesSection = document.getElementById("all-recipes-section");
const backToMealsBtn = document.getElementById("back-to-meals-btn");
const productsSection = document.getElementById("products-section");
const foodLogSection = document.getElementById("foodlog-section");
const navLinks = document.querySelectorAll(".nav-link");
const sidebarTitle = document.querySelector("#header h1");
const sidebarSubtitle = document.querySelector("#header p");

getArea();
async function getArea() {
  fetch("https://nutriplan-api.vercel.app/api/meals/areas")
    .then((res) => res.json())
    .then((response) => {
      let box = `<button id="allfood" class="px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all">All Recipes</button>`;
      const areas = response.results || response.areas || [];
      for (let i = 0; i < 10 && areas[i]; i++) {
        const name = areas[i].name || areas[i].area || areas[i];
        box += `<button class="px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all countryBtn" data-area="${name}">${name}</button>`;
      }
      if (areaButtonsContainer) areaButtonsContainer.innerHTML = box;
    });
}

if (areaButtonsContainer) {
  areaButtonsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    areaButtonsContainer.querySelectorAll("button").forEach((b) => {
      b.classList.remove(
        "bg-emerald-600",
        "text-white",
        "hover:bg-emerald-700",
      );
      b.classList.add("bg-gray-100", "text-gray-700", "hover:bg-gray-200");
    });
    btn.classList.remove("bg-gray-100", "text-gray-700", "hover:bg-gray-200");
    btn.classList.add("bg-emerald-600", "text-white", "hover:bg-emerald-700");
    if (btn.id === "allfood") {
      fetchAllRecipes();
      return;
    }
    if (btn.dataset.area) fetchMealsByArea(btn.dataset.area);
  });
}

async function fetchMealsByArea(area) {
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?area=${encodeURIComponent(area)}&page=1&limit=25`,
    );
    const data = await res.json();
    renderMeals(data.results || data.meals || [], area);
  } catch (err) {
    console.error(err);
  }
}

async function fetchAllRecipes() {
  if (recipesGrid) showLoadingState();
  try {
    const res = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/search?q=&page=1&limit=25",
    );
    const data = await res.json();
    renderMeals(data.results || data.meals || []);
  } catch (err) {
    console.error(err);
    if (recipesGrid)
      recipesGrid.innerHTML = `<div class="col-span-4 text-center text-red-500 py-10"><i class="fa-solid fa-exclamation-triangle text-4xl mb-3"></i><p class="font-semibold mb-1">Error loading recipes</p></div>`;
  }
}

function renderMeals(meals, areaLabel, contextLabel) {
  if (!recipesGrid) return;
  if (!meals.length) {
    recipesGrid.innerHTML = `<div class="col-span-4 text-center text-gray-500 py-10"><p class="font-semibold mb-1">No recipes found</p><p class="text-sm">Try another country or adjust your filters.</p></div>`;
    if (recipesCount) recipesCount.textContent = "Showing 0 recipes";
    return;
  }
  recipesGrid.innerHTML = meals
    .map((meal) => {
      const id = meal.id || meal.idMeal || "";
      const name = meal.name || meal.strMeal || "Recipe";
      const thumb = meal.thumbnail || meal.image || meal.strMealThumb || "";
      const category = meal.category || meal.strCategory || "Meal";
      const area = meal.area || meal.strArea || areaLabel || "";
      return `<div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${id}">
      <div class="relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${thumb}" alt="${name}" loading="lazy"/>
        <div class="absolute bottom-3 left-3 flex gap-2">
          <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">${category}</span>
          ${area ? `<span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">${area}</span>` : ""}
        </div>
      </div>
      <div class="p-4">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${name}</h3>
        <p class="text-xs text-gray-600 mb-3 line-clamp-2">Delicious recipe to try!</p>
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${category}</span>
          ${area ? `<span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>${area}</span>` : ""}
        </div>
      </div>
    </div>`;
    })
    .join("");
  if (recipesCount)
    recipesCount.textContent = `Showing ${meals.length} recipes${contextLabel ? " for " + contextLabel : areaLabel ? " for " + areaLabel : ""}`;
}

getCategory();
async function getCategory() {
  const icons = {
    Beef: "fa-drumstick-bite",
    Chicken: "fa-drumstick-bite",
    Dessert: "fa-cake-candles",
    Lamb: "fa-drumstick-bite",
    Pasta: "fa-bowl-food",
    Pork: "fa-bacon",
    Seafood: "fa-fish",
    Side: "fa-bowl-rice",
    Starter: "fa-utensils",
    Vegan: "fa-seedling",
    Vegetarian: "fa-leaf",
    Breakfast: "fa-mug-hot",
    Miscellaneous: "fa-utensils",
  };
  const colors = {
    Beef: {
      bg: "bg-red-50",
      iconColor: "#ef4444",
      hover: "hover:border-red-300",
    },
    Chicken: {
      bg: "bg-orange-50",
      iconColor: "#f97316",
      hover: "hover:border-orange-300",
    },
    Dessert: {
      bg: "bg-pink-50",
      iconColor: "#ec4899",
      hover: "hover:border-pink-300",
    },
    Lamb: {
      bg: "bg-orange-50",
      iconColor: "#ea580c",
      hover: "hover:border-orange-300",
    },
    Pasta: {
      bg: "bg-yellow-50",
      iconColor: "#eab308",
      hover: "hover:border-yellow-300",
    },
    Pork: {
      bg: "bg-red-50",
      iconColor: "#dc2626",
      hover: "hover:border-red-300",
    },
    Seafood: {
      bg: "bg-blue-50",
      iconColor: "#3b82f6",
      hover: "hover:border-blue-300",
    },
    Side: {
      bg: "bg-green-50",
      iconColor: "#22c55e",
      hover: "hover:border-green-300",
    },
    Starter: {
      bg: "bg-blue-50",
      iconColor: "#2563eb",
      hover: "hover:border-blue-300",
    },
    Vegan: {
      bg: "bg-green-50",
      iconColor: "#16a34a",
      hover: "hover:border-green-300",
    },
    Vegetarian: {
      bg: "bg-green-50",
      iconColor: "#22c55e",
      hover: "hover:border-green-300",
    },
    Breakfast: {
      bg: "bg-purple-50",
      iconColor: "#a855f7",
      hover: "hover:border-purple-300",
    },
    Miscellaneous: {
      bg: "bg-gray-50",
      iconColor: "#6b7280",
      hover: "hover:border-gray-300",
    },
    Goat: {
      bg: "bg-indigo-50",
      iconColor: "#6366f1",
      hover: "hover:border-indigo-300",
    },
  };
  const defColor = {
    bg: "bg-gray-50",
    iconColor: "#6b7280",
    hover: "hover:border-gray-300",
  };

  fetch("https://nutriplan-api.vercel.app/api/meals/categories")
    .then((res) => res.json())
    .then((response) => {
      let box = "";
      for (let i = 0; i < 12 && response.results?.[i]; i++) {
        const cat = response.results[i].name;
        const c = colors[cat] || defColor;
        box += `<div class="category-card ${c.bg} rounded-2xl p-4 border border-gray-200 ${c.hover} hover:shadow-lg cursor-pointer transition-all group" data-category="${cat}">
          <div class="flex items-center gap-3">
            <div class="text-white w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-md" style="background-color: ${c.iconColor}">
              <i class="fa-solid ${icons[cat] || "fa-utensils"} text-lg"></i>
            </div>
            <h3 class="text-base font-bold text-gray-900">${cat}</h3>
          </div>
        </div>`;
      }
      const container = document.getElementById("categories-grid");
      if (container) container.innerHTML = box;
    });
}

if (categoriesGrid) {
  categoriesGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-category]");
    if (card?.dataset.category) fetchMealsByCategory(card.dataset.category);
  });
}

async function fetchMealsByCategory(category) {
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?category=${encodeURIComponent(category)}&page=1&limit=25`,
    );
    const data = await res.json();
    renderMeals(data.results || data.meals || [], undefined, category);
  } catch (err) {
    console.error(err);
  }
}

function showLoadingState() {
  recipesGrid.innerHTML = `<div class="col-span-4 text-center text-gray-500 py-10"><div class="flex flex-col items-center justify-center"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div><p class="font-semibold mb-1">Searching recipes...</p><p class="text-sm">Please wait</p></div></div>`;
}

async function searchMeals(txt) {
  showLoadingState();
  if (!txt?.trim()) {
    fetchAllRecipes();
    return;
  }
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/search?q=${encodeURIComponent(txt.trim())}&page=1&limit=25`,
    );
    const data = await res.json();
    const meals = data.results || data.meals || [];
    renderMeals(meals, undefined, `"${txt}"`);
    if (!meals.length && recipesCount)
      recipesCount.textContent = `No recipes found for "${txt}"`;
    else
      document
        .getElementById("all-recipes-section")
        ?.scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    console.error(err);
    recipesGrid.innerHTML = `<div class="col-span-4 text-center text-red-500 py-10"><i class="fa-solid fa-exclamation-triangle text-4xl mb-3"></i><p class="font-semibold mb-1">Error searching recipes</p></div>`;
  }
}

if (searchInput) {
  let timeout;
  searchInput.addEventListener("input", (e) => {
    clearTimeout(timeout);
    timeout = setTimeout(
      () =>
        e.target.value.trim() ? searchMeals(e.target.value) : fetchAllRecipes(),
      500,
    );
  });
}

if (recipesGrid) {
  recipesGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".recipe-card");
    if (card?.dataset.mealId) fetchAndShowMealDetails(card.dataset.mealId);
  });
}

if (backToMealsBtn) backToMealsBtn.addEventListener("click", closeMealDetails);

function closeMealDetails() {
  mealDetailsSection?.classList.add("hidden");
  searchFiltersSection?.classList.remove("hidden");
  mealCategoriesSection?.classList.remove("hidden");
  allRecipesSection?.classList.remove("hidden");
  allRecipesSection?.scrollIntoView({ behavior: "smooth" });
}

async function fetchAndShowMealDetails(id) {
  searchFiltersSection?.classList.add("hidden");
  mealCategoriesSection?.classList.add("hidden");
  allRecipesSection?.classList.add("hidden");
  if (mealDetailsSection) {
    mealDetailsSection.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    try {
      const res = await fetch(
        `https://nutriplan-api.vercel.app/api/meals/${id}`,
      );
      const data = await res.json();
      const meal = data.result || data.meal || data;
      if (meal) renderMealDetails(meal);
    } catch (err) {
      console.error(err);
    }
  }
}

function renderMealDetails(meal) {
  if (!mealDetailsSection) return;
  const img = mealDetailsSection.querySelector("img");
  const title = mealDetailsSection.querySelector("h1");
  const tagsBox = mealDetailsSection.querySelector(
    ".absolute.bottom-0 .flex.items-center.gap-3.mb-3",
  );

  if (img) img.src = meal.thumbnail || meal.image || "";
  if (title) title.textContent = meal.name || meal.title || "Untitled Meal";

  if (tagsBox) {
    tagsBox.innerHTML = "";
    const tags = [];
    if (meal.category)
      tags.push({ text: meal.category, color: "bg-emerald-500" });
    if (meal.area) tags.push({ text: meal.area, color: "bg-blue-500" });
    meal.tags?.forEach((t) => tags.push({ text: t, color: "bg-purple-500" }));
    tags.forEach((t) => {
      const span = document.createElement("span");
      span.className = `px-3 py-1 ${t.color} text-white text-sm font-semibold rounded-full`;
      span.textContent = t.text;
      tagsBox.appendChild(span);
    });
  }

  // ingredients
  const ingHeader = Array.from(mealDetailsSection.querySelectorAll("h2")).find(
    (h) => h.textContent.includes("Ingredients"),
  );
  if (ingHeader) {
    const countSpan = ingHeader.querySelector("span");
    if (countSpan && meal.ingredients)
      countSpan.textContent = `${meal.ingredients.length} items`;
    const ingBox = ingHeader.nextElementSibling;
    if (ingBox) {
      ingBox.innerHTML = meal.ingredients?.length
        ? meal.ingredients
            .map(
              (i) =>
                `<div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors"><input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"/><span class="text-gray-700"><span class="font-medium text-gray-900">${i.measure}</span> ${i.ingredient}</span></div>`,
            )
            .join("")
        : '<p class="text-gray-500 italic p-3">No ingredients listed.</p>';
    }
  }

  // instructions
  const instHeader = Array.from(mealDetailsSection.querySelectorAll("h2")).find(
    (h) => h.textContent.includes("Instructions"),
  );
  if (instHeader) {
    const instBox = instHeader.nextElementSibling;
    if (instBox) {
      instBox.innerHTML = meal.instructions?.length
        ? meal.instructions
            .map(
              (s, i) =>
                `<div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"><div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${i + 1}</div><p class="text-gray-700 leading-relaxed pt-2">${s}</p></div>`,
            )
            .join("")
        : '<p class="text-gray-500 italic p-4">No instructions available.</p>';
    }
  }

  // video
  const iframe = mealDetailsSection.querySelector("iframe");
  if (iframe) {
    if (meal.youtube) {
      const vid = meal.youtube.split("v=")[1]?.split("&")[0];
      if (vid) {
        iframe.src = `https://www.youtube.com/embed/${vid}`;
        iframe.parentElement.style.display = "block";
      }
    } else iframe.parentElement.style.display = "none";
  }

  fetchNutrition(meal);
}

async function fetchNutrition(meal) {
  const box = document.getElementById("nutrition-facts-container");
  if (!box) return;
  box.innerHTML = `<div class="animate-pulse space-y-4 py-4"><div class="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div><div class="h-10 bg-gray-200 rounded-xl mb-4"></div><div class="space-y-2"><div class="h-4 bg-gray-200 rounded"></div><div class="h-4 bg-gray-200 rounded"></div></div></div>`;
  try {
    const ingList =
      meal.ingredients?.map((i) => `${i.measure} ${i.ingredient}`) || [];
    if (!ingList.length) {
      box.innerHTML =
        '<p class="text-gray-500 text-center py-4">No ingredients to analyze.</p>';
      return;
    }
    const res = await fetch(
      "https://nutriplan-api.vercel.app/api/nutrition/analyze",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: ingList }),
      },
    );
    const data = await res.json();
    renderNutrition(data, box);
  } catch (err) {
    console.error(err);
    box.innerHTML = `<div class="text-center py-4"><p class="text-gray-500">Nutrition data unavailable</p></div>`;
  }
}

function renderNutrition(data, box) {
  const cal = Math.round(data.calories || data.energy || 0);
  const prot = Math.round(
    data.protein || data.totalNutrients?.PROCNT?.quantity || 0,
  );
  const carb = Math.round(
    data.carbs || data.totalNutrients?.CHOCDF?.quantity || 0,
  );
  const fat = Math.round(data.fat || data.totalNutrients?.FAT?.quantity || 0);
  box.innerHTML = `<p class="text-sm text-gray-500 mb-4">Estimated per recipe (approx.)</p>
    <div class="text-center py-4 mb-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl"><p class="text-sm text-gray-600">Total Calories</p><p class="text-4xl font-bold text-emerald-600">${cal}</p></div>
    <div class="space-y-4">
      <div class="flex items-center justify-between"><div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-emerald-500"></div><span class="text-gray-700">Protein</span></div><span class="font-bold text-gray-900">${prot}g</span></div>
      <div class="w-full bg-gray-100 rounded-full h-2"><div class="bg-emerald-500 h-2 rounded-full" style="width: ${Math.min(prot, 100)}%"></div></div>
      <div class="flex items-center justify-between"><div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-blue-500"></div><span class="text-gray-700">Carbs</span></div><span class="font-bold text-gray-900">${carb}g</span></div>
      <div class="w-full bg-gray-100 rounded-full h-2"><div class="bg-blue-500 h-2 rounded-full" style="width: ${Math.min(carb / 3, 100)}%"></div></div>
      <div class="flex items-center justify-between"><div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-purple-500"></div><span class="text-gray-700">Fat</span></div><span class="font-bold text-gray-900">${fat}g</span></div>
      <div class="w-full bg-gray-100 rounded-full h-2"><div class="bg-purple-500 h-2 rounded-full" style="width: ${Math.min(fat, 100)}%"></div></div>
    </div>`;
}

function navigateTo(section) {
  navLinks.forEach((l) => {
    l.classList.remove("bg-emerald-50", "text-emerald-700", "font-semibold");
    l.classList.add("text-gray-600", "hover:bg-gray-50");
    l.querySelector("span")?.classList.remove("font-semibold");
    l.querySelector("span")?.classList.add("font-medium");
  });
  navLinks.forEach((link) => {
    const txt = link.textContent.trim();
    if (
      (section === "meals" && txt.includes("Meals")) ||
      (section === "products" && txt.includes("Product Scanner")) ||
      (section === "foodlog" && txt.includes("Food Log"))
    ) {
      link.classList.remove("text-gray-600", "hover:bg-gray-50");
      link.classList.add("bg-emerald-50", "text-emerald-700");
      link.querySelector("span")?.classList.remove("font-medium");
      link.querySelector("span")?.classList.add("font-semibold");
    }
  });
  if (section === "meals") {
    showMealsSection();
    updateHeader(
      "Meals & Recipes",
      "Discover delicious and nutritious recipes tailored for you",
    );
  } else if (section === "products") {
    showProductsSection();
    updateHeader(
      "Product Scanner",
      "Scan barcodes or search for branded food products",
    );
  } else if (section === "foodlog") {
    showFoodLogSection();
    updateHeader("Food Log", "Track your daily nutrition intake");
  }
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const txt = link.textContent.trim();
    if (txt.includes("Meals")) {
      window.location.hash = "meals";
    } else if (txt.includes("Product Scanner")) {
      window.location.hash = "products";
    } else if (txt.includes("Food Log")) {
      window.location.hash = "foodlog";
    }
  });
});

window.addEventListener("hashchange", () => {
  const hash = window.location.hash.replace("#", "") || "meals";
  navigateTo(hash);
});

window.addEventListener("load", () => {
  const hash = window.location.hash.replace("#", "") || "meals";
  navigateTo(hash);
});

function updateHeader(t, s) {
  if (sidebarTitle) sidebarTitle.textContent = t;
  if (sidebarSubtitle) sidebarSubtitle.textContent = s;
}
function showMealsSection() {
  searchFiltersSection?.classList.remove("hidden");
  mealCategoriesSection?.classList.remove("hidden");
  allRecipesSection?.classList.remove("hidden");
  mealDetailsSection?.classList.add("hidden");
  productsSection?.classList.add("hidden");
  foodLogSection?.classList.add("hidden");
}
function showProductsSection() {
  searchFiltersSection?.classList.add("hidden");
  mealCategoriesSection?.classList.add("hidden");
  allRecipesSection?.classList.add("hidden");
  mealDetailsSection?.classList.add("hidden");
  foodLogSection?.classList.add("hidden");
  productsSection?.classList.remove("hidden");
}
function showFoodLogSection() {
  searchFiltersSection?.classList.add("hidden");
  mealCategoriesSection?.classList.add("hidden");
  allRecipesSection?.classList.add("hidden");
  mealDetailsSection?.classList.add("hidden");
  productsSection?.classList.add("hidden");
  foodLogSection?.classList.remove("hidden");
}

const productSearchInput = document.getElementById("product-search-input");
const searchProductBtn = document.getElementById("search-product-btn");
const barcodeInput = document.getElementById("barcode-input");
const lookupBarcodeBtn = document.getElementById("lookup-barcode-btn");
const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");

if (searchProductBtn)
  searchProductBtn.addEventListener("click", () => {
    if (productSearchInput) searchProducts(productSearchInput.value);
  });
if (productSearchInput)
  productSearchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchProducts(productSearchInput.value);
  });
if (lookupBarcodeBtn)
  lookupBarcodeBtn.addEventListener("click", () => {
    if (barcodeInput) searchByBarcode(barcodeInput.value);
  });
if (barcodeInput)
  barcodeInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchByBarcode(barcodeInput.value);
  });

async function searchProducts(txt) {
  if (!txt?.trim()) return;
  showProductLoading();
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/products/search?q=${encodeURIComponent(txt.trim())}&page=1&limit=24`,
    );
    const data = await res.json();
    const products = data.results || data.products || [];
    renderProducts(products);
    if (productsCount)
      productsCount.textContent = `Found ${products.length} products for "${txt}"`;
  } catch (err) {
    console.error(err);
    if (productsGrid)
      productsGrid.innerHTML =
        '<p class="col-span-4 text-center text-red-500">Error searching products.</p>';
  }
}

async function searchByBarcode(code) {
  if (!code?.trim()) return;
  showProductLoading();
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${encodeURIComponent(code.trim())}`,
    );
    if (res.status === 404) {
      if (productsGrid)
        productsGrid.innerHTML =
          '<p class="col-span-4 text-center text-gray-500">Product not found.</p>';
      return;
    }
    const data = await res.json();
    const product = data.product || data.result || data;
    if (product) {
      renderProducts([product]);
      if (productsCount)
        productsCount.textContent = `Found product for barcode "${code}"`;
    }
  } catch (err) {
    console.error(err);
    if (productsGrid)
      productsGrid.innerHTML =
        '<p class="col-span-4 text-center text-red-500">Error looking up barcode.</p>';
  }
}

function showProductLoading() {
  if (productsGrid)
    productsGrid.innerHTML = `<div class="col-span-4 text-center py-12"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div><p class="text-gray-500">Searching products...</p></div>`;
}

const productCategoriesContainer =
  document.getElementById("product-categories");
if (productCategoriesContainer) {
  productCategoriesContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".product-category-btn");
    if (btn?.dataset.category) searchProductsByCategory(btn.dataset.category);
  });
}

fetchProductCategories();
async function fetchProductCategories() {
  if (!productCategoriesContainer) return;
  try {
    const res = await fetch(
      "https://nutriplan-api.vercel.app/api/products/categories",
    );
    const data = await res.json();
    const all = data.results || data.categories || [];
    const targets = [
      "Breakfasts",
      "Beverages",
      "Snacks",
      "Dairies",
      "Fruits based foods",
      "Vegetables based foods",
      "Breads",
      "Meats",
      "Frozen foods",
      "Sauces",
    ];
    let display = targets
      .map((t) => all.find((c) => c.name.toLowerCase() === t.toLowerCase()))
      .filter(Boolean);
    if (display.length < 10)
      all.slice(0, 15).forEach((c) => {
        if (!display.find((d) => d.id === c.id) && display.length < 10)
          display.push(c);
      });
    const colors = [
      { bg: "bg-emerald-100", txt: "text-emerald-700" },
      { bg: "bg-blue-100", txt: "text-blue-700" },
      { bg: "bg-amber-100", txt: "text-amber-700" },
      { bg: "bg-purple-100", txt: "text-purple-700" },
      { bg: "bg-rose-100", txt: "text-rose-700" },
      { bg: "bg-indigo-100", txt: "text-indigo-700" },
      { bg: "bg-orange-100", txt: "text-orange-700" },
      { bg: "bg-cyan-100", txt: "text-cyan-700" },
      { bg: "bg-lime-100", txt: "text-lime-700" },
      { bg: "bg-fuchsia-100", txt: "text-fuchsia-700" },
    ];
    const icons = {
      breakfasts: "fa-mug-hot",
      beverages: "fa-glass-water",
      snacks: "fa-cookie",
      dairies: "fa-cheese",
      "fruits based foods": "fa-apple-whole",
      "vegetables based foods": "fa-carrot",
      breads: "fa-bread-slice",
      meats: "fa-drumstick-bite",
      "frozen foods": "fa-snowflake",
      sauces: "fa-bottle-droplet",
    };
    productCategoriesContainer.innerHTML = display
      .slice(0, 10)
      .map((cat, i) => {
        const c = colors[i % colors.length];
        return `<button class="product-category-btn px-4 py-2 ${c.bg} ${c.txt} rounded-lg text-sm font-medium whitespace-nowrap hover:opacity-80 transition-all" data-category="${cat.name}"><i class="fa-solid ${icons[cat.name.toLowerCase()] || "fa-tag"} mr-1.5"></i>${cat.name}</button>`;
      })
      .join("");
  } catch (err) {
    console.error(err);
  }
}

async function searchProductsByCategory(cat) {
  showProductLoading();
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/products/category/${encodeURIComponent(cat)}`,
    );
    const data = await res.json();
    renderProducts(data.results || data.products || []);
    if (productsCount)
      productsCount.textContent = `Found ${(data.results || data.products || []).length} products in "${cat}"`;
  } catch (err) {
    console.error(err);
    if (productsGrid)
      productsGrid.innerHTML =
        '<p class="col-span-4 text-center text-red-500">Error loading category.</p>';
  }
}

function renderProducts(products) {
  if (!productsGrid) return;
  if (!products.length) {
    productsGrid.innerHTML =
      '<p class="col-span-4 text-center text-gray-500 py-10">No products found.</p>';
    return;
  }
  productsGrid.innerHTML = products
    .map((p) => {
      const name = p.product_name || p.name || "Unknown";
      const brands = p.brands || "";
      const img =
        p.image_url ||
        p.image_front_url ||
        p.image ||
        "https://via.placeholder.com/150?text=No+Image";
      const qty = p.quantity || p.serving_size || "";
      const n = p.nutriments || {};
      const energy = n["energy-kcal_100g"] || n["energy-kcal"] || 0;
      const prot = n.protein_100g || n.protein || 0;
      const carb = n.carbohydrates_100g || n.carbohydrates || 0;
      const fat = n.fat_100g || n.fat || 0;
      const sugar = n.sugars_100g || n.sugars || 0;
      const ns = (
        p.nutriscore_grade ||
        p.nutrition_grades ||
        "?"
      ).toLowerCase();
      const nova = p.nova_group || "?";
      const nsColor =
        ns === "a"
          ? "bg-green-600"
          : ns === "b"
            ? "bg-lime-500"
            : ns === "c"
              ? "bg-yellow-500"
              : ns === "d"
                ? "bg-orange-500"
                : ns === "e"
                  ? "bg-red-500"
                  : "bg-gray-500";
      const novaColor =
        nova == 1
          ? "bg-green-500"
          : nova == 2
            ? "bg-yellow-400"
            : nova == 3
              ? "bg-orange-500"
              : nova == 4
                ? "bg-red-600"
                : "bg-gray-500";
      return `<div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group">
      <div class="relative h-48 bg-gray-50 flex items-center justify-center overflow-hidden p-4">
        <img class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" src="${img}" alt="${name}" loading="lazy"/>
        <div class="absolute top-2 left-2 ${nsColor} text-white text-xs font-bold px-2 py-1 rounded uppercase shadow-sm">Nutri-Score ${ns.toUpperCase()}</div>
        <div class="absolute top-2 right-2 ${novaColor} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-sm">${nova}</div>
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${brands}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 h-10 group-hover:text-emerald-600 transition-colors">${name}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3"><span><i class="fa-solid fa-weight-scale mr-1"></i>${qty}</span><span><i class="fa-solid fa-fire mr-1"></i>${Math.round(energy)} kcal/100g</span></div>
        <div class="grid grid-cols-4 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">${Math.round(prot)}g</p><p class="text-[10px] text-gray-500">Prot</p></div>
          <div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">${Math.round(carb)}g</p><p class="text-[10px] text-gray-500">Carbs</p></div>
          <div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">${Math.round(fat)}g</p><p class="text-[10px] text-gray-500">Fat</p></div>
          <div class="bg-orange-50 rounded p-1.5"><p class="text-xs font-bold text-orange-700">${Math.round(sugar)}g</p><p class="text-[10px] text-gray-500">Sugar</p></div>
        </div>
      </div>
    </div>`;
    })
    .join("");
}
