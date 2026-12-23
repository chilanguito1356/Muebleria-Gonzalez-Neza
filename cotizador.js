const COORDENADAS_ORIGEN = { lat: 19.3935, lon: -99.0355 };
const TARIFA_POR_KM = 25;
const ENVIO_MINIMO = 150;

const ZONAS_RESPALDO = {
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

function escaparHTML(texto) {
    return texto.replace(/[&<>"']/g, (caracter) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[caracter]);
}

function crearEnlaceCotizacion(mensaje) {
    return `https://wa.me/525622122349?text=${encodeURIComponent(mensaje)}`;
}

function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
    const radioTierra = 6371;
    const diferenciaLat = (lat2 - lat1) * Math.PI / 180;
    const diferenciaLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(diferenciaLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(diferenciaLon / 2) ** 2;
    return radioTierra * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1.32;
}

function crearEstimacionEnvio(cp, nombreLugar, latitud, longitud, zonaRespaldo = false) {
    const kmEstimados = Math.max(1, Math.round(calcularDistanciaKm(
        COORDENADAS_ORIGEN.lat,
        COORDENADAS_ORIGEN.lon,
        latitud,
        longitud
    )));
    return {
        estado: "estimado",
        cp,
        nombreLugar,
        kmEstimados,
        costoEnvio: Math.max(ENVIO_MINIMO, kmEstimados * TARIFA_POR_KM),
        zonaRespaldo
    };
}

async function cotizarEnvioPorCP(codigoPostal) {
    const cp = String(codigoPostal).trim();
    if (!/^\d{5}$/.test(cp)) return { estado: "invalido", cp };

    if (cp === "57620") {
        return {
            estado: "estimado",
            cp,
            nombreLugar: "Col. México 1ra Sección, Nezahualcóyotl",
            kmEstimados: 0,
            costoEnvio: ENVIO_MINIMO,
            local: true
        };
    }

    try {
        const urlOSM = `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(cp)}&country=Mexico&format=jsonv2&limit=1`;
        const respuesta = await fetch(urlOSM);
        if (!respuesta.ok) throw new Error(`El servicio de ubicación respondió ${respuesta.status}.`);
        const datos = await respuesta.json();
        const lugar = Array.isArray(datos) ? datos[0] : null;
        if (lugar) {
            const latitud = Number.parseFloat(lugar.lat);
            const longitud = Number.parseFloat(lugar.lon);
            if (Number.isFinite(latitud) && Number.isFinite(longitud)) {
                const nombreLugar = lugar.display_name.split(",").slice(0, 3).join(",");
                return crearEstimacionEnvio(cp, nombreLugar, latitud, longitud);
            }
        }
    } catch (error) {
        console.warn("[cotizador] No se pudo consultar la ubicación del código postal; se intentará con la zona de respaldo.", error);
    }

    const zona = ZONAS_RESPALDO[cp.substring(0, 2)];
    if (zona) {
        return crearEstimacionEnvio(cp, zona.nombre, zona.lat, zona.lon, true);
    }
    const mensaje = `Hola Mueblería González, quiero cotizar el envío a mi Código Postal: ${cp}`;
    return { estado: "manual", cp, enlaceWhatsApp: crearEnlaceCotizacion(mensaje) };
}

window.cotizarEnvioPorCP = cotizarEnvioPorCP;

document.addEventListener("DOMContentLoaded", () => {
    const homeSection = document.querySelector(".home-section");
    const catalogSection = document.querySelector(".bg-shop");
    if (!homeSection && !catalogSection) return;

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

    const contenedor = document.createElement(homeSection ? "div" : "section");
    contenedor.className = homeSection ? "home-aside" : "cotizador-catalogo";
    if (!homeSection) contenedor.setAttribute("aria-label", "Cotizador de envío");
    contenedor.appendChild(box);

    if (homeSection) {
        homeSection.appendChild(contenedor);
    } else {
        const puntoInsercion = catalogSection.querySelector(".letrero-led")
            || catalogSection.querySelector(".barra-buscador-catalogo")
            || catalogSection.querySelector(".shop-links");
        if (puntoInsercion) {
            puntoInsercion.insertAdjacentElement("afterend", contenedor);
        } else {
            catalogSection.prepend(contenedor);
        }
    }

    const inputCP = contenedor.querySelector("#input-cp-cliente");
    const btnCalcular = contenedor.querySelector("#btn-calcular-envio");
    const resultadoDiv = contenedor.querySelector("#resultado-envio");

    function mostrarResultado(cotizacion) {
        const { cp, nombreLugar, kmEstimados, costoEnvio } = cotizacion;
        const costoFormateado = "$" + costoEnvio.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        const mensaje = `Hola Mueblería González, coticé mi envío en su página al C.P. ${cp} (${nombreLugar}) por aprox. ${costoFormateado} MXN (${kmEstimados} km). Me gustaría confirmar disponibilidad.`;

        resultadoDiv.innerHTML = `
            📍 Destino: <strong>${escaparHTML(nombreLugar)} (C.P. ${cp})</strong><br>
            🛣️ Distancia aprox.: <strong>${kmEstimados} km</strong> ($25/km)<br>
            <span class="precio-envio-destacado">Envío estimado: ${costoFormateado} MXN${cotizacion.zonaRespaldo ? " (zona de referencia)" : ""}</span>
            <a class="btn-wa-cotizacion" target="_blank" rel="noopener noreferrer" href="${crearEnlaceCotizacion(mensaje)}">📲 Confirmar flete por WhatsApp</a>
        `;
    }

    async function cotizarPorCP() {
        const cp = inputCP.value.trim();
        resultadoDiv.style.display = "block";
        resultadoDiv.textContent = "⏳ Calculando distancia desde C.P. 57620...";
        const cotizacion = await cotizarEnvioPorCP(cp);
        if (cotizacion.estado === "invalido") {
            resultadoDiv.innerHTML = "⚠️ Por favor ingresa un Código Postal válido de <strong>5 dígitos</strong>.";
            return;
        }

        if (cotizacion.local) {
            resultadoDiv.innerHTML = `
                📍 <strong>Col. México 1ra Sección, Nezahualcóyotl</strong><br>
                <span class="precio-envio-destacado">$150 MXN (Flete local)</span>
                ¡Estás en nuestra misma zona! También puedes pasar a recoger sin costo.
            `;
            return;
        }

        if (cotizacion.estado === "estimado") {
            mostrarResultado(cotizacion);
            return;
        }

        resultadoDiv.innerHTML = `
            Envío fuera de la zona metropolitana (C.P. <strong>${cp}</strong>).<br>
            <a class="btn-wa-cotizacion" target="_blank" rel="noopener noreferrer" href="${cotizacion.enlaceWhatsApp}">📲 Cotizar flete foráneo por WhatsApp</a>
        `;
    }

    btnCalcular.addEventListener("click", cotizarPorCP);
    inputCP.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter") cotizarPorCP();
    });
});
