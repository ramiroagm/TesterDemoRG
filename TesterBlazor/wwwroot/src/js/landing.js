// Animaciones y menú de la portada (Landing.razor). Sin dependencias.
(function () {
    var root = document.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("ms-js");

    // Menú en celular
    var nav = document.querySelector(".ms-nav");
    var menuBtn = document.querySelector(".ms-menu-btn");
    function setMenu(open) {
        if (!nav || !menuBtn) return;
        nav.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    }
    if (menuBtn) {
        menuBtn.addEventListener("click", function () {
            setMenu(!nav.classList.contains("is-open"));
        });
        document.querySelectorAll(".ms-links a").forEach(function (a) {
            a.addEventListener("click", function () { setMenu(false); });
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") setMenu(false);
        });
    }

    // Modo oscuro
    var themeSwitch = document.querySelector(".ms-theme-switch");
    function currentTheme() {
        return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }
    function syncSwitch() {
        if (!themeSwitch) return;
        var dark = currentTheme() === "dark";
        themeSwitch.setAttribute("aria-checked", dark ? "true" : "false");
        themeSwitch.setAttribute("title", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    }
    if (!root.getAttribute("data-theme")) {
        root.setAttribute("data-theme",
            window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    }
    syncSwitch();
    if (themeSwitch) {
        themeSwitch.addEventListener("click", function () {
            var next = currentTheme() === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            try { localStorage.setItem("ms-theme", next); } catch (e) { }
            syncSwitch();
        });
    }
    // Si el usuario no eligió, seguir los cambios del sistema
    if (window.matchMedia) {
        var mq = window.matchMedia("(prefers-color-scheme: dark)");
        var onSystemChange = function (e) {
            var saved = null;
            try { saved = localStorage.getItem("ms-theme"); } catch (err) { }
            if (saved) return;
            root.setAttribute("data-theme", e.matches ? "dark" : "light");
            syncSwitch();
        };
        if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
    }

    // Sombra de la barra al bajar
    function onScroll() {
        if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (!("IntersectionObserver" in window)) {
        document.querySelectorAll(".ms-reveal").forEach(function (el) { el.classList.add("is-visible"); });
        return;
    }

    // Aparición al bajar, escalonada entre hermanos
    var reveals = document.querySelectorAll(".ms-reveal");
    reveals.forEach(function (el) {
        var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
            return c.classList.contains("ms-reveal");
        });
        var i = siblings.indexOf(el);
        if (i > 0) el.style.setProperty("--ms-delay", Math.min(i, 6) * 80 + "ms");
    });
    var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            var target = entry.target;
            setTimeout(function () { target.style.removeProperty("--ms-delay"); }, 1200);
            revealObserver.unobserve(entry.target);
            entry.target.querySelectorAll("[data-count]").forEach(countUp);
        });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { revealObserver.observe(el); });

    // Contador de las cifras
    function countUp(el) {
        var target = parseInt(el.getAttribute("data-count"), 10);
        if (reduceMotion || !target) return;
        var start = null, duration = 1100;
        function step(t) {
            if (start === null) start = t;
            var p = Math.min((t - start) / duration, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
        }
        el.textContent = "0";
        requestAnimationFrame(step);
    }

    // Sección activa en el menú
    var links = {};
    document.querySelectorAll('.ms-links a[href^="#"]').forEach(function (a) {
        links[a.getAttribute("href").slice(1)] = a;
    });
    var sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            var link = links[entry.target.id];
            if (!entry.isIntersecting) return;
            Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); });
            if (link) link.classList.add("is-active");
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".ms-section[id]").forEach(function (s) { sectionObserver.observe(s); });
})();
