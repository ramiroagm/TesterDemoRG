// Easter eggs de la portada (Landing.razor). Sin dependencias.
//  1. Al llegar al fondo de la página, Link (pixelado) salta desde abajo y ladra.
//  2. Código Konami (↑↑↓↓←→←→BA) o escribir "emiliano": Emiliano cruza la pantalla.
//  3. Escribir "link": Link vuelve a saltar.
//  4. Cinco clics en el logo de la portada: Link da una vuelta y llueven patitas.
//  5. Un saludo en la consola para quien mire el código.
(function () {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- Sprites (cada letra es un pixel) ---
    var COLORS = {
        K: "#121519", // negro
        W: "#ffffff", // blanco
        G: "#9aa1ab", // gris
        Y: "#c8d24a", // ojo verde
        B: "#7a4a22", // ojo marrón
        P: "#f28b9b", // lengua
        N: "#f2a0b0", // nariz de Emiliano
        O: "#e07a1f"  // naranja de la marca
    };
    var PAW = [
        "..O.O..",
        "..O.O..",
        "O.....O",
        "O.OOO.O",
        "..OOO..",
        ".OOOOO.",
        ".OOOOO."
    ];
    var LINK = [
        "...........K....",
        "..........KK....",
        "..........KGK...",
        "..KK.....KGGK...",
        ".KKKK...KKGGK...",
        ".KKKKKKKKKKKKK..",
        "KKKKKKKWKKKKKKK.",
        "KKKKKKKWKKKKKKK.",
        "KKYYKKKWKKKBBKK.",
        "KKKKKKWWWKKKKKK.",
        "KKKKKWWWGGKKKKK.",
        ".KKKWWKKKGGKKK..",
        ".KKKWWWKGGGKKK..",
        "..KKWWWWGGGKK...",
        "...KKKWWGGKK....",
        "....KKKKKKK.....",
        "...KKKWWWKKK....",
        "..KKKWWWWWKKK...",
        "..KKKWWWWWKKK...",
        "..KKKKWWWKKKK...",
        "..KWWKKKKKWWK...",
        "..KWWK...KWWK..."
    ];
    // Boca abierta con la lengua afuera
    var LINK_BARK = LINK.slice();
    LINK_BARK[13] = "..KKWWKPPGGKK...";
    LINK_BARK[14] = "...KKKWPPGKK....";
    var CAT_A = [
        "...........K.K..",
        "...........KKK..",
        "..........KWKWK.",
        "K.........KKKKK.",
        "K.........KWNWK.",
        ".K..KKKKKKKWWK..",
        ".KKKWWWWKKKKKK..",
        "..KWWWWWWKKKK...",
        "..KWWWWWWWKKK...",
        "...KKWWWKKKK....",
        "...K.K...K.K....",
        "..KK.KK.KK.KK..."
    ];
    var CAT_B = CAT_A.slice(0, 10).concat([
        "....K.K.K.K.....",
        "...KK.KKKK.KK..."
    ]);

    function sprite(rows, cls) {
        var w = rows[0].length, h = rows.length;
        var out = '<svg class="ms-egg-svg ' + (cls || "") + '" viewBox="0 0 ' + w + " " + h +
            '" width="' + w + '" height="' + h + '" shape-rendering="crispEdges" aria-hidden="true">';
        for (var y = 0; y < h; y++) {
            for (var x = 0; x < w; x++) {
                var c = COLORS[rows[y][x]];
                if (c) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>';
            }
        }
        return out + "</svg>";
    }

    // --- Estilos (los elementos se crean desde JS, fuera del CSS aislado del componente) ---
    var css = [
        ".ms-egg-svg{display:block;width:100%;height:auto;image-rendering:pixelated}",
        ".ms-egg-dog{position:fixed;left:12%;bottom:0;z-index:130;width:96px;transform:translateY(110%);cursor:pointer;",
        "  filter:drop-shadow(1px 0 0 rgba(255,255,255,.75)) drop-shadow(-1px 0 0 rgba(255,255,255,.75)) drop-shadow(0 -1px 0 rgba(255,255,255,.75))}",
        ".ms-egg-dog .ms-egg-bark{display:none}",
        ".ms-egg-dog.is-barking .ms-egg-idle{display:none}",
        ".ms-egg-dog.is-barking .ms-egg-bark{display:block}",
        ".ms-egg-dog.is-jumping{animation:ms-egg-jump 2.6s cubic-bezier(.3,.7,.4,1) both}",
        ".ms-egg-bubble{position:absolute;left:78%;bottom:92%;padding:6px 10px;border:3px solid #121519;background:#fff;color:#121519;",
        "  font:700 14px/1 'Courier New',monospace;white-space:nowrap;opacity:0;transform:scale(.6);transform-origin:0 100%;",
        "  transition:opacity .15s,transform .15s;box-shadow:3px 3px 0 #121519}",
        ".ms-egg-dog.is-barking .ms-egg-bubble{opacity:1;transform:none}",
        "@keyframes ms-egg-jump{0%{transform:translateY(110%)}",
        "  18%{transform:translateY(-70px) scaleY(1.05)}26%{transform:translateY(-52px)}",
        "  34%{transform:translateY(-58px)}70%{transform:translateY(-58px)}",
        "  80%{transform:translateY(-80px)}100%{transform:translateY(110%)}}",
        ".ms-egg-cat{position:fixed;left:0;bottom:6px;z-index:130;width:80px;pointer-events:none;",
        "  filter:drop-shadow(1px 0 0 rgba(255,255,255,.75)) drop-shadow(-1px 0 0 rgba(255,255,255,.75)) drop-shadow(0 -1px 0 rgba(255,255,255,.75));",
        "  animation:ms-egg-walk 7s linear both}",
        ".ms-egg-cat .ms-egg-b{display:none}",
        ".ms-egg-cat.step .ms-egg-a{display:none}.ms-egg-cat.step .ms-egg-b{display:block}",
        "@keyframes ms-egg-walk{from{transform:translateX(-100px)}to{transform:translateX(calc(100vw + 20px))}}",
        ".ms-egg-paw{position:fixed;top:-40px;z-index:130;width:24px;pointer-events:none;animation:ms-egg-fall linear both}",
        "@keyframes ms-egg-fall{to{transform:translateY(calc(100vh + 80px)) rotate(var(--r,180deg))}}",
        ".ms-egg-spin{animation:ms-egg-spin .9s cubic-bezier(.3,.7,.3,1.3)!important}",
        "@keyframes ms-egg-spin{from{transform:rotate(0) scale(1)}50%{transform:rotate(200deg) scale(1.15)}to{transform:rotate(360deg) scale(1)}}",
        "@media (max-width:760px){.ms-egg-dog{width:72px;left:8%}.ms-egg-cat{width:64px}}",
        "@media (prefers-reduced-motion:reduce){.ms-egg-dog.is-jumping{animation:ms-egg-peek 2.6s steps(1) both}",
        "  .ms-egg-cat{display:none}}",
        "@keyframes ms-egg-peek{0%{transform:translateY(110%)}5%{transform:translateY(0)}95%{transform:translateY(0)}100%{transform:translateY(110%)}}"
    ].join("\n");
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    // --- 1. Link salta desde abajo ---
    var dog = document.createElement("div");
    dog.className = "ms-egg-dog";
    dog.setAttribute("role", "img");
    dog.setAttribute("aria-label", "Link, el perro de Memito Software, saluda");
    dog.innerHTML = sprite(LINK, "ms-egg-idle") + sprite(LINK_BARK, "ms-egg-bark") +
        '<span class="ms-egg-bubble">¡Guau!</span>';
    document.body.appendChild(dog);

    var barks = ["¡Guau!", "¡Guau guau!", "¡Hola!", "¡Gracias por llegar hasta acá!", "¡Escribinos!"];
    var jumping = false;
    function bark(times) {
        var bubble = dog.querySelector(".ms-egg-bubble");
        bubble.textContent = barks[Math.floor(Math.random() * barks.length)];
        var n = 0;
        (function one() {
            dog.classList.add("is-barking");
            setTimeout(function () {
                dog.classList.remove("is-barking");
                if (++n < times) setTimeout(one, 160);
            }, 380);
        })();
    }
    function jump() {
        if (jumping) return;
        jumping = true;
        dog.classList.remove("is-jumping");
        void dog.offsetWidth; // reinicia la animación
        dog.classList.add("is-jumping");
        setTimeout(function () { bark(3); }, 650);
    }
    dog.addEventListener("animationend", function () {
        jumping = false;
        dog.classList.remove("is-jumping", "is-barking");
    });
    dog.addEventListener("click", function () { if (jumping) bark(2); });

    var armed = true;
    function onScroll() {
        var bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (bottom && armed) {
            armed = false;
            jump();
        } else if (!armed && window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 600) {
            armed = true; // vuelve a saltar si el visitante sube y baja otra vez
        }
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    // --- 2. Emiliano cruza la pantalla ---
    var walking = false;
    function catWalk() {
        if (walking || reduceMotion) return;
        walking = true;
        var cat = document.createElement("div");
        cat.className = "ms-egg-cat";
        cat.innerHTML = sprite(CAT_A, "ms-egg-a") + sprite(CAT_B, "ms-egg-b");
        document.body.appendChild(cat);
        var t = setInterval(function () { cat.classList.toggle("step"); }, 180);
        cat.addEventListener("animationend", function () {
            clearInterval(t);
            cat.remove();
            walking = false;
        });
    }

    // --- 2 y 3. Teclas: Konami, "emiliano" y "link" ---
    var KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
    var keys = [];
    var typed = "";
    document.addEventListener("keydown", function (e) {
        var t = e.target;
        if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
        var k = (e.key || "").toLowerCase();
        keys.push(k);
        if (keys.length > KONAMI.length) keys.shift();
        if (keys.join() === KONAMI.join()) { keys = []; catWalk(); rainPaws(24); }
        if (k.length === 1) {
            typed = (typed + k).slice(-12);
            if (/emiliano$/.test(typed)) { typed = ""; catWalk(); }
            else if (/link$/.test(typed)) { typed = ""; jump(); }
        }
    });

    // --- 4. Cinco clics en el logo de la portada ---
    var pawSvg = sprite(PAW);
    function rainPaws(n) {
        if (reduceMotion) return;
        for (var i = 0; i < n; i++) {
            var p = document.createElement("span");
            p.className = "ms-egg-paw";
            p.innerHTML = pawSvg;
            p.style.left = Math.random() * 100 + "vw";
            p.style.animationDuration = 2.2 + Math.random() * 2 + "s";
            p.style.animationDelay = Math.random() * 1.2 + "s";
            p.style.setProperty("--r", (Math.random() * 540 - 270) + "deg");
            p.addEventListener("animationend", function () { this.remove(); });
            document.body.appendChild(p);
        }
    }
    var logo = document.querySelector(".ms-hero-art");
    var clicks = 0, clickTimer = null;
    if (logo) {
        logo.addEventListener("click", function () {
            clicks++;
            clearTimeout(clickTimer);
            clickTimer = setTimeout(function () { clicks = 0; }, 1500);
            if (clicks >= 5) {
                clicks = 0;
                var art = logo.querySelector("svg") || logo;
                art.classList.remove("ms-egg-spin");
                void art.offsetWidth;
                art.classList.add("ms-egg-spin");
                rainPaws(18);
            }
        });
        logo.addEventListener("animationend", function (e) {
            if (e.animationName === "ms-egg-spin") e.target.classList.remove("ms-egg-spin");
        });
    }

    // --- 5. Saludo en la consola ---
    if (window.console && console.log) {
        console.log("%c🐾 ¡Hola! Soy Link.", "font:700 16px monospace;color:#e07a1f");
        console.log("%cSi estás mirando el código, nos llevamos bien. Escribinos: contacto@memitosoftware.com.uy\n" +
            "Pista: probá escribir \"link\" o \"emiliano\" en la página. 😉", "font:13px monospace");
    }
})();
