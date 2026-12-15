/* catalogo.js — filtros por categoría + buscador + visor de fotos.
   NO crea ni destruye tarjetas: solo muestra/oculta las que ya están en el HTML. */
(function () {
    'use strict';

    var grid = document.getElementById('productos-grid');
    if (!grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.producto-card'));
    var input = document.getElementById('buscador-catalogo');
    var vacio = document.getElementById('sin-resultados');
    var botones = document.querySelectorAll('#filtros-categoria .filtro-btn');
    var categoriaActiva = 'TODOS';

    // Quita acentos y mayúsculas: "Cafe" encuentra "café"
    function normalizar(t) {
        return (t || '').toString().toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ').trim();
    }

    // 1) Texto de búsqueda de cada tarjeta (nombre + descripción/medidas + código), calculado UNA vez
    var vistos = {};
    cards.forEach(function (card) {
        var id = card.id;
        if (!id || vistos[id]) console.warn('[catalogo] ID faltante o duplicado:', id);
        vistos[id] = true;
        var titulo = card.querySelector('h2');
        var desc = card.querySelector('.producto-desc');
        card._texto = normalizar(
            (titulo ? titulo.textContent : '') + ' ' +
            (desc ? desc.textContent : '') + ' ' +
            (card.dataset.codigo || '') + ' ' + id
        );
    });

    // 2) Aplica categoría + búsqueda al mismo tiempo
    function aplicarFiltros() {
        var q = normalizar(input ? input.value : '').replace(/^#/, '');
        var visibles = 0;

        cards.forEach(function (card) {
            var okCat = categoriaActiva === 'TODOS' || card.dataset.categoria === categoriaActiva;
            var okTxt = !q || q.split(' ').every(function (palabra) {
                return card._texto.indexOf(palabra.replace(/^#/, '')) !== -1;
            });
            var mostrar = okCat && okTxt;
            card.hidden = !mostrar;               // solo alterna el atributo hidden
            if (mostrar) visibles++;
        });

        if (vacio) vacio.style.display = visibles === 0 ? 'block' : 'none';
    }

    // 3) Botones TODOS / VARIOS / ALACENAS / ROPEROS
    botones.forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            categoriaActiva = btn.dataset.filtro;
            botones.forEach(function (b) { b.classList.toggle('activo', b === btn); });
            aplicarFiltros();
        });
    });

    if (input) input.addEventListener('input', aplicarFiltros);

    // 4) Visor de foto (clic en la imagen, no en los iconitos)
    var modal = document.getElementById('modal-visor');
    if (modal) {
        var mImg = document.getElementById('modal-img');
        var mTit = document.getElementById('modal-titulo');
        var mDes = document.getElementById('modal-desc');
        var cerrar = function () { modal.style.display = 'none'; modal.setAttribute('aria-hidden', 'true'); };

        grid.addEventListener('click', function (e) {
            var social = e.target.closest('.social a');
            if (social) { e.preventDefault(); return; }
            var zona = e.target.closest('.shop-image');
            if (!zona) return;
            var card = zona.closest('.producto-card');
            var img = zona.querySelector('img');
            mImg.src = img.getAttribute('src');
            mImg.alt = img.alt;
            mTit.textContent = card.querySelector('h2').textContent;
            mDes.textContent = card.querySelector('.producto-desc').textContent.replace(/[ \t]+/g, ' ').trim();
            modal.style.display = 'flex';
            modal.setAttribute('aria-hidden', 'false');
        });
        document.getElementById('modal-cerrar').addEventListener('click', cerrar);
        modal.addEventListener('click', function (e) { if (e.target === modal) cerrar(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
    }

    // 5) Permite entrar con ?cat=ALACENAS (por si enlazas desde index.html)
    var param = (new URLSearchParams(location.search).get('cat') || '').toUpperCase();
    var inicial = Array.prototype.find.call(botones, function (b) { return b.dataset.filtro === param; });
    if (inicial) inicial.click(); else aplicarFiltros();
})();
