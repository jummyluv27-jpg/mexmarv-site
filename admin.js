const keyInput = document.getElementById("key");
const loadButton = document.getElementById("load");
const status = document.getElementById("status");
const results = document.getElementById("results");

function cell(row, text) {
  const td = document.createElement("td");
  td.textContent = text;
  row.appendChild(td);
  return td;
}

function describe(order) {
  if (Array.isArray(order.items)) {
    return order.items
      .map(function (i) { return i.fabric + " x " + i.quantity; })
      .join(", ");
  }
  return [order.style, order.fabric].filter(Boolean).join(" / ");
}

async function loadOrders() {
  status.textContent = "Loading... the first load can take up to a minute.";
  results.textContent = "";

  try {
    const response = await fetch(API_URL + "/orders", {
      headers: { "x-admin-key": keyInput.value }
    });

    if (response.status === 401) {
      status.textContent = "Wrong password.";
      return;
    }
    if (!response.ok) throw new Error("Request failed");

    const orders = await response.json();
    status.textContent = orders.length + " order(s), newest first.";

    const table = document.createElement("table");
    const head = document.createElement("tr");
    ["Date", "Name", "Phone", "Order", "Total"].forEach(function (title) {
      const th = document.createElement("th");
      th.textContent = title;
      head.appendChild(th);
    });
    table.appendChild(head);

    orders.forEach(function (order) {
      const row = document.createElement("tr");
      cell(row, new Date(order.date).toLocaleString());
      cell(row, order.name);

      const phoneCell = cell(row, order.phone);
      if (/^[+0-9 ]+$/.test(order.phone)) {
        phoneCell.textContent = "";
        const link = document.createElement("a");
        link.href = "tel:" + order.phone.replace(/ /g, "");
        link.textContent = order.phone;
        phoneCell.appendChild(link);
      }

      cell(row, describe(order));
      cell(row, order.total ? "N" + order.total.toLocaleString() : "");
      table.appendChild(row);
    });

    results.appendChild(table);
  } catch (error) {
    status.textContent = "Could not load orders. Please try again.";
  }
}

loadButton.addEventListener("click", loadOrders);
keyInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") loadOrders();
});