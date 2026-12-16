const TELEFONO_WHATSAPP = "525622122349";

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

// --- COTIZADOR INFALIBLE DE ENVÍO POR CÓDIGO POSTAL (ORIGEN: C.P. 57620) ---
document.addEventListener("DOMContentLoaded", () => {
    const homeSection = document.querySelector(".home-section");
    if (!homeSection) return;

    // Coordenadas de Mueblería González (C.P. 57620, Col. México 1ra Secc, Nezahualcóyotl)
    const ORIGEN_LAT = 19.3935;
    const ORIGEN_LON = -99.0355;
    const TARIFA_POR_KM = 25;
    const ENVIO_MINIMO = 150;

    // Respaldo de zonas CDMX y Edo. Méx. por los primeros 2 o 3 dígitos del C.P.
    const zonasRespaldo = {
        "57": { nombre: "Nezahualcóyotl, Edo. Méx.", lat: 19.4006, lon: -99.0148 },
        "09": { nombre: "Iztapalapa, CDMX", lat: 19.3574, lon: -99.0671 },
        "08": { nombre: "Iztacalco, CDMX", lat: 19.3953, lon: -99.0977 },
        "15": { nombre: "Venustiano Carranza, CDMX", lat: 19.4304, lon: -99.0962 },
        "03": { nombre: "Benito Juárez, CDMX", lat: 19.3806, lon: -99.1611 },
        "06": { nombre: "Cuauhtémoc, CDMX", lat: 19.4326, lon: -99.1432 },
        "04": { nombre: "Coyoacán, CDMX", lat: 19.3467, lon: -99.1617 },
        "07": { nombre: "Gustavo A. Madero, CDMX", lat: 19.4839, lon: -99.1134 },
        "11": { nombre: "Miguel Hidalgo, CDMX", lat: 19.4342, lon: -99.2002 },
        "02": { nombre: "Azcapotzalco, CDMX", lat: 19.4841, lon: -99.1844 },
        "01": { nombre: "Álvaro Obregón, CDMX", lat: 19.3587, lon: -99.2033 },
        "14": { nombre: "Tlalpan, CDMX", lat: 19.2889, lon: -99.1671 },
        "16": { nombre: "Xochimilco, CDMX", lat: 19.2636, lon: -99.1047 },
        "13": { nombre: "Tláhuac, CDMX", lat: 19.2704, lon: -99.0048 },
        "10": { nombre: "Magdalena Contreras, CDMX", lat: 19.3051, lon: -99.2422 },
        "05": { nombre: "Cuajimalpa, CDMX", lat: 19.3575, lon: -99.2997 },
        "12": { nombre: "Milpa Alta, CDMX", lat: 19.1916, lon: -99.0231 },
        "56": { nombre: "Chimalhuacán / Los Reyes / Texcoco, Edo. Méx.", lat: 19.4167, lon: -98.9500 },
        "55": { nombre: "Ecatepec / Tecámac, Edo. Méx.", lat: 19.6018, lon: -99.0507 },
        "54": { nombre: "Tlalnepantla / Cuautitlán, Edo. Méx.", lat: 19.5384, lon: -99.1953 },
        "53": { nombre: "Naucalpan, Edo. Méx.", lat: 19.4752, lon: -99.2377 },
        "52": { nombre: "Huixquilucan / Lerma, Edo. Méx.", lat: 19.3608, lon: -99.3503 },
        "50": { nombre: "Toluca, Edo. Méx.", lat: 19.2826, lon: -99.6557 }
    };

    const box = document.createElement("div");
    box.className = "cotizador-envio-box";
    box.innerHTML = `
        <h3>🚚 Cotiza tu Envío al Instante</h3>
        <p>Enviamos desde nuestro taller en <strong>Nezahualcóyotl (C.P. 57620)</strong> a toda la CDMX y Área Metropolitana. Ingresa tu código postal para calcular el costo de flete ($25 MXN/km):</p>
        <div class="cotizador-form">
            <label class="cotizador-cp-label" for="input-cp-cliente">Pegue aquí su código postal</label>
            <input type="text" id="input-cp-cliente" maxlength="5" placeholder="Ej. 09040" inputmode="numeric">
            <button type="button" id="btn-calcular-envio">Calcular</button>
        </div>
        <div id="resultado-envio" class="cotizador-resultado"></div>
    `;
    const columnaCotizador = document.createElement("div");
    columnaCotizador.className = "home-aside";
    columnaCotizador.appendChild(box);
    homeSection.appendChild(columnaCotizador);

    const inputCP = document.getElementById("input-cp-cliente");
    const btnCalcular = document.getElementById("btn-calcular-envio");
    const resultadoDiv = document.getElementById("resultado-envio");

    function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        // Ajuste 1.32 para ruta real por calles y avenidas
        return R * c * 1.32;
    }

    function mostrarResultado(cp, nombreLugar, destLat, destLon) {
        const kmEstimados = Math.max(1, Math.round(calcularDistanciaKm(ORIGEN_LAT, ORIGEN_LON, destLat, destLon)));
        let costoEnvio = kmEstimados * TARIFA_POR_KM;
        if (costoEnvio < ENVIO_MINIMO) costoEnvio = ENVIO_MINIMO;

        const costoFormateado = "$" + costoEnvio.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        const msgWA = `Hola Mueblería González, coticé mi envío en su página al C.P. ${cp} (${nombreLugar}) por aprox. ${costoFormateado} MXN (${kmEstimados} km). Me gustaría confirmar disponibilidad.`;

        resultadoDiv.innerHTML = `
            📍 Destino: <strong>${nombreLugar} (C.P. ${cp})</strong><br>
            🛣️ Distancia aprox.: <strong>${kmEstimados} km</strong> ($25/km)<br>
            <span class="precio-envio-destacado">Envío estimado: ${costoFormateado} MXN</span>
            <a class="btn-wa-cotizacion" target="_blank" rel="noopener noreferrer" href="${crearEnlaceWhatsApp(msgWA)}">📲 Confirmar flete por WhatsApp</a>
        `;
    }

    async function cotizarPorCP() {
        const cp = inputCP.value.trim();
        resultadoDiv.style.display = "block";

        if (!/^\d{5}$/.test(cp)) {
            resultadoDiv.innerHTML = "⚠️ Por favor ingresa un Código Postal válido de <strong>5 dígitos</strong>.";
            return;
        }

        if (cp === "57620") {
            resultadoDiv.innerHTML = `
                📍 <strong>Col. México 1ra Sección, Nezahualcóyotl</strong><br>
                <span class="precio-envio-destacado">$150 MXN (Flete local)</span>
                ¡Estás en nuestra misma zona! También puedes pasar a recoger sin costo.
            `;
            return;
        }

        resultadoDiv.innerHTML = "⏳ Calculando distancia desde C.P. 57620...";

        try {
            // 1. Consulta en OpenStreetMap (Nominatim) para México
            const urlOSM = `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(cp)}&country=Mexico&format=jsonv2&limit=1`;
            const respuesta = await fetch(urlOSM);
            const datos = await respuesta.json();

            if (datos && datos.length > 0) {
                const lugar = datos[0];
                // Limpia el nombre largo para mostrar solo colonia/alcaldía/estado
                const partesNombre = lugar.display_name.split(",").slice(0, 3).join(",");
                mostrarResultado(cp, partesNombre, parseFloat(lugar.lat), parseFloat(lugar.lon));
                return;
            }
            throw new Error("No encontrado en OSM");
        } catch (error) {
            // 2. Si OSM falla o no tiene ese C.P., usa nuestro mapa local por zona
            const prefijo = cp.substring(0, 2);
            if (zonasRespaldo[prefijo]) {
                const zona = zonasRespaldo[prefijo];
                mostrarResultado(cp, zona.nombre, zona.lat, zona.lon);
            } else {
                const msgManual = `Hola Mueblería González, quiero cotizar el envío a mi Código Postal: ${cp}`;
                resultadoDiv.innerHTML = `
                    Envío fuera de la zona metropolitana (C.P. <strong>${cp}</strong>).<br>
                    <a class="btn-wa-cotizacion" target="_blank" rel="noopener noreferrer" href="${crearEnlaceWhatsApp(msgManual)}">📲 Cotizar flete foráneo por WhatsApp</a>
                `;
            }
        }
    }

    btnCalcular.addEventListener("click", cotizarPorCP);
    inputCP.addEventListener("keypress", (e) => {
        if (e.key === "Enter") cotizarPorCP();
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

    function categoriaPorTitulo(titulo) {
        const t = quitarAcentos(titulo);
        if (t.includes("alacena")) return "ALACENAS";
        if (t.includes("ropero") || t.includes("roero")) return "ROPEROS";
        return "VARIOS";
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

            // Texto de búsqueda calculado una sola vez: nombre + descripción/medidas + códigos
            tarjeta._texto = quitarAcentos(`${titulo} ${tarjeta.innerText} ${tarjeta.dataset.codigo} ${tarjeta.id}`);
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
        const inputBuscador = document.getElementById("input-buscador-muebles");

        const CATEGORIAS = ["TODOS", "VARIOS", "ALACENAS", "ROPEROS"];
        const desdeUrl = () => {
            const h = window.location.hash.replace("#", "").toUpperCase();
            const q = (new URLSearchParams(window.location.search).get("cat") || "").toUpperCase();
            return CATEGORIAS.includes(h) ? h : CATEGORIAS.includes(q) ? q : "TODOS";
        };
        let categoriaActiva = desdeUrl();

        function filtrarCatalogo() {
            const palabras = quitarAcentos(inputBuscador ? inputBuscador.value : "")
                .split(" ").map((w) => w.replace(/^#/, "")).filter(Boolean);
            let visibles = 0;

            productos.forEach((tarjeta) => {
                const okCategoria = categoriaActiva === "TODOS" || tarjeta.dataset.categoria === categoriaActiva;
                const okTexto = palabras.every((w) => tarjeta._texto.includes(w));
                const mostrar = okCategoria && okTexto;
                tarjeta.hidden = !mostrar;
                if (mostrar) visibles++;
            });

            sinResultados.style.display = visibles === 0 ? "block" : "none";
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
