const TELEFONO_WHATSAPP = "525622122349";
const vistaPreviaCatalogo = new URLSearchParams(window.location.search).get("vista") === "previa";
const modoSimulacion = new URLSearchParams(window.location.search).get("modo") === "compra"
    && Boolean(document.querySelector(".home-section"));

if (vistaPreviaCatalogo) {
    document.body.classList.add("catalogo-preview");
}
if (modoSimulacion) {
    document.body.classList.add("modo-simulacion");
}

function crearEnlaceWhatsApp(mensaje, telefono = TELEFONO_WHATSAPP) {
    return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

function myNav() {
    const catalogMenu = document.getElementById("header-menu-id");
    const menuOpenIcon = document.getElementById("header-nav-menu-icon");
    const menuCloseIcon = document.getElementById("header-nav-menu-close-icon");

    if (catalogMenu && menuOpenIcon && menuCloseIcon) {
        const setCatalogMenuOpen = (isOpen) => {
            catalogMenu.style.display = isOpen ? "flex" : "none";
            menuOpenIcon.style.display = isOpen ? "none" : "flex";
            menuCloseIcon.style.display = isOpen ? "flex" : "none";
        };

        menuOpenIcon.addEventListener("click", () => setCatalogMenuOpen(true));
        menuCloseIcon.addEventListener("click", () => setCatalogMenuOpen(false));
        return;
    }

    let bar = document.querySelector(".bars") || document.querySelector(".bar");
    let nav = document.querySelector(".navigation");
    if (bar && nav) {
        bar.onclick = () => {
            nav.style.left = nav.style.left === "0%" ? "-100%" : "0%";
        };
    }
}
myNav();

window.onload = () => {
    let homeContent = document.querySelector(".home-content");
    if (homeContent) {
        homeContent.style.left = "50px";
    }
};

document.addEventListener("DOMContentLoaded", () => {
    const enlaceGuiaCompra = document.getElementById("abrir-guia-compra");
    const guiaCompra = document.getElementById("guia-simular-compra");
    const botonComenzar = document.getElementById("comenzar-simulacion");

    if (enlaceGuiaCompra && guiaCompra) {
        enlaceGuiaCompra.addEventListener("click", (evento) => {
            evento.preventDefault();
            guiaCompra.showModal();
        });

        guiaCompra.querySelectorAll("[data-cerrar-guia]").forEach((boton) => {
            boton.addEventListener("click", () => guiaCompra.close());
        });

        if (botonComenzar) {
            botonComenzar.addEventListener("click", () => {
                guiaCompra.close();
                if (modoSimulacion) {
                    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    return;
                }

                const urlSimulacion = new URL(window.location.href);
                urlSimulacion.searchParams.delete("buscar");
                urlSimulacion.searchParams.delete("cat");
                urlSimulacion.searchParams.set("modo", "compra");
                urlSimulacion.hash = "shop";
                window.location.assign(urlSimulacion.href);
            });
        }
    }

    const marcosDesfasados = document.querySelectorAll(
        ".shop1, .home-section .home-content, .home-section .home-aside, .barra-buscador-catalogo, .home-custom-furniture, .letrero-led"
    );
    marcosDesfasados.forEach((marco) => {
        marco.style.setProperty("--marco-duracion", `${(2.4 + Math.random() * 2.4).toFixed(2)}s`);
        marco.style.setProperty("--marco-retardo", `${(-Math.random() * 4.8).toFixed(2)}s`);
    });

    const productos = document.querySelectorAll(".shop1");

    productos.forEach((producto) => {
        const tituloEl = producto.querySelector("h2");
        const precioEl = producto.querySelector("article");
        const tachadoEl = producto.querySelector("span");

        if (!tituloEl) return;

        const nombreFinal = tituloEl.innerText.trim();
        const imagenProducto = producto.querySelector(".shop-image img");
        if (imagenProducto && !imagenProducto.alt) {
            imagenProducto.alt = nombreFinal;
        }

        // 2. Mostrar y usar exactamente el precio escrito en cada tarjeta
        let precioActualTexto = "";
        if (precioEl) {
            let nodoPrecio = precioEl.childNodes[0];
            if (nodoPrecio && nodoPrecio.nodeType === Node.TEXT_NODE) {
                precioActualTexto = nodoPrecio.nodeValue.trim();
            }
        }

        if (tachadoEl && tachadoEl.innerText.includes("$")) {
            tachadoEl.innerText = tachadoEl.innerText.trim();
        }

        // 3. Crear o actualizar el botón de WhatsApp con el nuevo precio
        let botonWA = producto.querySelector(".btn-whatsapp-mueble");
        const mensaje = `Hola Mueblería González, me interesa el mueble: *${nombreFinal}* (${precioActualTexto}). ¿Me podrían cotizar el envío a mi código postal?`;
        const urlWhatsApp = crearEnlaceWhatsApp(mensaje);

        if (!botonWA) {
            botonWA = document.createElement("a");
            botonWA.target = "_blank";
            botonWA.rel = "noopener noreferrer";
            botonWA.className = "btn-whatsapp-mueble";
            botonWA.innerHTML = "📲 Pedir por WhatsApp";
            producto.appendChild(botonWA);
        }
        botonWA.href = urlWhatsApp;
    });
});

// --- LIMPIEZA AUTOMÁTICA DE PLANTILLA VIEJA, IMÁGENES ROTAS Y FOOTER PROFESIONAL ---
document.addEventListener("DOMContentLoaded", () => {
    // 1. Eliminar imágenes rotas de la carpeta inexistente "pic/"
    document.querySelectorAll('img[src*="pic/"], img[data-src*="pic/"]').forEach((img) => {
        const contenedor = img.closest(".gallery1, .about1, .logo");
        if (contenedor && contenedor.classList.contains("gallery1")) {
            contenedor.remove();
        } else {
            img.style.display = "none";
        }
    });

    // 2. Revisar IDs duplicados (solo avisa en consola; ya NO borra tarjetas)
    const idsVistos = new Set();
    document.querySelectorAll(".shop1").forEach((tarjeta) => {
        if (tarjeta.id) {
            if (idsVistos.has(tarjeta.id)) console.warn("[catalogo] ID duplicado:", tarjeta.id);
            idsVistos.add(tarjeta.id);
        }

        // Limpiar frases duplicadas dentro de la descripción del mueble
        tarjeta.querySelectorAll("p, section").forEach((textoEl) => {
            let txt = textoEl.innerHTML;
            txt = txt.replace(
                /(<span class="material-herraje">Material:\s*MDF de 12MM y Herraje de Aluminio\.<\/span>)(?:\s*<br\s*\/?>\s*)*\1/gi,
                "$1"
            );
            textoEl.innerHTML = txt;
        });
    });

    // 3. Footer profesional de Mueblería González
    const footerViejo = document.querySelector(".footer") || document.querySelector("footer");
    if (footerViejo) {
        footerViejo.className = "footer-profesional";
        footerViejo.innerHTML = `
            <div class="footer-grid">
                <div class="footer-col">
                    <h3>Mueblería González</h3>
                    <p>Fabricantes directos de alacenas, roperos y muebles para el hogar. Calidad, resistencia y diseños personalizados al color que tú elijas.</p>
                </div>

                <div class="footer-col">
                    <h3>Ubicación y Horarios</h3>
                    <p>📍 <strong>José Bernardo Couto #121</strong>,<br>Col. México 1ra Sección, C.P. 57620,<br>Ciudad Nezahualcóyotl, Edo. Méx.</p>
                    <p>🕒 <strong>Lunes a Domingo:</strong> 9:00 AM – 7:00 PM</p>
                </div>

                <div class="footer-col">
                    <h3>Contacto Directo</h3>
                    <p>📲 <a href="https://wa.me/525622122349" target="_blank" rel="noopener noreferrer">WhatsApp Ventas: 56-2212-2349</a></p>
                    <p>📞 <a href="https://wa.me/525618434592" target="_blank" rel="noopener noreferrer">WhatsApp Taller: 56-1843-4592</a></p>
                    <p>🚚 Envíos a toda la CDMX y Área Metropolitana</p>
                </div>
            </div>
            <div class="footer-bottom">
                <p>© ${new Date().getFullYear()} Mueblería González — Todos los derechos reservados.</p>
            </div>
        `;
    }
});
// --- CATÁLOGO: ID/categoría por tarjeta, FILTROS REALES, BUSCADOR, VISOR DE FOTOS Y WHATSAPP FLOTANTE ---
// Las tarjetas NUNCA se recrean: solo se muestran u ocultan con el atributo "hidden".
document.addEventListener("DOMContentLoaded", () => {
    const shopSection = document.querySelector(".bg-shop");
    const shopLinks = document.querySelector(".shop-links");
    const productos = Array.from(document.querySelectorAll(".shop1"));

    const quitarAcentos = (t) => (t || "").toString().toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
    const palabrasIgnoradas = new Set(["a", "al", "de", "del", "el", "la", "las", "los", "un", "una", "y", "con", "para", "por", "en"]);
    const tokenizarBusqueda = (texto) => quitarAcentos(texto)
        .replace(/[^a-z0-9]+/g, " ")
        .split(" ")
        .filter((token) => token && !palabrasIgnoradas.has(token));

    function distanciaLevenshtein(a, b) {
        let filaAnterior = Array.from({ length: b.length + 1 }, (_, indice) => indice);

        for (let i = 1; i <= a.length; i++) {
            const filaActual = [i];
            for (let j = 1; j <= b.length; j++) {
                filaActual[j] = Math.min(
                    filaAnterior[j] + 1,
                    filaActual[j - 1] + 1,
                    filaAnterior[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
                );
            }
            filaAnterior = filaActual;
        }

        return filaAnterior[b.length];
    }

    function similitudToken(busqueda, tokenProducto) {
        if (busqueda === tokenProducto) return 1;
        if (busqueda.length < 3 || tokenProducto.length < 3 || /^\d+$/.test(busqueda) || /^\d+$/.test(tokenProducto)) return 0;
        if (busqueda.startsWith(tokenProducto) || tokenProducto.startsWith(busqueda)) return 0.85;

        let prefijoComun = 0;
        while (prefijoComun < busqueda.length && prefijoComun < tokenProducto.length
            && busqueda[prefijoComun] === tokenProducto[prefijoComun]) {
            prefijoComun++;
        }
        if (prefijoComun >= Math.ceil(Math.min(busqueda.length, tokenProducto.length) * 0.8)) return 0.8;
        if (Math.min(busqueda.length, tokenProducto.length) >= 5
            && distanciaLevenshtein(busqueda, tokenProducto) <= 1) return 0.7;
        return 0;
    }

    function categoriaPorTitulo(titulo) {
        const t = quitarAcentos(titulo);
        if (t.includes("alacena")) return "ALACENAS";
        if (t.includes("ropero") || t.includes("roero")) return "ROPEROS";
        return "VARIOS";
    }

    function categoriaPorConsulta(consulta, palabras) {
        if (palabras.includes("ropero") || palabras.includes("roperos") || /#?ro-[a-z0-9-]+/i.test(consulta)) {
            return "ROPEROS";
        }
        if (palabras.includes("alacena") || palabras.includes("alacenas") || /#?al-[a-z0-9-]+/i.test(consulta)) {
            return "ALACENAS";
        }
        if (["tocador", "tocadores", "zapatera", "zapateras", "comoda", "comodas", "cajonera", "cajoneras"].some((palabra) => palabras.includes(palabra))
            || /#?va-[a-z0-9-]+/i.test(consulta)) {
            return "VARIOS";
        }
        return "";
    }

    // 0. Asegurar ID único, data-categoria y estructura en cada tarjeta (respaldo si el HTML no las trae)
    function prepararTarjetas() {
        const prefijo = { ALACENAS: "A", ROPEROS: "R", VARIOS: "V" };
        const usados = new Set(productos.map((p) => p.id).filter(Boolean));
        const contador = { ALACENAS: 0, ROPEROS: 0, VARIOS: 0 };

        productos.forEach((tarjeta) => {
            tarjeta.classList.add("producto-card");
            const titulo = tarjeta.querySelector("h2")?.innerText || "";
            if (!tarjeta.dataset.categoria) tarjeta.dataset.categoria = categoriaPorTitulo(titulo);
            const cat = tarjeta.dataset.categoria;

            if (!tarjeta.id) {
                let id;
                do { contador[cat]++; id = `mueble-${prefijo[cat]}${String(contador[cat]).padStart(3, "0")}`; }
                while (usados.has(id));
                tarjeta.id = id;
                usados.add(id);
            }
            if (!tarjeta.dataset.codigo) tarjeta.dataset.codigo = tarjeta.id.replace(/^mueble-/, "");

            const p = tarjeta.querySelector("p");
            if (p && p.parentElement !== tarjeta.querySelector(".shop-image")) p.parentElement.classList.add("producto-desc");

            const art = tarjeta.querySelector("article");
            const tachado = art?.nextElementSibling;
            if (art && tachado && tachado.tagName === "SPAN" && !art.parentElement.classList.contains("producto-precio")) {
                const caja = document.createElement("div");
                caja.className = "producto-precio";
                art.before(caja);
                caja.append(art, tachado);
            }

            const imagen = tarjeta.querySelector(".shop-image img");
            tarjeta._tokensBusqueda = new Set(tokenizarBusqueda(
                `${titulo} ${tarjeta.innerText} ${tarjeta.dataset.codigo} ${tarjeta.id} ${tarjeta.dataset.categoria} ${imagen?.alt || ""}`
            ));
        });
    }

    // 1. FILTROS (TODOS / VARIOS / ALACENAS / ROPEROS) + BUSCADOR
    if (shopSection && shopLinks && productos.length > 0) {
        prepararTarjetas();

        const linksContainer = shopLinks.querySelector(".links");
        let botones = Array.from(shopLinks.querySelectorAll("[data-filtro]"));

        // Respaldo: si la página aún tiene los enlaces viejos, se convierten en botones de filtro
        if (botones.length === 0 && linksContainer) {
            const btnTodos = document.createElement("a");
            btnTodos.href = "#";
            btnTodos.innerText = "Todos";
            linksContainer.prepend(btnTodos);
            botones = Array.from(linksContainer.querySelectorAll("a"));
            botones.forEach((b) => { b.dataset.filtro = b.innerText.trim().toUpperCase(); });
        }

        let buscadorDiv = document.querySelector(".barra-buscador-catalogo");
        if (!buscadorDiv) {
            buscadorDiv = document.createElement("div");
            buscadorDiv.className = "barra-buscador-catalogo";
            buscadorDiv.innerHTML = `<input type="text" id="input-buscador-muebles" placeholder="🔍 Buscar mueble por nombre, color, medida (ej. 1.40) o #código...">`;
            shopLinks.insertAdjacentElement("afterend", buscadorDiv);
        }
        let sinResultados = document.querySelector(".sin-resultados-msg");
        if (!sinResultados) {
            sinResultados = document.createElement("div");
            sinResultados.className = "sin-resultados-msg";
            sinResultados.innerHTML = "😕 No encontramos muebles con esa búsqueda. ¡Recuerda que fabricamos sobre medida y al color que gustes!";
            buscadorDiv.insertAdjacentElement("afterend", sinResultados);
        }
        const mensajeSinResultados = sinResultados.textContent.trim();
        const inputBuscador = document.getElementById("input-buscador-muebles");
        const consultaInicial = new URLSearchParams(window.location.search).get("buscar");
        if (inputBuscador && consultaInicial) inputBuscador.value = consultaInicial;

        function crearCarritoSimulacion() {
            const grid = shopSection.querySelector("#productos-grid");
            if (!grid) {
                console.error("[simulador] No se encontró la cuadrícula de productos para mostrar el carrito.");
                return null;
            }

            const panel = document.createElement("section");
            panel.className = "simulador-carrito";
            panel.id = "carrito-simulacion";
            panel.setAttribute("aria-labelledby", "carrito-simulacion-titulo");
            panel.innerHTML = `
                <div class="simulador-carrito-encabezado">
                    <h2 id="carrito-simulacion-titulo">Tu carrito</h2>
                    <span class="simulador-carrito-cantidad" data-carrito-cantidad>0 productos</span>
                    <button class="simulador-carrito-alternar" type="button" aria-expanded="true" aria-controls="carrito-simulacion-contenido" aria-label="Minimizar carrito" title="Minimizar carrito">−</button>
                </div>
                <div class="simulador-carrito-contenido" id="carrito-simulacion-contenido">
                    <div class="simulador-carrito-envio">
                        <label for="carrito-codigo-postal">Código postal para calcular el envío</label>
                        <div class="simulador-carrito-cp-form">
                            <input id="carrito-codigo-postal" type="text" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="Ej. 09040">
                            <button type="button" data-calcular-envio-carrito>Calcular</button>
                        </div>
                        <p class="simulador-carrito-envio-resultado" data-carrito-envio-resultado role="status" aria-live="polite">Ingresa un código postal de 5 dígitos.</p>
                    </div>
                    <p class="simulador-carrito-vacio" data-carrito-vacio>Agrega los muebles que te interesan y aquí aparecerá el subtotal.</p>
                    <ul class="simulador-carrito-lista" data-carrito-lista></ul>
                    <p class="simulador-carrito-estado" data-carrito-estado role="status" aria-live="polite"></p>
                    <p class="simulador-carrito-error" data-carrito-error role="alert" hidden></p>
                </div>
                <div class="simulador-carrito-subtotal">
                    <span>Subtotal de muebles</span>
                    <strong data-carrito-subtotal>$0</strong>
                </div>
                <div class="simulador-carrito-flete">
                    <span>Envío estimado</span>
                    <strong data-carrito-flete>Pendiente</strong>
                </div>
                <div class="simulador-carrito-total">
                    <span>Total estimado</span>
                    <strong data-carrito-total>$0 + envío</strong>
                </div>
                <p class="simulador-carrito-nota">El envío es estimado; confirma el costo final por WhatsApp.</p>
            `;
            grid.before(panel);

            const alternarEl = panel.querySelector(".simulador-carrito-alternar");
            alternarEl.addEventListener("click", () => {
                const minimizado = panel.classList.toggle("simulador-carrito--minimizado");
                alternarEl.textContent = minimizado ? "+" : "−";
                alternarEl.setAttribute("aria-expanded", String(!minimizado));
                alternarEl.setAttribute("aria-label", minimizado ? "Expandir carrito" : "Minimizar carrito");
                alternarEl.title = minimizado ? "Expandir carrito" : "Minimizar carrito";
            });

            const articulos = new Map();
            const cantidadEl = panel.querySelector("[data-carrito-cantidad]");
            const vacioEl = panel.querySelector("[data-carrito-vacio]");
            const listaEl = panel.querySelector("[data-carrito-lista]");
            const estadoEl = panel.querySelector("[data-carrito-estado]");
            const errorEl = panel.querySelector("[data-carrito-error]");
            const subtotalEl = panel.querySelector("[data-carrito-subtotal]");
            const fleteEl = panel.querySelector("[data-carrito-flete]");
            const totalEl = panel.querySelector("[data-carrito-total]");
            const inputCP = panel.querySelector("#carrito-codigo-postal");
            const botonCalcularEnvio = panel.querySelector("[data-calcular-envio-carrito]");
            const resultadoEnvioEl = panel.querySelector("[data-carrito-envio-resultado]");
            const formatearPrecio = (cantidad) =>
                `$${Math.trunc(cantidad).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
            let cotizacionEnvio = null;
            let solicitudEnvio = 0;

            function crearBotonCantidad(texto, etiqueta, accion) {
                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "simulador-carrito-control";
                boton.textContent = texto;
                boton.setAttribute("aria-label", etiqueta);
                boton.addEventListener("click", accion);
                return boton;
            }

            function renderizar() {
                const cantidadTotal = [...articulos.values()]
                    .reduce((total, articulo) => total + articulo.cantidad, 0);
                let subtotal = 0;
                cantidadEl.textContent = `${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`;
                vacioEl.hidden = articulos.size > 0;
                listaEl.replaceChildren();

                articulos.forEach((articulo, id) => {
                    const importe = articulo.precio * articulo.cantidad;
                    subtotal += importe;

                    const fila = document.createElement("li");
                    fila.className = "simulador-carrito-item";
                    const detalles = document.createElement("div");
                    detalles.className = "simulador-carrito-detalles";
                    const nombre = document.createElement("strong");
                    nombre.textContent = articulo.nombre;
                    const precioUnitario = document.createElement("span");
                    precioUnitario.textContent = `${formatearPrecio(articulo.precio)} c/u`;
                    detalles.append(nombre, precioUnitario);

                    const acciones = document.createElement("div");
                    acciones.className = "simulador-carrito-acciones-item";
                    const disminuir = crearBotonCantidad("−", `Restar una unidad de ${articulo.nombre}`, () => {
                        if (articulo.cantidad === 1) {
                            articulos.delete(id);
                        } else {
                            articulo.cantidad -= 1;
                        }
                        estadoEl.textContent = `Cantidad actualizada: ${articulo.nombre}.`;
                        renderizar();
                    });
                    const unidades = document.createElement("span");
                    unidades.className = "simulador-carrito-unidades";
                    unidades.textContent = String(articulo.cantidad);
                    const aumentar = crearBotonCantidad("+", `Agregar otra unidad de ${articulo.nombre}`, () => {
                        articulo.cantidad += 1;
                        estadoEl.textContent = `Cantidad actualizada: ${articulo.nombre}.`;
                        renderizar();
                    });
                    const totalArticulo = document.createElement("strong");
                    totalArticulo.className = "simulador-carrito-importe";
                    totalArticulo.textContent = formatearPrecio(importe);
                    acciones.append(disminuir, unidades, aumentar, totalArticulo);

                    const personalizacion = document.createElement("details");
                    personalizacion.className = "simulador-carrito-personalizacion";
                    personalizacion.open = articulo.personalizacionAbierta;
                    personalizacion.addEventListener("toggle", () => {
                        articulo.personalizacionAbierta = personalizacion.open;
                    });
                    const resumenPersonalizacion = document.createElement("summary");
                    resumenPersonalizacion.textContent = "Color y comentarios";

                    const opcionColor = document.createElement("label");
                    opcionColor.className = "simulador-carrito-opcion-color";
                    const cambiarColor = document.createElement("input");
                    cambiarColor.type = "checkbox";
                    cambiarColor.checked = articulo.colorDiferente;
                    const textoOpcionColor = document.createElement("span");
                    textoOpcionColor.textContent = "Quiero un color diferente al de la foto";
                    opcionColor.append(cambiarColor, textoOpcionColor);

                    const campoColor = document.createElement("input");
                    campoColor.className = "simulador-carrito-color";
                    campoColor.type = "text";
                    campoColor.maxLength = 60;
                    campoColor.placeholder = "Escribe el color que prefieres";
                    campoColor.setAttribute("aria-label", `Color deseado para ${articulo.nombre}`);
                    campoColor.value = articulo.color;
                    campoColor.hidden = !articulo.colorDiferente;

                    const campoComentarios = document.createElement("textarea");
                    campoComentarios.className = "simulador-carrito-comentarios";
                    campoComentarios.maxLength = 500;
                    campoComentarios.rows = 2;
                    campoComentarios.placeholder = "Comentarios sobre este mueble (opcional)";
                    campoComentarios.setAttribute("aria-label", `Comentarios para ${articulo.nombre}`);
                    campoComentarios.value = articulo.comentarios;

                    cambiarColor.addEventListener("change", () => {
                        articulo.colorDiferente = cambiarColor.checked;
                        campoColor.hidden = !cambiarColor.checked;
                        if (cambiarColor.checked) campoColor.focus();
                    });
                    campoColor.addEventListener("input", () => {
                        articulo.color = campoColor.value;
                    });
                    campoComentarios.addEventListener("input", () => {
                        articulo.comentarios = campoComentarios.value;
                    });
                    personalizacion.append(resumenPersonalizacion, opcionColor, campoColor, campoComentarios);

                    fila.append(detalles, acciones, personalizacion);
                    listaEl.append(fila);
                });

                subtotalEl.textContent = formatearPrecio(subtotal);
                if (cotizacionEnvio?.estado === "estimado") {
                    fleteEl.textContent = formatearPrecio(cotizacionEnvio.costoEnvio);
                    totalEl.textContent = formatearPrecio(subtotal + cotizacionEnvio.costoEnvio);
                } else {
                    fleteEl.textContent = cotizacionEnvio?.estado === "manual" ? "Por cotizar" : "Pendiente";
                    totalEl.textContent = `${formatearPrecio(subtotal)} + envío`;
                }
            }

            async function calcularEnvioCarrito() {
                if (botonCalcularEnvio.disabled) return;
                const codigoPostal = inputCP.value.trim();
                const solicitudActual = ++solicitudEnvio;
                botonCalcularEnvio.disabled = true;
                resultadoEnvioEl.textContent = "Calculando el envío...";

                try {
                    if (typeof window.cotizarEnvioPorCP !== "function") {
                        throw new Error("No está disponible el cotizador de envío.");
                    }
                    const resultado = await window.cotizarEnvioPorCP(codigoPostal);
                    if (solicitudActual !== solicitudEnvio) return;

                    if (resultado.estado === "invalido") {
                        cotizacionEnvio = null;
                        resultadoEnvioEl.textContent = "Ingresa un código postal válido de 5 dígitos.";
                    } else if (resultado.estado === "manual") {
                        cotizacionEnvio = resultado;
                        resultadoEnvioEl.textContent = `El envío al C.P. ${resultado.cp} requiere cotización; el total no incluye el envío. `;
                        const enlaceWhatsApp = document.createElement("a");
                        enlaceWhatsApp.className = "simulador-carrito-enlace-wa";
                        enlaceWhatsApp.href = resultado.enlaceWhatsApp;
                        enlaceWhatsApp.target = "_blank";
                        enlaceWhatsApp.rel = "noopener noreferrer";
                        enlaceWhatsApp.textContent = "Cotizar por WhatsApp";
                        resultadoEnvioEl.append(enlaceWhatsApp);
                    } else {
                        cotizacionEnvio = resultado;
                        if (resultado.local) {
                            resultadoEnvioEl.textContent = `Flete local en ${resultado.nombreLugar}: $150 estimados. La recolección en taller puede ser sin costo.`;
                        } else {
                            const referencia = resultado.zonaRespaldo ? ` · zona de referencia: ${resultado.nombreLugar}` : "";
                            resultadoEnvioEl.textContent = `C.P. ${resultado.cp} · ${resultado.kmEstimados} km aprox. · envío ${formatearPrecio(resultado.costoEnvio)}${referencia}.`;
                        }
                    }
                    renderizar();
                } catch (error) {
                    if (solicitudActual !== solicitudEnvio) return;
                    cotizacionEnvio = null;
                    resultadoEnvioEl.textContent = "No se pudo calcular el envío. Intenta de nuevo o solicita la cotización por WhatsApp.";
                    console.error("[simulador] Error al calcular el envío:", error);
                    renderizar();
                } finally {
                    if (solicitudActual === solicitudEnvio) botonCalcularEnvio.disabled = false;
                }
            }

            botonCalcularEnvio.addEventListener("click", calcularEnvioCarrito);
            inputCP.addEventListener("input", () => {
                solicitudEnvio += 1;
                botonCalcularEnvio.disabled = false;
                cotizacionEnvio = null;
                resultadoEnvioEl.textContent = inputCP.value.trim()
                    ? "El código postal cambió. Calcula el envío nuevamente."
                    : "Ingresa un código postal de 5 dígitos.";
                renderizar();
            });
            inputCP.addEventListener("keydown", (evento) => {
                if (evento.key === "Enter") calcularEnvioCarrito();
            });

            renderizar();

            return {
                agregar(tarjeta) {
                    const nombre = tarjeta.querySelector("h2")?.textContent.trim() || tarjeta.dataset.codigo;
                    const id = tarjeta.id;
                    const precioTexto = tarjeta.querySelector(".producto-precio article")?.textContent.trim() || "";
                    const precio = Number(precioTexto.replace(/\D/g, ""));

                    if (!id || !precioTexto.includes("$") || !Number.isSafeInteger(precio) || precio <= 0) {
                        const codigo = tarjeta.dataset.codigo || id || "desconocido";
                        errorEl.textContent = `No se pudo agregar ${nombre}: revisa su código y precio (${codigo}).`;
                        errorEl.hidden = false;
                        console.error("[simulador] Producto sin identificador o precio válido:", codigo, precioTexto);
                        return;
                    }

                    errorEl.hidden = true;
                    errorEl.textContent = "";
                    const existente = articulos.get(id);
                    if (existente) {
                        existente.cantidad += 1;
                    } else {
                        articulos.set(id, {
                            nombre,
                            precio,
                            cantidad: 1,
                            colorDiferente: false,
                            color: "",
                            comentarios: "",
                            personalizacionAbierta: false
                        });
                    }
                    estadoEl.textContent = `${nombre} se agregó al carrito.`;
                    renderizar();
                }
            };
        }

        if (modoSimulacion) {
            const carrito = crearCarritoSimulacion();
            if (carrito) {
                productos.forEach((tarjeta) => {
                    const botonAgregar = tarjeta.querySelector(".btn-whatsapp-mueble");
                    if (!botonAgregar) {
                        console.error("[simulador] Falta el botón de agregar en el producto:", tarjeta.id);
                        return;
                    }
                    botonAgregar.textContent = "🛒 Agregar al carrito";
                    botonAgregar.href = "#carrito-simulacion";
                    botonAgregar.removeAttribute("target");
                    botonAgregar.removeAttribute("rel");
                    botonAgregar.addEventListener("click", (evento) => {
                        evento.preventDefault();
                        carrito.agregar(tarjeta);
                    });
                });
            }
        }

        const categoriasEnPagina = new Set(productos.map((tarjeta) => tarjeta.dataset.categoria));
        const catalogoCompletoEnPagina = ["ALACENAS", "ROPEROS", "VARIOS"]
            .every((categoria) => categoriasEnPagina.has(categoria));

        const CATEGORIAS = ["TODOS", "VARIOS", "ALACENAS", "ROPEROS"];
        const desdeUrl = () => {
            const h = window.location.hash.replace("#", "").toUpperCase();
            const q = (new URLSearchParams(window.location.search).get("cat") || "").toUpperCase();
            return CATEGORIAS.includes(h) ? h : CATEGORIAS.includes(q) ? q : "TODOS";
        };
        let categoriaActiva = desdeUrl();
        let temporizadorVistaPrevia;

        function filtrarCatalogo() {
            window.clearTimeout(temporizadorVistaPrevia);
            const consulta = inputBuscador ? inputBuscador.value : "";
            const palabras = [...new Set(tokenizarBusqueda(consulta))];
            const categoriaSolicitada = categoriaPorConsulta(consulta, palabras);
            const buscarEnOtraPagina = categoriaSolicitada && !categoriasEnPagina.has(categoriaSolicitada);
            const buscarAlacenasEnInicio = !catalogoCompletoEnPagina
                && !vistaPreviaCatalogo
                && Boolean(document.querySelector(".home-section"))
                && categoriaSolicitada === "ALACENAS"
                && palabras.some((palabra) => palabra !== "alacena" && palabra !== "alacenas");
            const mostrarVistaPreviaCategoria = buscarEnOtraPagina || buscarAlacenasEnInicio;
            const disponibles = productos.filter((tarjeta) =>
                categoriaActiva === "TODOS" || tarjeta.dataset.categoria === categoriaActiva
            );
            let resultados = palabras.length && !mostrarVistaPreviaCategoria
                ? disponibles.filter((tarjeta) => palabras.every((palabra) => tarjeta._tokensBusqueda.has(palabra)))
                : disponibles;
            let mostrarSimilares = false;

            if (palabras.length && mostrarVistaPreviaCategoria) {
                resultados = [];
            } else if (palabras.length && resultados.length === 0) {
                const sugerencias = disponibles.map((tarjeta) => {
                    const puntuaciones = palabras.map((palabra) => Math.max(
                        ...Array.from(tarjeta._tokensBusqueda, (token) => similitudToken(palabra, token)),
                        0
                    ));
                    const coincidencias = puntuaciones.filter((puntuacion) => puntuacion >= 0.7).length;
                    const puntuacionTotal = puntuaciones.reduce((total, puntuacion) => total + puntuacion, 0)
                        / palabras.length;
                    return { tarjeta, coincidencias, puntuacionTotal };
                })
                    .filter((resultado) => resultado.coincidencias > 0 && resultado.puntuacionTotal >= 0.12)
                    .sort((a, b) => b.coincidencias - a.coincidencias || b.puntuacionTotal - a.puntuacionTotal)
                    .slice(0, 4);

                resultados = sugerencias.map((resultado) => resultado.tarjeta);
                mostrarSimilares = resultados.length > 0;
            }

            if (vistaPreviaCatalogo && resultados.length > 4) {
                resultados = resultados.slice(0, 4);
            }

            const resultadosVisibles = new Set(resultados);
            productos.forEach((tarjeta) => {
                tarjeta.hidden = !resultadosVisibles.has(tarjeta);
            });

            if (mostrarVistaPreviaCategoria) {
                const paginasCategoria = {
                    ALACENAS: "index.html",
                    ROPEROS: "Roperos.html",
                    VARIOS: "varios.html"
                };
                const nombresCategoria = {
                    ALACENAS: "Alacenas",
                    ROPEROS: "Roperos",
                    VARIOS: "Varios"
                };
                const urlCategoria = new URL(paginasCategoria[categoriaSolicitada], window.location.href);
                urlCategoria.searchParams.set("buscar", consulta.trim());
                const urlVistaPrevia = new URL(urlCategoria.href);
                urlVistaPrevia.searchParams.set("vista", "previa");
                sinResultados.classList.add("con-sugerencias");
                sinResultados.classList.add("con-vista-previa");
                sinResultados.replaceChildren(
                    document.createTextNode(buscarEnOtraPagina
                        ? `Esta búsqueda corresponde a ${nombresCategoria[categoriaSolicitada]}. `
                        : `Opciones de ${nombresCategoria[categoriaSolicitada]} para esta búsqueda: `)
                );
                const enlace = document.createElement("a");
                enlace.href = urlCategoria.href;
                enlace.textContent = `Ver ${nombresCategoria[categoriaSolicitada]} con esta búsqueda`;
                sinResultados.append(enlace);
                const vistaPrevia = document.createElement("iframe");
                vistaPrevia.className = "catalogo-preview-frame";
                vistaPrevia.src = urlVistaPrevia.href;
                vistaPrevia.title = `Vista previa de muebles de ${nombresCategoria[categoriaSolicitada]}`;
                vistaPrevia.loading = "eager";
                temporizadorVistaPrevia = window.setTimeout(() => {
                    if (!inputBuscador || inputBuscador.value.trim() === consulta.trim()) {
                        sinResultados.append(vistaPrevia);
                    }
                }, 300);
                sinResultados.style.display = "block";
            } else if (mostrarSimilares) {
                sinResultados.classList.add("con-sugerencias");
                sinResultados.classList.remove("con-vista-previa");
                sinResultados.replaceChildren(
                    document.createTextNode("No encontramos una coincidencia exacta. Opciones similares: ")
                );
                resultados.forEach((tarjeta, indice) => {
                    if (indice > 0) sinResultados.append(document.createTextNode(" · "));
                    const enlace = document.createElement("a");
                    enlace.href = `#${tarjeta.id}`;
                    enlace.textContent = tarjeta.querySelector("h2")?.textContent.trim() || tarjeta.id;
                    sinResultados.append(enlace);
                });
                sinResultados.style.display = "block";
            } else if (palabras.length && resultados.length === 0) {
                sinResultados.classList.remove("con-sugerencias");
                sinResultados.classList.remove("con-vista-previa");
                sinResultados.textContent = mensajeSinResultados;
                sinResultados.style.display = "block";
            } else {
                sinResultados.classList.remove("con-sugerencias");
                sinResultados.classList.remove("con-vista-previa");
                sinResultados.textContent = mensajeSinResultados;
                sinResultados.style.display = "none";
            }
            botones.forEach((b) => b.classList.toggle("activo", b.dataset.filtro === categoriaActiva));
        }

        botones.forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const destino = btn.getAttribute("href") || "";
                if (destino.endsWith(".html") || destino.includes(".html#")) return;
                e.preventDefault();
                categoriaActiva = btn.dataset.filtro;
                if (window.location.hash) {
                    window.history.replaceState(null, "", window.location.pathname + window.location.search);
                }
                filtrarCatalogo();
            });
        });

        if (inputBuscador) inputBuscador.addEventListener("input", filtrarCatalogo);
        window.addEventListener("hashchange", () => { categoriaActiva = desdeUrl(); filtrarCatalogo(); });
        filtrarCatalogo();
    }

    // 2. VISOR DE FOTOS AMPLIADAS AL HACER CLIC EN LA IMAGEN
    let modal = document.querySelector(".modal-visor-foto");
    if (!modal) {
        modal = document.createElement("div");
        modal.className = "modal-visor-foto";
        modal.innerHTML = `
        <div class="modal-visor-contenido">
            <button class="modal-visor-cerrar" title="Cerrar">&times;</button>
            <img id="modal-img-grande" src="" alt="Vista previa del mueble">
            <div class="modal-visor-info">
                <h3 id="modal-titulo-mueble"></h3>
                <p id="modal-desc-mueble"></p>
            </div>
        </div>
    `;
        document.body.appendChild(modal);
    }

    const modalImg = document.getElementById("modal-img-grande");
    const modalTitulo = document.getElementById("modal-titulo-mueble");
    const modalDesc = document.getElementById("modal-desc-mueble");
    const btnCerrarModal = modal.querySelector(".modal-visor-cerrar");

    function crearDescripcionGeneral(nombreProducto, detalles) {
        const nombre = nombreProducto.toLowerCase();
        let introduccion = "Una pieza funcional y atractiva que complementa tu hogar y ayuda a mantener tus espacios organizados.";

        if (/\b(alacena|despencero|barrita)\b/.test(nombre)) {
            introduccion = "Renueva tu cocina con una pieza funcional y atractiva, pensada para aprovechar mejor el espacio y mantener organizados tus artículos de uso diario.";
        } else if (/\bropero\b/.test(nombre)) {
            introduccion = "Dale orden a tu habitación con un ropero práctico y elegante, ideal para organizar prendas y accesorios y aprovechar el espacio disponible.";
        } else if (/\btocador\b/.test(nombre)) {
            introduccion = "Crea un rincón especial para tu rutina con un tocador funcional que te permite mantener tus productos personales organizados y a la mano.";
        } else if (/\bzapatera\b/.test(nombre)) {
            introduccion = "Mantén tu calzado organizado y tu hogar despejado con una zapatera práctica que aprovecha el espacio.";
        } else if (/\b(cómoda|comoda|cajonera)\b/.test(nombre)) {
            introduccion = "Suma espacio de guardado y orden a tu hogar con una cómoda versátil para ropa y objetos personales.";
        } else if (/\bmesa\b/.test(nombre)) {
            introduccion = "Complementa tu hogar con una mesa funcional y versátil para compartir momentos o acompañar tus actividades diarias.";
        }

        return `${introduccion}${detalles ? ` ${detalles}` : ""}`;
    }

    productos.forEach((tarjeta) => {
        const cajaImg = tarjeta.querySelector(".shop-image");
        const img = tarjeta.querySelector(".shop-image img");
        if (cajaImg && img) {
            cajaImg.addEventListener("click", (e) => {
                if (e.target.closest(".social a")) { e.preventDefault(); return; }
                modalImg.src = img.src;
                modalTitulo.innerText = tarjeta.querySelector("h2")?.innerText || "";
                const nombreProducto = modalTitulo.innerText.replace(/\s+#\S+$/, "").trim();
                const detalles = tarjeta.querySelector("p")?.innerText
                    .replace(/El costo de envío a domicilio se cotiza mediante el código postal/gi, "")
                    .replace(/🔵\s*color que gustes\s*🔵/gi, "Color disponible a tu gusto.")
                    .replace(/[🔵🟨✨]/gu, " ")
                    .replace(/Material:\s*MDF de 12MM y Herraje de Aluminio\./gi, "Fabricada en MDF de 12 mm con herraje de aluminio.")
                    .replace(/Medidas\s*:/gi, "Medidas:")
                    .replace(/son dos pizas?/gi, "Se entrega en dos piezas.")
                    .replace(/viene en 1 piezas?/gi, "Se entrega en una pieza.")
                    .replace(/viene en 2 piezas?/gi, "Se entrega en dos piezas.")
                    .replace(/viene en tres piezas/gi, "Se entrega en tres piezas.")
                    .replace(/\s+/g, " ")
                    .replace(/([a-z0-9])\s+(Se entrega en (?:una|dos|tres) piezas\.)/gi, "$1. $2")
                    .trim();
                const precio = tarjeta.querySelector("article")?.childNodes[0]?.nodeValue || "";
                const descripcion = tarjeta.dataset.description?.trim()
                    || crearDescripcionGeneral(nombreProducto, detalles);
                modalDesc.innerText = `${descripcion}\nPrecio: ${precio.trim()}`;
                modal.style.display = "flex";
            });
        }
    });

    btnCerrarModal.addEventListener("click", () => (modal.style.display = "none"));
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") modal.style.display = "none";
    });

    // 3. BOTÓN FLOTANTE DE WHATSAPP SIEMPRE VISIBLE (se reutiliza el del HTML si existe)
    let btnFlotante = document.querySelector(".whatsapp-flotante");
    if (!btnFlotante) {
        btnFlotante = document.createElement("a");
        btnFlotante.className = "whatsapp-flotante";
        btnFlotante.innerHTML = `💬 <span>¿Dudas? Escríbenos</span>`;
        document.body.appendChild(btnFlotante);
    }
    btnFlotante.href = crearEnlaceWhatsApp("Hola Mueblería González, vengo de su página web y me gustaría pedir información.");
    btnFlotante.target = "_blank";
    btnFlotante.rel = "noopener noreferrer";
});
