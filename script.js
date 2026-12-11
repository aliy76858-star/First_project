// =====================================
// 1. PRODUCT DATABASE
// =====================================

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Electronics",
        price: 4500,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "Electronics",
        price: 6500,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 3,
        name: "Running Shoes",
        category: "Fashion",
        price: 5500,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 4,
        name: "Casual Backpack",
        category: "Accessories",
        price: 3200,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
    },
    {
        id: 5,
        name: "Classic Sunglasses",
        category: "Accessories",
        price: 1800,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    },
    {
        id: 6,
        name: "Premium T-Shirt",
        category: "Fashion",
        price: 2200,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
    },
    {
        id: 7,
        name: "Digital Camera",
        category: "Electronics",
        price: 18000,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
    },
    {
        id: 8,
        name: "Leather Wallet",
        category: "Accessories",
        price: 2500,
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500"
    }
];


// =====================================
// 2. SELECT HTML ELEMENTS
// =====================================

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const cartBtn = document.getElementById("cartBtn");
const closeCart = document.getElementById("closeCart");
const cartPanel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");

const subtotalElement = document.getElementById("subtotal");
const shippingElement = document.getElementById("shipping");
const totalElement = document.getElementById("total");

const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutModal = document.getElementById("checkoutModal");
const checkoutForm = document.getElementById("checkoutForm");
const closeModal = document.getElementById("closeModal");

const toast = document.getElementById("toast");


// =====================================
// 3. LOAD CART FROM LOCAL STORAGE
// =====================================

let cart = [];

try {
    const savedCart = JSON.parse(
        localStorage.getItem("shopeaseCart")
    );

    if (Array.isArray(savedCart)) {
        cart = savedCart.filter(item =>
            products.some(product => product.id === item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );
    }
} catch (error) {
    cart = [];
}


// =====================================
// 4. DISPLAY PRODUCTS
// =====================================

function displayProducts(productList) {

    productGrid.innerHTML = "";

    if (productList.length === 0) {
        productGrid.innerHTML =
            `<p class="no-products">No products found.</p>`;
        return;
    }

    productList.forEach(product => {

        const card = document.createElement("article");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}"
                 alt="${product.name}"
                 loading="lazy">

            <div class="product-info">
                <span class="product-category">
                    ${product.category}
                </span>

                <h3>${product.name}</h3>

                <p class="product-price">
                    Rs. ${product.price.toLocaleString("en-PK")}
                </p>

                <button class="add-btn"
                        data-id="${product.id}">
                    Add to Cart +
                </button>
            </div>
        `;

        productGrid.appendChild(card);
    });
}


// =====================================
// 5. SEARCH AND CATEGORY FILTER
// =====================================

function filterProducts() {

    const searchText = searchInput.value
        .toLowerCase()
        .trim();

    const selectedCategory = categoryFilter.value;

    const filteredProducts = products.filter(product => {

        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}

searchInput.addEventListener("input", filterProducts);

categoryFilter.addEventListener("change", filterProducts);


// =====================================
// 6. ADD PRODUCT TO CART
// =====================================

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".add-btn");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart();
    showToast("Product added to cart!");
});


// =====================================
// 7. SAVE CART
// =====================================

function saveCart() {

    localStorage.setItem(
        "shopeaseCart",
        JSON.stringify(cart)
    );

    updateCart();
}


// =====================================
// 8. DISPLAY CART
// =====================================

function updateCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">
                Your cart is empty. Start shopping!
            </p>
        `;
    }

    cart.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );

        if (!product) return;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <img src="${product.image}" alt="${product.name}">

            <div class="cart-item-info">

                <h4>${product.name}</h4>

                <p>
                    Rs. ${(product.price * item.quantity)
                        .toLocaleString("en-PK")}
                </p>

                <div class="quantity-controls">

                    <button data-action="decrease"
                            data-id="${product.id}">−</button>

                    <span>${item.quantity}</span>

                    <button data-action="increase"
                            data-id="${product.id}">+</button>

                </div>

            </div>

            <button class="remove-btn"
                    data-action="remove"
                    data-id="${product.id}">
                ✕
            </button>
        `;

        cartItems.appendChild(cartItem);
    });

    // Total number of individual products
    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    cartCount.textContent = totalQuantity;

    // Calculate subtotal
    const subtotal = cart.reduce((sum, item) => {

        const product = products.find(
            p => p.id === item.id
        );

        return sum + product.price * item.quantity;

    }, 0);

    // Shipping is free for orders of Rs. 5000 or more
    const shipping = subtotal === 0 || subtotal >= 5000
        ? 0 : 200;

    const total = subtotal + shipping;

    subtotalElement.textContent =
        "Rs. " + subtotal.toLocaleString("en-PK");

    shippingElement.textContent =
        "Rs. " + shipping.toLocaleString("en-PK");

    totalElement.textContent =
        "Rs. " + total.toLocaleString("en-PK");

    checkoutBtn.disabled = cart.length === 0;

    checkoutBtn.style.opacity =
        cart.length === 0 ? "0.5" : "1";
}


// =====================================
// 9. INCREASE, DECREASE AND REMOVE
// =====================================

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);
    const action = button.dataset.action;

    const item = cart.find(
        p => p.id === productId
    );

    if (!item) return;

    if (action === "increase") {
        item.quantity++;
    }

    if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(p => p.id !== productId);
        }
    }

    if (action === "remove") {
        cart = cart.filter(p => p.id !== productId);
        showToast("Product removed from cart.");
    }

    saveCart();
});


// =====================================
// 10. OPEN AND CLOSE CART
// =====================================

function openCart() {
    cartPanel.classList.add("active");
    overlay.classList.add("active");
}

function hideCart() {
    cartPanel.classList.remove("active");
    overlay.classList.remove("active");
}

cartBtn.addEventListener("click", openCart);
closeCart.addEventListener("click", hideCart);
overlay.addEventListener("click", hideCart);


// =====================================
// 11. CHECKOUT
// =====================================

checkoutBtn.addEventListener("click", function() {

    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    hideCart();
    checkoutModal.classList.add("active");
});

closeModal.addEventListener("click", function() {
    checkoutModal.classList.remove("active");
});

checkoutModal.addEventListener("click", function(event) {
    if (event.target === checkoutModal) {
        checkoutModal.classList.remove("active");
    }
});


// =====================================
// 12. PLACE ORDER
// =====================================

checkoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) {
        showToast("Your cart is empty!");
        checkoutModal.classList.remove("active");
        return;
    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerEmail =
        document.getElementById("customerEmail").value.trim();

    const customerAddress =
        document.getElementById("customerAddress").value.trim();

    if (!customerName || !customerEmail || !customerAddress) {
        showToast("Please complete all fields.");
        return;
    }

    const orderNumber = "SE" + Date.now().toString().slice(-7);

    checkoutModal.classList.remove("active");

    showToast(
        "Order " + orderNumber + " placed successfully!"
    );

    // Clear shopping cart after successful demo order
    cart = [];

    saveCart();

    checkoutForm.reset();
});


// =====================================
// 13. TOAST NOTIFICATION
// =====================================

let toastTimer;

function showToast(message) {

    clearTimeout(toastTimer);

    toast.textContent = message;

    toast.classList.add("show");

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// =====================================
// 14. INITIALIZE WEBSITE
// =====================================

displayProducts(products);

updateCart();