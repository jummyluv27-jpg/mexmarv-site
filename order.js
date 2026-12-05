const form = document.getElementById("order-form");
const message = document.getElementById("order-message");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const order = {
    name: document.getElementById("name").value,
    style: document.getElementById("style").value,
    fabric: document.getElementById("fabric").value,
    phone: document.getElementById("phone").value
  };

  try {
    const response = await fetch("http://localhost:3000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });

    if (!response.ok) throw new Error("Request failed");

    message.textContent = "Thank you! We will contact you soon.";
    form.reset();
  } catch (error) {
    message.textContent = "Sorry, something went wrong. Please try again.";
  }
});