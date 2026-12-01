
(function () {

    const key = "screamersCart";
    const itemsContainer = document.getElementById("cartItems");
    const summary = document.getElementById("cartSummary");

    // READ CART
    function readCart() {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (error) {
            return [];
        }
    }

    // SAVE CART
    function saveCart(cart) {
        localStorage.setItem(key, JSON.stringify(cart));
        renderCart();
    }

    // DISPLAY CART
    function renderCart() {

        const cart = readCart();
        itemsContainer.innerHTML = "";

        // EMPTY CART DESIGN
        if (!cart.length) {

            itemsContainer.innerHTML = `
                <div class="cart-empty">

                    <h2>YOUR CART IS EMPTY</h2>

                    <p>
                        The monsters are waiting for snacks.
                    </p>

                    <p>
                        Looks like nothing has escaped
                        the shelves... yet.
                    </p>

                    <a href="shop.html" class="shop-link">
                        Return to the Shop
                    </a>

                    <p class="empty-decoration">
                        ☠
                    </p>

                </div>
            `;

            summary.innerHTML = "";
            return;
        }

        let total = 0;

        cart.forEach((item, index) => {

            const lineTotal = item.price * item.quantity;
            total += lineTotal;

            const row = document.createElement("div");
            row.className = "cart-item";

            const info = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent =
                "$" + item.price.toFixed(2) + " each";

            info.append(name, price);

            const controls = document.createElement("div");

            const quantity = document.createElement("span");
            quantity.textContent = "Qty: " + item.quantity + " ";

            // DECREASE QUANTITY
            const minus = document.createElement("button");
            minus.textContent = "−";
            minus.setAttribute("aria-label", "Decrease quantity");

            minus.addEventListener("click", () => {

                const updated = readCart();

                updated[index].quantity -= 1;

                if (updated[index].quantity <= 0) {
                    updated.splice(index, 1);
                }

                saveCart(updated);
            });

            // INCREASE QUANTITY
            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.setAttribute("aria-label", "Increase quantity");

            plus.addEventListener("click", () => {

                const updated = readCart();
                updated[index].quantity += 1;

                saveCart(updated);
            });

            // REMOVE ITEM
            const remove = document.createElement("button");
            remove.textContent = "Remove";

            remove.addEventListener("click", () => {

                const updated = readCart();
                updated.splice(index, 1);

                saveCart(updated);
            });

            controls.append(quantity, minus, plus, remove);

            const line = document.createElement("strong");
            line.textContent = "$" + lineTotal.toFixed(2);

            row.append(info, controls, line);

            itemsContainer.appendChild(row);

        });

        // CART TOTAL
        summary.innerHTML = `
            <p class="cart-total">
                <strong>Subtotal: $${total.toFixed(2)}</strong>
            </p>
        `;
    }

// CLEAR CART + JUMPSCARE

    document.getElementById("clearCart").addEventListener("click", () => {
    if (readCart().length === 0) return;

    if (confirm("Are you sure you want to clear your cart?")) {
        saveCart([]);
        window.playJumpscare();
    }
});

    // CHECKOUT
    document.getElementById("checkoutButton").addEventListener("click", () => {

        if (!readCart().length) {
            alert("Your cart is empty.");
            return;
        }

        alert(
            "This is a class-project demo cart. " +
            "Connect a secure payment provider to accept real orders."
        );

    });

    // INITIAL DISPLAY
    renderCart();

})();
