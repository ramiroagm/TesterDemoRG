// Easter eggs de la portada (Landing.razor). Sin dependencias.
//  1. Al llegar al fondo de la página, Link (pixelado) salta desde abajo y ladra.
//  2. Código Konami (↑↑↓↓←→←→BA) o escribir "emiliano": Emiliano cruza la pantalla.
//  3. Escribir "link": Link vuelve a saltar.
//  4. Cinco clics en el logo de la portada: Link da una vuelta y llueven patitas.
//  5. Un saludo en la consola para quien mire el código.
//  6. En modo oscuro, Link duerme sobre el pie de página (tocalo para despertarlo).
//  7. Si nadie toca la página por 10 segundos, Link cruza persiguiendo una pelota.
//  8. Escribir "memito": Emiliano se asoma desde abajo y dice miau.
//  Cada secreto encontrado suma al contador ("3 de 7"). Pasando el mouse por el borde
//  de abajo de la pantalla, al centro, se ve cuántos encontraste.
(function () {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- Sprites (cada letra es un pixel) ---
    var COLORS = {
        K: "#121519", // negro
        W: "#ffffff", // blanco
        G: "#9aa1ab", // gris
        Y: "#c8d24a", // ojo verde
        B: "#8a4b1f", // ojo marrón
        S: "#3a3b40", // hocico de Link
        I: "#4a3a36", // interior de la oreja de Link
        k: "#0b0b0c", // nariz de Link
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
    // Link de frente, sentado (el mismo pixel art de Patitas en Foco): negro con pecho blanco y ojos
    // marrones; la oreja izquierda va parada y la derecha, caída hacia el costado.
    var LINK = [
        "...KK.................",
        "...KKK................",
        "..KKIK................",
        "..KIIKK...............",
        ".KKIIIK...............",
        ".KIIIIKK..............",
        ".KIIIIKK..............",
        ".KKIIIKKK.............",
        "..KKIIKKKKKKKKKK......",
        "..KKKKKKKKKKKKKKKKK...",
        "..KKKKKKKKKKKKKKKKKKK.",
        "..KKKKKKKKKKKKKKKIIKKK",
        ".KKKKKKKKKKKKKKK.KIIKK",
        ".KKKKBBKKKKKBBKKK.KKIK",
        ".KKKKBWKKKKKBWKKK..KKK",
        ".KKKKKKKKKKKKKKKK...KK",
        "..KKKKKKKKKKKKKKK.....",
        "..KKKKKKSSSKKKKK......",
        "...KKKKSkkkSKKKK......",
        "...KKKKSkkkSKKK.......",
        "....KKKKSSSKKKK.......",
        "....KKKKWWWKKK........",
        ".....KKKWWWKK.........",
        "....KKKKKWWKKKK.......",
        "...KKKKKKWWKKKKK......",
        "...KKKKKKWWWKKKK......"
    ];
    // Boca abierta con la lengua afuera
    var LINK_BARK = LINK.slice();
    LINK_BARK[20] = "....KKKSPPPSKKK.......";
    LINK_BARK[21] = "....KKKKPPPKKK........";
    var RUN_A = [
        "...............K....",
        "..............KK....",
        "..............KKKKK.",
        "K............KKBKKK.",
        ".K...........KKKKKKK",
        ".KKKKKKKKKKKKWWKKK..",
        "..KKKKKKKKKKKWWWK...",
        "..KKKKKKKKKKWWWK....",
        "..KKK.......KKK.....",
        ".KK..K.....K..KK....",
        "WW....W...W....WW..."
    ];
    var RUN_B = RUN_A.slice(0, 8).concat([
        "...KKK....KKK.......",
        "...K.KK..KK.K.......",
        "...W..W..W..W......."
    ]);
    var SLEEP = [
        "...............K....",
        "..............KK....",
        "K............KKKKKK.",
        ".K.......KKKKKKGKKK.",
        ".KKKKKKKKKKKKKKKKKKK",
        "..KKKKKKKKKKKWWKKKK.",
        "..KKKKKKKKKKWWWWK...",
        "...WW.......WWWW...."
    ];
    var BALL = [
        ".OOOO.",
        "OWOOOO",
        "OWOOOO",
        "OOOOOO",
        "OOOOOO",
        ".OOOO."
    ];
    var CAT_FRONT = [
        "..K.........K...",
        "..KK.......KK...",
        "..KPK.....KPK...",
        "..KKKKKKKKKKK...",
        ".KKKKKWWWKKKKK..",
        ".KKKKWWWWWKKKK..",
        ".KYYKWWWWWKYYK..",
        ".KKWWWWWWWWWKK..",
        ".KWWWWWNWWWWWK..",
        ".KWWWWKWKWWWWK..",
        "..KWWWWWWWWWK...",
        "...KKWWWWWKK....",
        "...KWWWWWWWK....",
        "..KWWWWWWWWWK...",
        "..KWWKWWWKWWK...",
        "..KWWKWWWKWWK..."
    ];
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
        ".ms-egg-dog{position:fixed;left:12%;bottom:0;z-index:130;width:96px;transform:translateY(110%);visibility:hidden;cursor:pointer;",
        "  filter:drop-shadow(1px 0 0 rgba(255,255,255,.75)) drop-shadow(-1px 0 0 rgba(255,255,255,.75)) drop-shadow(0 -1px 0 rgba(255,255,255,.75))}",
        ".ms-egg-dog .ms-egg-bark{display:none}",
        ".ms-egg-dog.is-barking .ms-egg-idle{display:none}",
        ".ms-egg-dog.is-barking .ms-egg-bark{display:block}",
        ".ms-egg-dog.is-jumping{visibility:visible;animation:ms-egg-jump 2.6s cubic-bezier(.3,.7,.4,1) both}",
        ".ms-egg-bubble{position:absolute;left:78%;bottom:92%;padding:6px 10px;border:3px solid #121519;background:#fff;color:#121519;",
        "  font:700 14px/1 'Courier New',monospace;white-space:nowrap;opacity:0;transform:scale(.6);transform-origin:0 100%;",
        "  transition:opacity .15s,transform .15s;box-shadow:3px 3px 0 #121519}",
        ".ms-egg-dog.is-barking .ms-egg-bubble{opacity:1;transform:none}",
        // Salta y aterriza apoyado en el borde de abajo de la pantalla (sin espacio debajo)
        "@keyframes ms-egg-jump{0%{transform:translateY(110%)}",
        "  16%{transform:translateY(-24px)}24%{transform:translateY(0)}30%{transform:translateY(-8px)}36%{transform:translateY(0)}",
        "  72%{transform:translateY(0)}80%{transform:translateY(-18px)}100%{transform:translateY(110%)}}",
        ".ms-egg-catpop{position:fixed;left:68%;bottom:0;z-index:130;width:84px;transform:translateY(110%);visibility:hidden;pointer-events:none;",
        "  filter:drop-shadow(1px 0 0 rgba(255,255,255,.75)) drop-shadow(-1px 0 0 rgba(255,255,255,.75)) drop-shadow(0 -1px 0 rgba(255,255,255,.75))}",
        ".ms-egg-catpop.is-on{visibility:visible;animation:ms-egg-jump 3s cubic-bezier(.3,.7,.4,1) both}",
        ".ms-egg-catpop .ms-egg-bubble{left:auto;right:78%;transform-origin:100% 100%}",
        ".ms-egg-catpop.is-talking .ms-egg-bubble{opacity:1;transform:none}",
        ".ms-egg-peek{position:fixed;left:50%;bottom:0;z-index:139;width:280px;height:14px;transform:translateX(-50%)}",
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
        ".ms-egg-toast{position:fixed;left:50%;bottom:24px;z-index:140;transform:translate(-50%,calc(100% + 60px));padding:10px 16px;visibility:hidden;",
        "  background:#121519;color:#fff;border:3px solid #e07a1f;box-shadow:4px 4px 0 #e07a1f;font:700 14px/1.3 'Courier New',monospace;",
        "  max-width:min(92vw,420px);text-align:center;pointer-events:none;transition:transform .35s cubic-bezier(.2,.8,.2,1.2),visibility 0s .35s}",
        ".ms-egg-toast.is-on{transform:translate(-50%,0);visibility:visible;transition:transform .35s cubic-bezier(.2,.8,.2,1.2)}",
        ".ms-egg-sleep{display:none;position:absolute;left:58%;bottom:100%;width:80px;cursor:pointer;",
        "  filter:drop-shadow(1px 0 0 rgba(255,255,255,.8)) drop-shadow(-1px 0 0 rgba(255,255,255,.8)) drop-shadow(0 -1px 0 rgba(255,255,255,.8))}",
        "html[data-theme=dark] .ms-egg-sleep{display:block}",
        ".ms-egg-sleep .ms-egg-awake{display:none}",
        ".ms-egg-sleep.is-awake .ms-egg-awake{display:block}.ms-egg-sleep.is-awake .ms-egg-zzz-svg{display:none}",
        ".ms-egg-z{position:absolute;right:-4px;bottom:70%;color:#9fb3d1;font:700 13px 'Courier New',monospace;opacity:0;",
        "  animation:ms-egg-z 3s linear infinite}",
        ".ms-egg-z:nth-of-type(2){animation-delay:1s}.ms-egg-z:nth-of-type(3){animation-delay:2s}",
        ".ms-egg-sleep.is-awake .ms-egg-z{display:none}",
        "@keyframes ms-egg-z{0%{opacity:0;transform:translate(0,0) scale(.7)}20%{opacity:1}100%{opacity:0;transform:translate(14px,-34px) scale(1.2)}}",
        ".ms-egg-sleep .ms-egg-bubble{left:60%}",
        ".ms-egg-chase{position:fixed;left:0;bottom:8px;z-index:130;pointer-events:none;animation:ms-egg-walk 6s linear both}",
        ".ms-egg-chase-dog{width:88px}.ms-egg-chase-dog .ms-egg-b{display:none}",
        ".ms-egg-chase.step .ms-egg-a{display:none}.ms-egg-chase.step .ms-egg-b{display:block}",
        ".ms-egg-ball{position:fixed;left:0;bottom:8px;z-index:130;width:22px;pointer-events:none;animation:ms-egg-walk 5s linear both}",
        ".ms-egg-ball .ms-egg-svg{animation:ms-egg-bounce .5s cubic-bezier(.3,0,.7,1) infinite alternate}",
        "@keyframes ms-egg-bounce{from{transform:translateY(0) rotate(0)}to{transform:translateY(-34px) rotate(180deg)}}",
        "@media (max-width:760px){.ms-egg-dog{width:72px;left:8%}.ms-egg-cat{width:64px}}",
        "@media (prefers-reduced-motion:reduce){.ms-egg-dog.is-jumping{animation:ms-egg-peek 2.6s steps(1) both}",
        "  .ms-egg-cat,.ms-egg-chase,.ms-egg-ball,.ms-egg-z{display:none}",
        "  .ms-egg-catpop.is-on{animation:ms-egg-peek 3s steps(1) both}}",
        "@keyframes ms-egg-peek{0%{transform:translateY(110%)}5%{transform:translateY(0)}95%{transform:translateY(0)}100%{transform:translateY(110%)}}"
    ].join("\n");
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    // --- Contador de secretos ---
    var SECRETS = {
        fondo: "Link salta al final",
        link: "Link viene cuando lo llamás",
        emiliano: "Emiliano de paseo",
        logo: "Logo mareado",
        dormilon: "Link dormilón",
        pelota: "La pelota",
        miau: "Miau de Emiliano"
    };
    var TOTAL = Object.keys(SECRETS).length;
    var found = {};
    try { found = JSON.parse(localStorage.getItem("ms-secrets") || "{}") || {}; } catch (e) { found = {}; }
    var toast = document.createElement("div");
    toast.className = "ms-egg-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
    var toastTimer = null;
    function showToast(text, ms) {
        toast.textContent = text;
        toast.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3200);
    }
    function foundCount() {
        return Object.keys(found).filter(function (k) { return SECRETS[k]; }).length;
    }
    // Zona invisible en el borde de abajo, al centro: muestra el contador al pasar el mouse
    var peek = document.createElement("div");
    peek.className = "ms-egg-peek";
    peek.setAttribute("aria-hidden", "true");
    peek.addEventListener("mouseenter", function () {
        showToast("🐾 Secretos encontrados: " + foundCount() + " de " + TOTAL, 2600);
    });
    document.body.appendChild(peek);
    function secret(id) {
        if (!SECRETS[id] || found[id]) return;
        found[id] = 1;
        try { localStorage.setItem("ms-secrets", JSON.stringify(found)); } catch (e) { }
        var n = foundCount();
        if (n >= TOTAL) {
            setTimeout(function () {
                showToast("🏆 ¡Encontraste los " + TOTAL + " secretos! Link te debe un hueso. Escribinos y contanos 😉", 6000);
                rainPaws(30);
            }, 900);
        } else {
            setTimeout(function () {
                showToast("🐾 Secreto encontrado: " + SECRETS[id] + " (" + n + " de " + TOTAL + ")");
            }, 900);
        }
    }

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
            secret("fondo");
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

    // --- 8. "memito": Emiliano se asoma y dice miau ---
    var catPop = document.createElement("div");
    catPop.className = "ms-egg-catpop";
    catPop.setAttribute("aria-hidden", "true");
    catPop.innerHTML = sprite(CAT_FRONT) + '<span class="ms-egg-bubble">¡Miau!</span>';
    document.body.appendChild(catPop);
    var meows = ["¡Miau!", "Miau, soy Emiliano", "¡Miau miau!", "Prrr... ¡miau!"];
    var meowing = false;
    function meow() {
        if (meowing) return;
        meowing = true;
        catPop.querySelector(".ms-egg-bubble").textContent = meows[Math.floor(Math.random() * meows.length)];
        catPop.classList.remove("is-on", "is-talking");
        void catPop.offsetWidth;
        catPop.classList.add("is-on");
        setTimeout(function () { catPop.classList.add("is-talking"); }, 650);
        setTimeout(function () { catPop.classList.remove("is-talking"); }, 2100);
    }
    catPop.addEventListener("animationend", function () {
        meowing = false;
        catPop.classList.remove("is-on", "is-talking");
    });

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
        if (keys.join() === KONAMI.join()) { keys = []; catWalk(); rainPaws(24); secret("emiliano"); }
        if (k.length === 1) {
            typed = (typed + k).slice(-12);
            if (/emiliano$/.test(typed)) { typed = ""; catWalk(); secret("emiliano"); }
            else if (/link$/.test(typed)) { typed = ""; jump(); secret("link"); }
            else if (/memito$/.test(typed)) { typed = ""; meow(); secret("miau"); }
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
                secret("logo");
            }
        });
        logo.addEventListener("animationend", function (e) {
            if (e.animationName === "ms-egg-spin") e.target.classList.remove("ms-egg-spin");
        });
    }

    // --- 6. Link duerme sobre el pie de página en modo oscuro ---
    var footer = document.querySelector(".ms-footer");
    if (footer) {
        var sleeper = document.createElement("div");
        sleeper.className = "ms-egg-sleep";
        sleeper.setAttribute("role", "button");
        sleeper.setAttribute("tabindex", "0");
        sleeper.setAttribute("aria-label", "Link está durmiendo. Despertalo");
        sleeper.innerHTML = sprite(SLEEP, "ms-egg-zzz-svg") + sprite(LINK_BARK, "ms-egg-awake") +
            '<span class="ms-egg-z">z</span><span class="ms-egg-z">z</span><span class="ms-egg-z">Z</span>' +
            '<span class="ms-egg-bubble">¿Eh? ¡Guau!</span>';
        footer.appendChild(sleeper);
        var wake = function () {
            if (sleeper.classList.contains("is-awake")) return;
            sleeper.classList.add("is-awake", "is-barking");
            secret("dormilon");
            setTimeout(function () { sleeper.classList.remove("is-awake", "is-barking"); }, 1800);
        };
        sleeper.addEventListener("click", wake);
        sleeper.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); wake(); } });
    }
    // El globo del dormilón usa la misma clase que el de Link
    var sleepCss = document.createElement("style");
    sleepCss.textContent = ".ms-egg-sleep.is-barking .ms-egg-bubble{opacity:1;transform:none}";
    document.head.appendChild(sleepCss);

    // --- 7. Diez segundos sin tocar nada: Link persigue una pelota ---
    var idleTimer = null, chasing = false, chased = false;
    function chase() {
        if (chasing || reduceMotion || document.hidden) { resetIdle(); return; }
        chasing = true;
        var ball = document.createElement("div");
        ball.className = "ms-egg-ball";
        ball.innerHTML = sprite(BALL);
        var dogRun = document.createElement("div");
        dogRun.className = "ms-egg-chase ms-egg-chase-dog";
        dogRun.innerHTML = sprite(RUN_A, "ms-egg-a") + sprite(RUN_B, "ms-egg-b");
        dogRun.style.animationDelay = "0.7s";
        document.body.appendChild(ball);
        document.body.appendChild(dogRun);
        var t = setInterval(function () { dogRun.classList.toggle("step"); }, 140);
        dogRun.addEventListener("animationend", function () {
            clearInterval(t);
            ball.remove();
            dogRun.remove();
            chasing = false;
            chased = true;
            secret("pelota");
            resetIdle();
        });
    }
    function resetIdle() {
        clearTimeout(idleTimer);
        // La primera vez a los 10 segundos; después espera más para no cansar
        idleTimer = setTimeout(chase, chased ? 60000 : 10000);
    }
    ["mousemove", "keydown", "scroll", "touchstart", "click"].forEach(function (ev) {
        window.addEventListener(ev, resetIdle, { passive: true });
    });
    resetIdle();

    // --- 5. Saludo en la consola ---
    if (window.console && console.log) {
        console.log("%c🐾 ¡Hola! Soy Link.", "font:700 16px monospace;color:#e07a1f");
        console.log("%cSi estás mirando el código, nos llevamos bien. Escribinos: contacto@memitosoftware.com.uy\n" +
            "Pista: hay " + TOTAL + " secretos. Probá escribir \"link\" o \"emiliano\" en la página. 😉", "font:13px monospace");
    }
})();
