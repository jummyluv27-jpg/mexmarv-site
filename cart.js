const cart = JSON.parse(localStorage.getItem("cart")) || [];
const list = document.getElementById("cart-list");
const clearButton = document.getElementById("clear-cart");
const form = document.getElementById("checkout-form");
const message = document.getElementById("checkout-message");

async function showCart() {
  if (cart.length === 0) {
    list.textContent = "Your cart is empty.";
    clearButton.hidden = true;
    form.hidden = true;
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/fabrics");
    if (!response.ok) throw new Error("Request failed");
    const fabrics = await response.json();

    const counts = {};
    cart.forEach(function (name) {
      counts[name] = (counts[name] || 0) + 1;
    });

    let total = 0;

    for (const name in counts) {
      const fabric = fabrics.find(function (f) {
        return f.name === name;
      });
      if (!fabric) continue;

      const lineTotal = fabric.price * counts[name];
      total = total + lineTotal;

      const item = document.createElement("p");
      item.textContent =
        name + " × " + counts[name] + " = ₦" + lineTotal.toLocaleString();
      list.appendChild(item);
    }

    const totalLine = document.createElement("h3");
    totalLine.textContent = "Total: ₦" + total.toLocaleString();
    list.appendChild(totalLine);
  } catch (error) {
    list.textContent = "Sorry, we could not load your cart. Please try again.";
  }
}

clearButton.addEventListener("click", function () {
  localStorage.removeItem("cart");
  location.reload();
});

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const order = {
    name: document.getElementById("checkout-name").value,
    phone: document.getElementById("checkout-phone").value,
    items: cart
  };

  try {
    const response = await fetch("http://localhost:3000/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });

    if (!response.ok) throw new Error("Request failed");
    const result = await response.json();

    localStorage.removeItem("cart");
    list.textContent = "";
    clearButton.hidden = true;
    form.hidden = true;
    message.textContent =
      "Order placed! Your total is ₦" +
      result.total.toLocaleString() +
      ". We will contact you soon.";
  } catch (error) {
    message.textContent = "Sorry, something went wrong. Please try again.";
  }
});

showCart();