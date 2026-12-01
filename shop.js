
(function () {
    const cartKey = "screamersCart";
    const count = document.getElementById("cartCount");
    const dialog = document.getElementById("screamersDescriptionDialog");
    const title = document.getElementById("descriptionTitle");
    const description = document.getElementById("descriptionText");

    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(cartKey)) || [];
        } catch (error) {
            return [];
        }
    }

    function updateCount() {
        if (count) {
            count.textContent = getCart().reduce(
                (sum, item) => sum + item.quantity, 0
            );
        }
    }

    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", () => {
            const cart = getCart();
            const name = button.dataset.name;
            const price = Number(button.dataset.price);
            const existing = cart.find(item => item.name === name);

            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ name, price, quantity: 1 });
            }

            localStorage.setItem(cartKey, JSON.stringify(cart));
            updateCount();

            const oldText = button.textContent;
            button.textContent = "Added!";

            setTimeout(() => {
                button.textContent = oldText;
            }, 1000);
        });
    });

    document.querySelectorAll(".description-button").forEach(button => {
        button.addEventListener("click", () => {
            title.textContent = button.dataset.title;
            description.textContent = button.dataset.description;

            if (typeof dialog.showModal === "function") {
                dialog.showModal();
            } else {
                alert(button.dataset.title + "\n\n" +
                      button.dataset.description);
            }
        });
    });

    const closeButton = document.getElementById("closeDescription");

    if (closeButton) {
        closeButton.addEventListener("click", () => dialog.close());
    }

    updateCount();
})();
