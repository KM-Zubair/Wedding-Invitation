
(() => {
    "use strict";

    const c = window.WEDDING;

    const $ = id => document.getElementById(id);

    const all = selector =>
        Array.from(document.querySelectorAll(selector));

    const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const set = (id, value) => {
        const node = $(id);

        if (node) {
            node.textContent = value;
        }
    };

    const el = (tag, className, text) => {
        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text != null) {
            node.textContent = text;
        }

        return node;
    };

    const cleanUrl = value => {
        try {
            const url = new URL(value);

            return ["https:", "http:"].includes(url.protocol)
                ? url.href
                : "";
        } catch {
            return "";
        }
    };


    /* =========================================
       WEDDING CONFIGURATION
       ========================================= */

    const guest = (
        new URLSearchParams(location.search).get("guest") || ""
    ).trim().slice(0, 100);

    const events = (
        Array.isArray(c.events) ? c.events : []
    ).filter(event => event && event.name);

    const formatDate = value => {

        if (!value || !Number.isFinite(Date.parse(value))) {
            return "";
        }

        try {
            return new Intl.DateTimeFormat("en-GB", {
                dateStyle: "full",
                timeStyle: "short",
                timeZone: c.timezone
            }).format(new Date(value));

        } catch {
            return "";
        }
    };

    const dateOnly = value => {

        if (!value || !Number.isFinite(Date.parse(value))) {
            return "";
        }

        try {
            return new Intl.DateTimeFormat("en-GB", {
                dateStyle: "long",
                timeZone: c.timezone
            }).format(new Date(value));

        } catch {
            return "";
        }
    };

    all("[data-groom]").forEach(node => {
        node.textContent = c.groom;
    });

    all("[data-bride]").forEach(node => {
        node.textContent = c.bride;
    });

    all("[data-initial]").forEach(node => {
        node.textContent =
            c.monogram[Number(node.dataset.initial)] || "";
    });

    document.title =
        `${c.groom} & ${c.bride} | Wedding Invitation`;

    set(
        "bride-nickname",
        c.brideNickname ? `(${c.brideNickname})` : ""
    );

    $("bride-nickname").hidden = !c.brideNickname;

    set("invitation-copy", c.invitation);
    set("closing-copy", c.closing);

    set(
        "hero-date",
        dateOnly(c.weddingDate) || "Date to be announced"
    );


    /* PERSONALIZED GUEST INVITATION */

    if (guest) {

        set(
            "personal-invite",
            `Dear ${guest}, you are warmly invited.`
        );

        $("personal-invite").hidden = false;
        $("rsvp-name").value = guest;
    }


    /* COUPLE PORTRAIT */

    if (c.photo) {

        const photo = $("couple-photo");

        photo.addEventListener("error", () => {
            $("portrait-wrap").hidden = true;
        });

        photo.src = c.photo;

        if (photo.complete && photo.naturalWidth === 0) {
            $("portrait-wrap").hidden = true;
        }

    } else {

        $("portrait-wrap").hidden = true;
    }


    /* OPTIONAL FAMILY INFORMATION */

    if (c.groomFamily || c.brideFamily) {

        const family = $("family-details");

        family.hidden = false;

        [c.groomFamily, c.brideFamily]
            .filter(Boolean)
            .forEach(value => {
                family.append(el("p", "", value));
            });
    }


    /* OPTIONAL DRESS CODE */

    if (c.dressCode) {

        $("attire").hidden = false;

        set("dress-code", c.dressCode);
    }


    /* OPTIONAL RSVP DEADLINE */

    if (c.rsvpDeadline) {

        $("rsvp-deadline").hidden = false;

        set(
            "rsvp-deadline",
            `Kindly respond by ${
                dateOnly(c.rsvpDeadline) || c.rsvpDeadline
            }.`
        );
    }


    /* =========================================
       THE ENCHANTED UNION
       GOLDEN BUTTERFLIES & CELESTIAL STARDUST
       ========================================= */

    const magicSettings = {

        butterflies: 7,

        fallingStars: 32,

        fireflies: 24,

        enabled: true

    };

    const portraitSection = $("portrait");

    let magicActive = false;

    let magicLayer = null;


    /* ANIMATION STYLES */

    const magicStyles = document.createElement("style");

    magicStyles.id = "enchanted-union-styles";

    magicStyles.textContent = `

        #portrait {
            position: relative;
            isolation: isolate;
            overflow: hidden;
        }

        #portrait .section-content {
            position: relative;
            z-index: 2;
        }

        .wedding-magic-layer {
            position: absolute;
            inset: 0;
            z-index: 1;
            overflow: hidden;
            pointer-events: none;
        }


        /* CINEMATIC PORTRAIT REVEAL */

        .portrait-magic-active .portrait-arch {
            animation:
                enchantedPortrait 2s
                cubic-bezier(.22,.61,.36,1)
                both;
        }

        .portrait-magic-active .portrait-inner {
            animation:
                enchantedFrameGlow 5s
                ease-in-out infinite;
        }

        @keyframes enchantedPortrait {

            0% {
                opacity: 0;
                transform: scale(.91);
                filter: blur(5px);
            }

            100% {
                opacity: 1;
                transform: scale(1);
                filter: blur(0);
            }
        }

        @keyframes enchantedFrameGlow {

            0%, 100% {
                box-shadow:
                    0 0 12px #c99e4933;
            }

            50% {
                box-shadow:
                    0 0 35px #ebbd6377,
                    0 0 65px #d9a64d22;
            }
        }


        /* GOLDEN BUTTERFLIES */

        .royal-butterfly {
            position: absolute;

            width: var(--butterfly-size);

            opacity: 0;

            will-change: transform, opacity;

            filter:
                drop-shadow(0 0 5px #e4b45e88)
                drop-shadow(0 0 12px #e4b45e33);

            animation:
                butterflyFlight
                var(--flight-duration)
                var(--flight-delay)
                ease-in-out infinite;
        }

        .royal-butterfly svg {
            display: block;
            width: 100%;
            overflow: visible;
        }

        .butterfly-left-wing {

            transform-box: view-box;
            transform-origin: 32px 29px;

            animation:
                flutterLeft
                var(--wing-speed)
                ease-in-out infinite;
        }

        .butterfly-right-wing {

            transform-box: view-box;
            transform-origin: 32px 29px;

            animation:
                flutterRight
                var(--wing-speed)
                ease-in-out infinite;
        }


        @keyframes flutterLeft {

            0%, 100% {
                transform: scaleX(1);
            }

            50% {
                transform: scaleX(.18);
            }
        }

        @keyframes flutterRight {

            0%, 100% {
                transform: scaleX(1);
            }

            50% {
                transform: scaleX(.22);
            }
        }


        @keyframes butterflyFlight {

            0% {
                opacity: 0;

                transform:
                    translate3d(0, 70px, 0)
                    rotate(-20deg);
            }

            12% {
                opacity: .92;
            }

            30% {

                transform:
                    translate3d(
                        var(--drift),
                        -10px,
                        0
                    )
                    rotate(13deg);
            }

            55% {

                opacity: 1;

                transform:
                    translate3d(
                        var(--reverse-drift),
                        -100px,
                        0
                    )
                    rotate(-13deg);
            }

            78% {

                opacity: .9;

                transform:
                    translate3d(
                        var(--drift),
                        -175px,
                        0
                    )
                    rotate(20deg);
            }

            100% {

                opacity: 0;

                transform:
                    translate3d(0, -250px, 0)
                    rotate(-15deg);
            }
        }


        /* FALLING CELESTIAL STARDUST */

        .royal-stardust {

            position: absolute;

            top: -30px;

            color: #efd18b;

            line-height: 1;

            opacity: 0;

            text-shadow:
                0 0 5px #ffe3a0,
                0 0 13px #d6a44c;

            will-change: transform, opacity;

            animation:
                celestialFall
                var(--fall-duration)
                var(--fall-delay)
                linear infinite;
        }

        @keyframes celestialFall {

            0% {

                opacity: 0;

                transform:
                    translate3d(0, -30px, 0)
                    rotate(0deg);
            }

            12% {
                opacity: .85;
            }

            50% {

                transform:
                    translate3d(
                        var(--star-drift),
                        50vh,
                        0
                    )
                    rotate(100deg);
            }

            85% {
                opacity: .65;
            }

            100% {

                opacity: 0;

                transform:
                    translate3d(
                        var(--star-drift),
                        calc(100vh + 70px),
                        0
                    )
                    rotate(210deg);
            }
        }


        /* FLOATING GOLDEN FIREFLIES */

        .royal-firefly {

            position: absolute;

            border-radius: 50%;

            background: #ffe6ac;

            box-shadow:
                0 0 6px 1px #edc77788,
                0 0 12px #e7b95877;

            opacity: 0;

            animation:
                celestialTwinkle
                var(--twinkle-duration)
                var(--twinkle-delay)
                ease-in-out infinite;
        }

        @keyframes celestialTwinkle {

            0%, 100% {

                opacity: .12;

                transform:
                    translateY(0)
                    scale(.65);
            }

            50% {

                opacity: .95;

                transform:
                    translateY(-16px)
                    scale(1.2);
            }
        }


        /* SOFT GOLDEN HALO */

        .royal-halo {

            position: absolute;

            top: 50%;
            left: 50%;

            width: min(85vw, 570px);

            aspect-ratio: 1;

            border-radius: 50%;

            background:
                radial-gradient(
                    circle,
                    #d9ad5530 0%,
                    #c89b4812 38%,
                    transparent 70%
                );

            transform: translate(-50%, -50%);

            animation:
                haloBreathe
                6s ease-in-out infinite;
        }

        @keyframes haloBreathe {

            0%, 100% {
                opacity: .35;
            }

            50% {
                opacity: .9;
            }
        }


        /* MOBILE OPTIMIZATION */

        @media (max-width: 700px) {

            .royal-butterfly {
                filter:
                    drop-shadow(
                        0 0 4px #e4b45e88
                    );
            }
        }


        /* REDUCED MOTION ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {

            .wedding-magic-layer {
                display: none !important;
            }

            .portrait-magic-active .portrait-arch,
            .portrait-magic-active .portrait-inner {

                animation: none !important;

                opacity: 1;
                transform: none;
                filter: none;
            }
        }

    `;

    document.head.append(magicStyles);


    /* ORIGINAL GOLDEN BUTTERFLY ARTWORK */

    const butterflySVG = `

        <svg viewBox="0 0 64 54"
             xmlns="http://www.w3.org/2000/svg"
             aria-hidden="true">

            <g class="butterfly-left-wing">

                <path
                    d="M32 29
                       C22 4 7 -2 4 12
                       C-1 25 15 36 32 29Z"
                    fill="#d6a448"
                    fill-opacity=".35"
                    stroke="#f4d38e"
                    stroke-width="1.1"/>

                <path
                    d="M32 29
                       C13 21 3 35 13 45
                       C24 56 30 40 32 29Z"
                    fill="#d6a448"
                    fill-opacity=".45"
                    stroke="#efd08b"
                    stroke-width="1.1"/>

                <g fill="none"
                   stroke="#ffe1a0"
                   stroke-width=".7"
                   opacity=".9">

                    <path d="M32 29 Q15 18 7 9"/>
                    <path d="M32 29 Q10 30 5 19"/>
                    <path d="M32 29 Q20 38 15 46"/>
                    <path d="M12 12 Q12 25 24 25"/>
                    <path d="M13 33 Q20 42 27 34"/>
                    <path d="M20 10 Q17 20 26 22"/>

                </g>

                <g fill="#ffe6aa">

                    <circle cx="9" cy="10" r="1.2"/>
                    <circle cx="12" cy="24" r=".9"/>
                    <circle cx="16" cy="43" r="1.1"/>

                </g>

            </g>


            <g class="butterfly-right-wing">

                <path
                    d="M32 29
                       C42 4 57 -2 60 12
                       C65 25 49 36 32 29Z"
                    fill="#d6a448"
                    fill-opacity=".35"
                    stroke="#f4d38e"
                    stroke-width="1.1"/>

                <path
                    d="M32 29
                       C51 21 61 35 51 45
                       C40 56 34 40 32 29Z"
                    fill="#d6a448"
                    fill-opacity=".45"
                    stroke="#efd08b"
                    stroke-width="1.1"/>

                <g fill="none"
                   stroke="#ffe1a0"
                   stroke-width=".7"
                   opacity=".9">

                    <path d="M32 29 Q49 18 57 9"/>
                    <path d="M32 29 Q54 30 59 19"/>
                    <path d="M32 29 Q44 38 49 46"/>
                    <path d="M52 12 Q52 25 40 25"/>
                    <path d="M51 33 Q44 42 37 34"/>
                    <path d="M44 10 Q47 20 38 22"/>

                </g>

                <g fill="#ffe6aa">

                    <circle cx="55" cy="10" r="1.2"/>
                    <circle cx="52" cy="24" r=".9"/>
                    <circle cx="48" cy="43" r="1.1"/>

                </g>

            </g>


            <!-- Butterfly body -->

            <ellipse
                cx="32"
                cy="30"
                rx="1.8"
                ry="10"
                fill="#efd08b"/>

            <circle
                cx="32"
                cy="19"
                r="2"
                fill="#ffe5a6"/>

            <g fill="none"
               stroke="#f4d38e"
               stroke-width=".8">

                <path d="M31 19 Q27 11 24 12"/>

                <path d="M33 19 Q37 11 40 12"/>

            </g>

        </svg>
    `;


    /* RANDOM RANGE HELPER */

    const random = (minimum, maximum) =>
        minimum + Math.random() * (maximum - minimum);


    /* CREATE A GOLDEN BUTTERFLY */

    function createButterfly(index) {

        const butterfly = el(
            "div",
            "royal-butterfly"
        );

        const mobile = innerWidth <= 700;

        const leftSide = index % 2 === 0;

        const size = mobile
            ? random(20, 34)
            : random(30, 52);

        const drift = mobile
            ? random(5, 13)
            : random(18, 50);

        butterfly.innerHTML = butterflySVG;

        butterfly.style.setProperty(
            "--butterfly-size",
            `${size}px`
        );

        butterfly.style.setProperty(
            "--flight-duration",
            `${random(7, 13)}s`
        );

        butterfly.style.setProperty(
            "--flight-delay",
            `${random(0, 4)}s`
        );

        butterfly.style.setProperty(
            "--wing-speed",
            `${random(.48, .85)}s`
        );

        butterfly.style.setProperty(
            "--drift",
            `${leftSide ? drift : -drift}px`
        );

        butterfly.style.setProperty(
            "--reverse-drift",
            `${leftSide ? -drift : drift}px`
        );

        butterfly.style.top =
            `${random(40, 92)}%`;

        if (leftSide) {

            butterfly.style.left = mobile
                ? `${random(2, 8)}%`
                : `${random(8, 25)}%`;

        } else {

            butterfly.style.right = mobile
                ? `${random(2, 8)}%`
                : `${random(8, 25)}%`;
        }

        return butterfly;
    }


    /* CREATE FALLING GOLDEN STARS */

    function createStardust(index) {

        const star = el(
            "span",
            "royal-stardust",
            index % 4 === 0 ? "✧" : "✦"
        );

        const mobile = innerWidth <= 700;

        star.style.fontSize =
            `${random(3, mobile ? 8 : 11)}px`;

        star.style.left = index % 2 === 0

            ? `${random(1, 25)}%`

            : `${random(75, 99)}%`;

        star.style.setProperty(
            "--fall-duration",
            `${random(6, 13)}s`
        );

        star.style.setProperty(
            "--fall-delay",
            `${random(0, 6)}s`
        );

        star.style.setProperty(
            "--star-drift",
            `${random(-25, 25)}px`
        );

        return star;
    }


    /* CREATE TWINKLING FIREFLIES */

    function createFirefly() {

        const firefly = el(
            "i",
            "royal-firefly"
        );

        const size = random(1, 3);

        firefly.style.width = `${size}px`;

        firefly.style.height = `${size}px`;

        firefly.style.left =
            `${random(2, 98)}%`;

        firefly.style.top =
            `${random(5, 95)}%`;

        firefly.style.setProperty(
            "--twinkle-duration",
            `${random(2.5, 6)}s`
        );

        firefly.style.setProperty(
            "--twinkle-delay",
            `${random(0, 4)}s`
        );

        return firefly;
    }


    /* START THE ENCHANTED PORTRAIT */

    function startMagic() {

        if (
            magicActive ||
            !magicSettings.enabled ||
            reduced.matches ||
            !portraitSection ||
            $("portrait-wrap").hidden
        ) {
            return;
        }

        magicActive = true;

        magicLayer = el(
            "div",
            "wedding-magic-layer"
        );

        magicLayer.setAttribute(
            "aria-hidden",
            "true"
        );

        magicLayer.append(
            el("div", "royal-halo")
        );


        /* Golden butterflies */

        for (
            let i = 0;
            i < magicSettings.butterflies;
            i++
        ) {

            magicLayer.append(
                createButterfly(i)
            );
        }


        /* Falling celestial stars */

        for (
            let i = 0;
            i < magicSettings.fallingStars;
            i++
        ) {

            magicLayer.append(
                createStardust(i)
            );
        }


        /* Golden fireflies */

        for (
            let i = 0;
            i < magicSettings.fireflies;
            i++
        ) {

            magicLayer.append(
                createFirefly()
            );
        }

        portraitSection.prepend(
            magicLayer
        );

        portraitSection.classList.add(
            "portrait-magic-active"
        );
    }


    /* STOP ANIMATIONS WHEN LEAVING */

    function stopMagic() {

        magicActive = false;

        if (magicLayer) {

            magicLayer.remove();

            magicLayer = null;
        }

        portraitSection?.classList.remove(
            "portrait-magic-active"
        );
    }


    /* ACTIVATE ONLY ON THE PORTRAIT PAGE */

    function updateMagic(currentPage) {

        if (
            currentPage === "portrait" &&
            !$("site").inert &&
            !document.hidden
        ) {

            startMagic();

        } else {

            stopMagic();
        }
    }


    /* =========================================
       ENVELOPE OPENING
       ========================================= */

    const entrance = $("entrance");

    const site = $("site");

    let opening = false;

    let openingTimer;

    let audio = null;


    /* OPTIONAL BACKGROUND AUDIO */

    if (c.music) {

        audio = new Audio(c.music);

        audio.loop = true;

        audio.preload = "none";

        const musicButton = $("music-toggle");

        musicButton.hidden = false;

        const reflectAudio = () => {

            musicButton.textContent =
                audio.paused ? "♫" : "Ⅱ";

            musicButton.setAttribute(
                "aria-pressed",
                String(!audio.paused)
            );

            musicButton.setAttribute(
                "aria-label",
                audio.paused
                    ? "Play background audio"
                    : "Pause background audio"
            );
        };

        audio.addEventListener(
            "play",
            reflectAudio
        );

        audio.addEventListener(
            "pause",
            reflectAudio
        );

        musicButton.addEventListener(
            "click",
            () => {

                if (audio.paused) {

                    audio.play().catch(() => {});

                } else {

                    audio.pause();
                }
            }
        );
    }


    function finishOpening() {

        clearTimeout(openingTimer);

        entrance.classList.add("done");

        entrance.setAttribute(
            "aria-hidden",
            "true"
        );

        entrance.inert = true;

        site.inert = false;

        document.body.classList.remove(
            "locked"
        );

        opening = false;

        all("#blessing .reveal").forEach(node => {

            node.classList.add("visible");
        });

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        $("home").focus({
            preventScroll: true
        });

        updateFrames();
    }


    function openInvitation() {

        if (
            opening ||
            entrance.classList.contains("done")
        ) {
            return;
        }

        opening = true;

        if (audio) {

            audio.play().catch(() => {});
        }

        if (reduced.matches) {

            finishOpening();

            return;
        }

        entrance.classList.add("opening");

        openingTimer = setTimeout(
            finishOpening,
            1650
        );
    }


    /* CLICKABLE ENVELOPE AND OPENING TEXT */

    $("open-invitation").addEventListener(
        "click",
        openInvitation
    );

    $("open-label")?.addEventListener(
        "click",
        openInvitation
    );


    /* REPLAY THE INVITATION */

    $("replay").addEventListener(
        "click",
        () => {

            clearTimeout(openingTimer);

            stopMagic();

            opening = false;

            entrance.classList.remove(
                "done",
                "opening"
            );

            entrance.removeAttribute(
                "aria-hidden"
            );

            entrance.inert = false;

            site.inert = true;

            document.body.classList.add(
                "locked"
            );

            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

            entrance.scrollTop = 0;

            $("open-invitation").focus({
                preventScroll: true
            });
        }
    );


    /* =========================================
       LIVE WEDDING COUNTDOWN
       ========================================= */

    const target = Date.parse(c.weddingDate);

    if (Number.isFinite(target)) {

        set(
            "countdown-note",
            formatDate(c.weddingDate)
        );

        const updateCountdown = () => {

            const seconds = Math.max(
                0,
                Math.floor(
                    (target - Date.now()) / 1000
                )
            );

            set(
                "days",
                String(
                    Math.floor(seconds / 86400)
                ).padStart(2, "0")
            );

            set(
                "hours",
                String(
                    Math.floor(
                        seconds % 86400 / 3600
                    )
                ).padStart(2, "0")
            );

            set(
                "minutes",
                String(
                    Math.floor(
                        seconds % 3600 / 60
                    )
                ).padStart(2, "0")
            );

            set(
                "seconds",
                String(
                    seconds % 60
                ).padStart(2, "0")
            );

            if (seconds === 0) {

                set(
                    "countdown-note",
                    "The day of celebration has arrived."
                );
            }
        };

        updateCountdown();

        setInterval(
            updateCountdown,
            1000
        );
    }


    /* =========================================
       FILE DOWNLOAD HELPERS
       ========================================= */

    function saveFile(
        name,
        text,
        type = "text/plain;charset=utf-8"
    ) {

        const url = URL.createObjectURL(
            new Blob([text], { type })
        );

        const link = el("a");

        link.href = url;

        link.download = name;

        document.body.append(link);

        link.click();

        link.remove();

        setTimeout(() => {

            URL.revokeObjectURL(url);

        }, 1000);
    }


    /* CALENDAR INVITATION */

    function calendar(event) {

        const start = new Date(event.date);

        if (!Number.isFinite(start.getTime())) {

            return;
        }

        const stamp = date =>
            date.toISOString()
                .replace(/[-:]/g, "")
                .replace(/\.\d{3}/, "");

        const escapeText = value =>
            String(value || "")
                .replace(/\\/g, "\\\\")
                .replace(/\r?\n/g, "\\n")
                .replace(/,/g, "\\,")
                .replace(/;/g, "\\;");

        let end = Date.parse(event.endDate);

        if (
            !Number.isFinite(end) ||
            end <= start.getTime()
        ) {

            end = start.getTime() + 7200000;
        }

        const content = [

            "BEGIN:VCALENDAR",

            "VERSION:2.0",

            "PRODID:-//Royal Wedding Invitation//EN",

            "BEGIN:VEVENT",

            `UID:${start.getTime()}-${events.indexOf(event)}@wedding-invitation`,

            `DTSTAMP:${stamp(new Date())}`,

            `DTSTART:${stamp(start)}`,

            `DTEND:${stamp(new Date(end))}`,

            `SUMMARY:${escapeText(
                event.name + " — " +
                c.groom + " & " + c.bride
            )}`,

            `LOCATION:${escapeText(
                [event.venue, event.address]
                    .filter(Boolean)
                    .join(", ")
            )}`,

            `DESCRIPTION:${escapeText(event.note)}`,

            "END:VEVENT",

            "END:VCALENDAR",

            ""

        ].join("\r\n");

        saveFile(
            event.name.toLowerCase()
                .replace(/\s+/g, "-") + ".ics",

            content,

            "text/calendar;charset=utf-8"
        );
    }


    /* =========================================
       WEDDING & RECEPTION
       ========================================= */

    const placeholder = $("events-placeholder");

    events.forEach((event, index) => {

        const section = el(
            "section",
            "frame section-dark event-frame"
        );

        section.id = index === 0
            ? "events"
            : `event-${index + 1}`;

        section.dataset.frameLabel =
            event.name;

        const content = el(
            "div",
            "section-content reveal"
        );

        content.append(

            el(
                "p",
                "eyebrow",
                "Together in celebration"
            ),

            el(
                "h2",
                "",
                "The Wedding Festivities"
            )
        );

        const card = el(
            "article",
            "event-card"
        );


        /* EVENT ICON */

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        svg.setAttribute(
            "class",
            "event-icon"
        );

        svg.setAttribute(
            "viewBox",
            "0 0 48 48"
        );

        svg.setAttribute(
            "aria-hidden",
            "true"
        );

        const use = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "use"
        );

        const icon = [
            "rings",
            "flower"
        ].includes(event.icon)

            ? event.icon

            : "flower";

        use.setAttribute(
            "href",
            `#icon-${icon}`
        );

        svg.append(use);

        card.append(

            svg,

            el(
                "h3",
                "",
                event.name
            ),

            el(
                "p",
                "",
                event.note || ""
            ),

            el(
                "p",
                "event-detail",
                formatDate(event.date) ||
                    "Date & time to be announced"
            ),

            el(
                "p",
                "event-detail",
                event.venue ||
                    "Venue to be announced"
            )
        );


        /* CALENDAR AND DIRECTIONS */

        const actions = el(
            "div",
            "event-actions"
        );

        if (formatDate(event.date)) {

            const addCalendar = el(
                "button",
                "secondary",
                "Add to Calendar"
            );

            addCalendar.addEventListener(
                "click",
                () => calendar(event)
            );

            actions.append(addCalendar);
        }

        const maps = cleanUrl(event.maps);

        if (maps) {

            const directions = el(
                "a",
                "secondary",
                "Directions ↗"
            );

            directions.href = maps;

            directions.target = "_blank";

            directions.rel =
                "noopener noreferrer";

            actions.append(directions);
        }

        if (actions.childElementCount) {

            card.append(actions);
        }

        content.append(card);

        if (
            !formatDate(event.date) ||
            !event.venue
        ) {

            content.append(
                el(
                    "p",
                    "subnote",
                    "Details will be updated once confirmed."
                )
            );
        }

        section.append(content);

        placeholder.before(section);


        /* RSVP EVENT OPTIONS */

        const option = el(
            "option",
            "",
            event.name
        );

        option.value = event.name;

        $("rsvp-event").append(option);
    });

    placeholder.remove();


    /* =========================================
       VENUE INFORMATION
       ========================================= */

    const venues = events.filter(event =>

        event.venue ||

        event.address ||

        cleanUrl(event.maps)
    );

    if (venues.length) {

        $("venue-note").hidden = true;

        const createVenue = event => {

            const entry = el(
                "article",
                "venue-entry"
            );

            entry.append(

                el(
                    "p",
                    "eyebrow",
                    event.name
                ),

                el(
                    "h3",
                    "",
                    event.venue || "Venue details"
                ),

                el(
                    "p",
                    "",
                    event.address || ""
                )
            );

            const maps = cleanUrl(event.maps);

            if (maps) {

                const link = el(
                    "a",
                    "primary",
                    "View Location ↗"
                );

                link.href = maps;

                link.target = "_blank";

                link.rel =
                    "noopener noreferrer";

                entry.append(link);
            }

            return entry;
        };

        $("venues-list").append(
            createVenue(venues[0])
        );

        let lastVenue = $("venue");

        venues.slice(1).forEach((event, index) => {

            const section = el(
                "section",
                "frame section-light venue-section"
            );

            section.id =
                `venue-${index + 2}`;

            section.dataset.frameLabel =
                "Venue";

            const content = el(
                "div",
                "section-content reveal"
            );

            content.append(

                el(
                    "p",
                    "eyebrow",
                    "Where we gather"
                ),

                el(
                    "h2",
                    "",
                    "Venue & Directions"
                ),

                createVenue(event)
            );

            section.append(content);

            lastVenue.after(section);

            lastVenue = section;
        });
    }


    /* =========================================
       FULL-SCREEN PAGE NAVIGATION
       ========================================= */

    const frames = () =>

        all("main > .frame")
            .filter(node => !node.hidden);

    let active = 0;


    function updateFrames() {

        const list = frames();

        if (!list.length) {

            return;
        }

        const midpoint =
            window.innerHeight / 2;

        let nearest = Infinity;

        list.forEach((node, index) => {

            const rect =
                node.getBoundingClientRect();

            const distance = Math.abs(

                rect.top +

                Math.min(
                    rect.height,
                    innerHeight
                ) / 2 -

                midpoint
            );

            if (distance < nearest) {

                nearest = distance;

                active = index;
            }
        });

        set(
            "frame-label",
            list[active].dataset.frameLabel
        );

        set(
            "frame-number",

            `${String(active + 1).padStart(2, "0")} / ${
                String(list.length).padStart(2, "0")
            }`
        );

        $("frame-progress").style.width =

            `${(active + 1) / list.length * 100}%`;

        $("prev-frame").disabled =
            active === 0;

        $("next-frame").disabled =
            active === list.length - 1;


        /* START OR STOP BUTTERFLIES */

        updateMagic(
            list[active].id
        );


        /* NAVIGATION HIGHLIGHTS */

        all(".topbar nav a").forEach(link => {

            const id =
                link.getAttribute("href").slice(1);

            const current =
                list[active].id;

            const selected =

                current === id ||

                (
                    id === "events" &&
                    current.startsWith("event-")
                ) ||

                (
                    id === "venue" &&
                    current.startsWith("venue-")
                );

            if (selected) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute(
                    "aria-current"
                );
            }
        });
    }


    function goFrame(index) {

        const list = frames();

        const position = Math.max(

            0,

            Math.min(
                list.length - 1,
                index
            )
        );

        const node = list[position];

        if (node) {

            node.scrollIntoView({

                behavior: reduced.matches
                    ? "instant"
                    : "smooth",

                block: "start"
            });
        }
    }


    $("prev-frame").addEventListener(
        "click",
        () => goFrame(active - 1)
    );

    $("next-frame").addEventListener(
        "click",
        () => goFrame(active + 1)
    );


    let ticking = false;

    function scheduleUpdate() {

        if (ticking) {

            return;
        }

        ticking = true;

        requestAnimationFrame(() => {

            updateFrames();

            ticking = false;
        });
    }


    window.addEventListener(

        "scroll",

        scheduleUpdate,

        { passive: true }
    );

    window.addEventListener(

        "resize",

        scheduleUpdate
    );


    /* PAUSE ANIMATIONS WHEN TAB IS HIDDEN */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                stopMagic();

            } else {

                updateFrames();
            }
        }
    );


    /* RESPECT DEVICE MOTION PREFERENCES */

    reduced.addEventListener?.(
        "change",
        () => {

            if (reduced.matches) {

                stopMagic();

            } else {

                updateFrames();
            }
        }
    );

    updateFrames();


    /* =========================================
       RSVP FORM
       ========================================= */

    const dialog = $("rsvp-dialog");

    $("open-rsvp").addEventListener(
        "click",
        () => dialog.showModal()
    );

    $("close-rsvp").addEventListener(
        "click",
        () => dialog.close()
    );


    /* DESKTOP KEYBOARD NAVIGATION */

    window.addEventListener(
        "keydown",
        event => {

            const focused =
                document.activeElement?.tagName;

            if (

                site.inert ||

                dialog.open ||

                event.altKey ||

                event.ctrlKey ||

                event.metaKey ||

                [
                    "INPUT",
                    "TEXTAREA",
                    "SELECT",
                    "BUTTON",
                    "A"
                ].includes(focused)

            ) {

                return;
            }

            const nextKeys = [
                "ArrowDown",
                "PageDown"
            ];

            const previousKeys = [
                "ArrowUp",
                "PageUp"
            ];

            if (nextKeys.includes(event.key)) {

                event.preventDefault();

                goFrame(active + 1);

            } else if (
                previousKeys.includes(event.key)
            ) {

                event.preventDefault();

                goFrame(active - 1);
            }
        }
    );


    /* RSVP CONTACT SETTINGS */

    const whatsapp = String(
        c.rsvpWhatsApp || ""
    ).replace(/\D/g, "");

    const email = String(
        c.rsvpEmail || ""
    ).trim();

    const validEmail =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const hasContact =

        whatsapp.length >= 8 ||

        validEmail;

    if (hasContact) {

        set(
            "rsvp-note",
            "Prepare your response, then send it to the hosts using the message app."
        );
    }


    $("attendance").addEventListener(
        "change",
        () => {

            $("guest-count-label").hidden =

                $("attendance").value ===

                "Regretfully declines";
        }
    );


    let response = "";


    /* PREPARE RSVP RESPONSE */

    $("rsvp-form").addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const form =
                new FormData(event.currentTarget);

            const attendance =
                form.get("attendance");

            const guests =

                attendance === "Regretfully declines"

                    ? "0"

                    : form.get("guests");

            response = [

                `Wedding RSVP — ${c.groom} & ${c.bride}`,

                `Name: ${
                    String(form.get("name")).trim()
                }`,

                `Attendance: ${attendance}`,

                `Number attending: ${guests}`,

                `Event(s): ${form.get("event")}`,

                `Wishes & duas: ${
                    String(
                        form.get("message") || ""
                    ).trim() || "—"
                }`

            ].join("\n");

            set(
                "response-text",
                response
            );

            set(
                "response-status",

                hasContact

                    ? "Your reply is ready. Open the message app to send it."

                    : "Your reply is ready to copy or download. It has not been sent."
            );

            const send = $("send-response");

            send.hidden = !hasContact;

            if (whatsapp.length >= 8) {

                send.href =

                    `https://wa.me/${whatsapp}?text=${
                        encodeURIComponent(response)
                    }`;

                send.target = "_blank";

                send.rel =
                    "noopener noreferrer";

                send.textContent =
                    "Open WhatsApp";

            } else if (validEmail) {

                send.href =

                    `mailto:${email}?subject=${
                        encodeURIComponent("Wedding RSVP")
                    }&body=${
                        encodeURIComponent(response)
                    }`;

                send.textContent =
                    "Open Email";
            }

            $("response-panel").hidden = false;

            $("response-panel").scrollIntoView({

                behavior: reduced.matches
                    ? "instant"
                    : "smooth",

                block: "nearest"
            });
        }
    );


    /* COPY RSVP RESPONSE */

    $("copy-response").addEventListener(
        "click",
        async () => {

            try {

                if (

                    navigator.clipboard &&

                    window.isSecureContext

                ) {

                    await navigator.clipboard.writeText(
                        response
                    );

                } else {

                    const temporary = el(
                        "textarea"
                    );

                    temporary.value = response;

                    dialog.append(temporary);

                    temporary.select();

                    const copied =
                        document.execCommand("copy");

                    temporary.remove();

                    if (!copied) {

                        throw new Error(
                            "Copy failed"
                        );
                    }
                }

                set(
                    "response-status",
                    "Response copied. It has not been sent."
                );

            } catch {

                set(
                    "response-status",
                    "Please select the response text or download it."
                );
            }
        }
    );


    /* DOWNLOAD RSVP RESPONSE */

    $("download-response").addEventListener(
        "click",
        () => {

            saveFile(
                "wedding-rsvp.txt",
                response
            );
        }
    );


    /* =========================================
       CINEMATIC SCROLL REVEALS
       ========================================= */

    if (

        "IntersectionObserver" in window &&

        !reduced.matches

    ) {

        document.documentElement.classList.add(
            "js"
        );

        const observer = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "visible"
                        );

                        observer.unobserve(
                            entry.target
                        );
                    }
                });
            },

            {
                threshold: .06
            }
        );

        all(".reveal").forEach(node => {

            observer.observe(node);
        });
    }

})();
