(function () {
  const STORAGE_KEY = "gorras_cart_v4";
  let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  let todosLosProductos = [];

  const $ = (sel) => document.querySelector(sel);
  const cartSidebar = $("#cartSidebar");
  const openCartBtn = $("#openCartBtn");
  const closeCartBtn = $("#closeCartBtn");
  const cartItemsRoot = $("#cartItems");
  const cartTotalEl = $("#cartTotal");
  const emptyCartBtn = $("#emptyCartBtn");
  const checkoutBtn = $("#checkoutBtn");
  const buscador = $("#buscador");

  // ================================
  // 🔹 Funciones del Carrito
  // ================================
  function addToCart(item) {
    const existing = cart.find((c) => c.id === item.id && c.talla === item.talla);
    if (existing) existing.qty += item.qty;
    else cart.push(item);
    save();
  }

  function computeTotal() {
    return cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0);
  }

  function emptyCart() {
    cart = [];
    save();
  }

  function render() {
    const totalCount = cart.reduce((s, i) => s + i.qty, 0);
    const cartCountFloat = document.getElementById("cartCountFloat");
    if (cartCountFloat) cartCountFloat.textContent = totalCount;

    cartItemsRoot.innerHTML = "";

    if (cart.length === 0) {
      cartItemsRoot.innerHTML = '<div class="empty-msg">Tu carrito está vacío.</div>';
      if (cartTotalEl) cartTotalEl.textContent = "0.00";
      return;
    }

    cart.forEach((item) => {
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <img src="${
          item.image.startsWith("http") || item.image.startsWith("img/")
            ? item.image
            : "img/" + item.image
        }" alt="${item.title}" />
        <div class="meta">
          <strong>${item.title}</strong>
          <p>C$${item.price}</p>
          <p>Talla: ${item.talla}</p>
          <div class="qty-controls">
            <button data-id="${item.id}" data-talla="${item.talla}" data-action="dec">-</button>
            <span>${item.qty}</span>
            <button data-id="${item.id}" data-talla="${item.talla}" data-action="inc">+</button>
            <button class="remove-item" data-id="${item.id}" data-talla="${item.talla}">
              🗑 Eliminar
            </button>
          </div>
        </div>
      `;
      cartItemsRoot.appendChild(div);
    });

    if (cartTotalEl) cartTotalEl.textContent = computeTotal().toFixed(2);
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    render();
  }

  // ================================
  // 🔹 WhatsApp y Resumen
  // ================================
  function generarMensajeWhatsApp() {
    let mensaje = "🧢 *Solicitud de productos URBANTIME*\n\n";
    mensaje += "Hola URBANTIME 👋\nMe interesan los siguientes productos:\n\n";

    cart.forEach((item, index) => {
      const subtotal = item.price * item.qty;
      mensaje += `${index + 1}. *${item.title}*\n`;
      mensaje += ` 📦 Cantidad: ${item.qty}\n`;
      mensaje += ` 🎽 Talla: ${item.talla}\n`;
      mensaje += ` 💰 C$${item.price} c/u\n`;
      mensaje += ` ➕ Subtotal: C$${subtotal.toFixed(2)}\n\n`;
    });

    mensaje += `✿ *TOTAL: C$${computeTotal().toFixed(2)}*\n\n`;
    mensaje += "Por favor:\n";
    mensaje += "• Confírmeme disponibilidad\n";
    mensaje += "• Métodos de pago\n";
    mensaje += "• Tiempo de entrega\n\n";
    mensaje += "¡Gracias! 🧢";

    return encodeURIComponent(mensaje);
  }

  function mostrarResumenPedido() {
    let resumen = "🧢 *Resumen del pedido*\n\n";
    cart.forEach((item, i) => {
      const subtotal = item.price * item.qty;
      resumen += `${i + 1}. ${item.title} x${item.qty} = C$${subtotal.toFixed(2)}\n`;
      resumen += ` 🎽 Talla: ${item.talla}\n`;
    });
    resumen += `\n✿ TOTAL: C$${computeTotal().toFixed(2)}\n\n`;
    return resumen;
  }

  // ================================
  // 🔹 Event Listeners
  // ================================
  if (openCartBtn && cartSidebar) {
    openCartBtn.addEventListener("click", () => {
  cartSidebar.classList.remove("hidden"); // 👈 esto quita lo que lo oculta
  cartSidebar.classList.add("visible");   // 👈 esto lo muestra
    });

  }

  if (closeCartBtn && cartSidebar) {
    closeCartBtn.addEventListener("click", () => {
  cartSidebar.classList.remove("visible");
  cartSidebar.classList.add("hidden");
    });

  }

  if (emptyCartBtn) {
    emptyCartBtn.addEventListener("click", () => {
      if (confirm("¿Vaciar carrito?")) emptyCart();
    });
  }

  if (cartItemsRoot) {
    cartItemsRoot.addEventListener("click", (e) => {
      const removeBtn = e.target.closest(".remove-item");
      if (removeBtn) {
        const id = removeBtn.dataset.id;
        const talla = removeBtn.dataset.talla;
        cart = cart.filter((p) => !(p.id == id && p.talla === talla));
        save();
        return;
      }

      const btn = e.target.closest("button");
      if (!btn || !btn.dataset.action) return;

      const id = btn.dataset.id;
      const talla = btn.dataset.talla;
      const action = btn.dataset.action;
      const item = cart.find((p) => p.id == id && p.talla === talla);
      if (!item) return;

      if (action === "inc") item.qty++;
      if (action === "dec") item.qty--;
      if (item.qty <= 0) cart = cart.filter((p) => !(p.id == id && p.talla === talla));

      save();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        alert("Tu carrito está vacío.");
        return;
      }

      if (!confirm(mostrarResumenPedido() + "\n¿Deseas continuar con el pedido?")) return;

      fetch("actualizar_stock.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cart),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.status === "success") {
            const telefono = "50558271566";
            const mensaje = generarMensajeWhatsApp();
            const urlWhatsApp = `https://wa.me/${telefono}?text=${mensaje}`;
            window.open(urlWhatsApp, "_blank");
            alert("✅ Pedido enviado.");
            cargarProductos();
          } else {
            alert(`❌ ${data.message || "No se pudo actualizar el stock."}`);
          }
        })
        .catch((err) => {
          console.error("Error al actualizar stock:", err);
          alert("❌ Error de conexión.");
        });
    });
  }

  // ================================
  // 🔹 Cargar y Mostrar Productos
  // ================================
  function cargarProductos() {
    fetch("listar_productos.php")
      .then((res) => res.json())
      .then((productos) => {
        todosLosProductos = productos;
        mostrarProductos(productos);
      })
      .catch((err) => console.error("Error al cargar productos:", err));
  }

  function mostrarProductos(productos) {
    const grid = document.getElementById("productosGrid");
    if (!grid) return;

    grid.innerHTML = "";

    productos.forEach((p) => {
      const estiloNormalizado = p.estilo ? p.estilo.trim().toUpperCase() : "";
      const mostrarTallas =
        Array.isArray(p.tallas) &&
        p.tallas.some((t) => t.stock > 0) &&
        ["59FIFTY", "59FIFTY LOW PROFILE"].includes(estiloNormalizado);

      let tallaSelect = "";
      if (mostrarTallas) {
        const tallasDisponibles = p.tallas.filter((t) => t.stock > 0);
        tallaSelect = `
          <label>Talla:</label>
          <select class="talla-select">
            ${tallasDisponibles
              .map((t) => `<option value="${t.talla}">${t.talla} (${t.stock})</option>`)
              .join("")}
          </select>
        `;
      }

      const productoHTML = `
        <div class="producto">
          <img src="${
            p.imagen.startsWith("http") || p.imagen.startsWith("img/")
              ? p.imagen
              : "img/" + p.imagen
          }" alt="${p.nombre}" />
          <h3>${p.nombre}</h3>
          <p>Estilo: <strong>${p.estilo}</strong></p>
          <p>Precio: C$${parseFloat(p.precio).toFixed(2)}</p>
          ${
            mostrarTallas
              ? tallaSelect
              : `<p>Stock: ${p.stock}</p>`
          }
          <button
            class="btn add-to-cart"
            data-id="${p.id}"
            data-title="${p.nombre}"
            data-price="${p.precio}"
            data-image="${p.imagen}"
          >
            Agregar al carrito
          </button>
        </div>
      `;

      grid.insertAdjacentHTML("beforeend", productoHTML);
    });

    // Asociar eventos a los botones
    document.querySelectorAll(".add-to-cart").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const title = btn.dataset.title;
        const price = parseFloat(btn.dataset.price);
        const image = btn.dataset.image;
        const select = btn.parentElement.querySelector(".talla-select");
        const talla = select ? select.value : "Ajustable";

        addToCart({ id, title, price, image, qty: 1, talla });

        btn.classList.add("added");
        setTimeout(() => btn.classList.remove("added"), 800);
      });
    });
  }

  // ================================
  // 🔹 Buscador y Filtro
  // ================================
  if (buscador) {
    buscador.addEventListener("input", (e) => {
      const filtro = e.target.value.toLowerCase();
      const filtrados = todosLosProductos.filter((p) =>
        p.nombre.toLowerCase().includes(filtro)
      );
      mostrarProductos(filtrados);
    });
  }

  const filtroEstilo = document.getElementById("filtroEstilo");
  if (filtroEstilo) {
    filtroEstilo.addEventListener("change", () => {
      const estilo = filtroEstilo.value;
      const filtrados = estilo
        ? todosLosProductos.filter((p) => p.estilo === estilo)
        : todosLosProductos;
      mostrarProductos(filtrados);
    });
  }
   const toggleSearchBtn = document.getElementById("toggleSearch");
const buscadorForm = document.getElementById("buscador");

if (toggleSearchBtn && buscadorForm) {
  toggleSearchBtn.addEventListener("click", () => {
    buscadorForm.classList.toggle("hidden");
  });
}   

  // ================================
  // 🔹 Inicialización
  // ================================
  document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM cargado, inicializando carrito...");
    cargarProductos();
    render();
  });
})();
