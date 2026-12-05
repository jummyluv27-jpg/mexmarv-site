let cart = JSON.parse(localStorage.getItem("cart")) || [];
const countDisplay = document.getElementById("cart-count");
const list = document.getElementById("fabric-list");

countDisplay.textContent = cart.length;

function addToCart(name, button) {
  cart.push(name);
  localStorage.setItem("cart", JSON.stringify(cart));
  countDisplay.textContent = cart.length;
  button.textContent = "Added ✓";
}

async function loadFabrics() {
  try {
    const response = await fetch("http://localhost:3000/fabrics");
    if (!response.ok) throw new Error("Request failed");
    const fabrics = await response.json();

    fabrics.forEach(function (fabric) {
      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("h3");
      title.textContent = fabric.name;

      const price = document.createElement("p");
      price.textContent = "₦" + fabric.price.toLocaleString() + " per yard";

      const button = document.createElement("button");
      button.textContent = "Add to cart";
      button.addEventListener("click", function () {
        addToCart(fabric.name, button);
      });

      card.appendChild(title);
      card.appendChild(price);
      card.appendChild(button);
      list.appendChild(card);
    });
  } catch (error) {
    list.textContent = "Sorry, we could not load the fabrics. Please try again.";
  }
}

loadFabrics();