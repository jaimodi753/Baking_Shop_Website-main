
const app = new BakeryApp();

// Navigation

function connectButton(id, action) {
    const button = document.getElementById(id);

    if (button) {
        button.addEventListener("click", action);
    }
}

connectButton("brandLink", function (event) {
    event.preventDefault();
    app.switchRole(false);
    app.go("home");
});

connectButton("requestsButton", function () {
    app.switchRole(false);
    app.go("orders");
});

connectButton("staffButton", function () {
    app.switchRole(true);
});

connectButton("textSizeButton", function () {
    document.body.classList.toggle("large");
});

connectButton("staffOrdersButton", function () {
    app.go("staff");
});

connectButton("productionButton", function () {
    app.go("prep");
});


// Homepage

app.views.home = function () {
    return `
        <section class="hero">

            <div class="hero-content">

                <h1>Custom Cakes</h1>

                <p>
                    Choose your cake size, flavors and
                    decorations for your next celebration.
                </p>

                <div class="actions">

                    <button class="primary" data-action="order">
                        Order a Cake
                    </button>

                </div>

            </div>

        </section>

    
    `;
};


// Order button

document.getElementById("app")
    .addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) {
            return;
        }

        if (button.dataset.action === "order") {
            app.resume();
        }

    });


// Synchronize orders

window.addEventListener("storage", function (event) {

    if (event.key !== "bings-weblab-orders") {
        return;
    }

    try {

        const updated = JSON.parse(event.newValue || "[]");

        if (Array.isArray(updated)) {
            app.state.orders = updated;
            app.render();
        }

    } catch (error) {
        console.error(error);
    }

});


// Load website

if (location.hash === "#owner") {
    app.switchRole(true);
} else {
    app.render();
}
