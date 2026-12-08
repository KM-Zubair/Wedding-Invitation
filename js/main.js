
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


    /* ========================================
       WEDDING CONFIGURATION
       ======================================== */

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


    /* ========================================
       ENVELOPE OPENING
       ======================================== */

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

        audio.addEventListener("play", reflectAudio);
        audio.addEventListener("pause", reflectAudio);

        musicButton.addEventListener("click", () => {
            if (audio.paused) {
                audio.play().catch(() => {});
            } else {
                audio.pause();
            }
        });
    }


    function finishOpening() {

        clearTimeout(openingTimer);

        entrance.classList.add("done");

        entrance.setAttribute("aria-hidden", "true");
        entrance.inert = true;

        site.inert = false;

        document.body.classList.remove("locked");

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


    /* Both the envelope and text are clickable */

    $("open-invitation").addEventListener(
        "click",
        openInvitation
    );

    $("open-label").addEventListener(
        "click",
        openInvitation
    );


    /* REPLAY THE INVITATION */

    $("replay").addEventListener("click", () => {

        clearTimeout(openingTimer);

        opening = false;

        entrance.classList.remove(
            "done",
            "opening"
        );

        entrance.removeAttribute("aria-hidden");

        entrance.inert = false;
        site.inert = true;

        document.body.classList.add("locked");

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        entrance.scrollTop = 0;

        $("open-invitation").focus({
            preventScroll: true
        });
    });


    /* ========================================
       LIVE COUNTDOWN
       ======================================== */

    const target = Date.parse(c.weddingDate);

    if (Number.isFinite(target)) {

        set(
            "countdown-note",
            formatDate(c.weddingDate)
        );

        const updateCountdown = () => {

            const seconds = Math.max(
                0,
                Math.floor((target - Date.now()) / 1000)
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
                    Math.floor(seconds % 86400 / 3600)
                ).padStart(2, "0")
            );

            set(
                "minutes",
                String(
                    Math.floor(seconds % 3600 / 60)
                ).padStart(2, "0")
            );

            set(
                "seconds",
                String(seconds % 60).padStart(2, "0")
            );

            if (seconds === 0) {
                set(
                    "countdown-note",
                    "The day of celebration has arrived."
                );
            }
        };

        updateCountdown();

        setInterval(updateCountdown, 1000);
    }


    /* ========================================
       FILE DOWNLOAD HELPERS
       ======================================== */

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
                event.name + " — " + c.groom + " & " + c.bride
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
            event.name.toLowerCase().replace(/\s+/g, "-") + ".ics",
            content,
            "text/calendar;charset=utf-8"
        );
    }


    /* ========================================
       WEDDING & RECEPTION
       ======================================== */

    const placeholder = $("events-placeholder");

    events.forEach((event, index) => {

        const section = el(
            "section",
            "frame section-dark event-frame"
        );

        section.id = index === 0
            ? "events"
            : `event-${index + 1}`;

        section.dataset.frameLabel = event.name;

        const content = el(
            "div",
            "section-content reveal"
        );

        content.append(
            el("p", "eyebrow", "Together in celebration"),
            el("h2", "", "The Wedding Festivities")
        );

        const card = el(
            "article",
            "event-card"
        );


        /* Event icon */

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        svg.setAttribute("class", "event-icon");
        svg.setAttribute("viewBox", "0 0 48 48");
        svg.setAttribute("aria-hidden", "true");

        const use = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "use"
        );

        const icon = ["rings", "flower"].includes(event.icon)
            ? event.icon
            : "flower";

        use.setAttribute(
            "href",
            `#icon-${icon}`
        );

        svg.append(use);

        card.append(
            svg,

            el("h3", "", event.name),

            el("p", "", event.note || ""),

            el(
                "p",
                "event-detail",
                formatDate(event.date) ||
                    "Date & time to be announced"
            ),

            el(
                "p",
                "event-detail",
                event.venue || "Venue to be announced"
            )
        );


        /* Calendar and directions buttons */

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
            directions.rel = "noopener noreferrer";

            actions.append(directions);
        }

        if (actions.childElementCount) {
            card.append(actions);
        }

        content.append(card);

        if (!formatDate(event.date) || !event.venue) {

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


        /* Add event to RSVP options */

        const option = el(
            "option",
            "",
            event.name
        );

        option.value = event.name;

        $("rsvp-event").append(option);
    });

    placeholder.remove();


    /* ========================================
       VENUE INFORMATION
       ======================================== */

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
                el("p", "eyebrow", event.name),

                el(
                    "h3",
                    "",
                    event.venue || "Venue details"
                ),

                el("p", "", event.address || "")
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
                link.rel = "noopener noreferrer";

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

            section.id = `venue-${index + 2}`;
            section.dataset.frameLabel = "Venue";

            const content = el(
                "div",
                "section-content reveal"
            );

            content.append(
                el("p", "eyebrow", "Where we gather"),
                el("h2", "", "Venue & Directions"),
                createVenue(event)
            );

            section.append(content);

            lastVenue.after(section);

            lastVenue = section;
        });
    }


    /* ========================================
       FULL-SCREEN PAGE NAVIGATION
       ======================================== */

    const frames = () =>
        all("main > .frame")
            .filter(node => !node.hidden);

    let active = 0;


    function updateFrames() {

        const list = frames();

        if (!list.length) {
            return;
        }

        const midpoint = window.innerHeight / 2;

        let nearest = Infinity;

        list.forEach((node, index) => {

            const rect =
                node.getBoundingClientRect();

            const distance = Math.abs(
                rect.top +
                Math.min(rect.height, innerHeight) / 2 -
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

        $("prev-frame").disabled = active === 0;

        $("next-frame").disabled =
            active === list.length - 1;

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
                link.removeAttribute("aria-current");
            }
        });
    }


    function goFrame(index) {

        const list = frames();

        const position = Math.max(
            0,
            Math.min(list.length - 1, index)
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

    updateFrames();


    /* ========================================
       RSVP FORM
       ======================================== */

    const dialog = $("rsvp-dialog");

    $("open-rsvp").addEventListener(
        "click",
        () => dialog.showModal()
    );

    $("close-rsvp").addEventListener(
        "click",
        () => dialog.close()
    );


    /* Desktop keyboard navigation */

    window.addEventListener("keydown", event => {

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
    });


    /* RSVP contact settings */

    const whatsapp = String(
        c.rsvpWhatsApp || ""
    ).replace(/\D/g, "");

    const email = String(
        c.rsvpEmail || ""
    ).trim();

    const validEmail =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const hasContact =
        whatsapp.length >= 8 || validEmail;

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


    /* Prepare RSVP response */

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

            set("response-text", response);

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
                send.rel = "noopener noreferrer";

                send.textContent = "Open WhatsApp";

            } else if (validEmail) {

                send.href =
                    `mailto:${email}?subject=${
                        encodeURIComponent("Wedding RSVP")
                    }&body=${
                        encodeURIComponent(response)
                    }`;

                send.textContent = "Open Email";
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


    /* Copy RSVP response */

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

                    const temporary = el("textarea");

                    temporary.value = response;

                    dialog.append(temporary);

                    temporary.select();

                    const copied =
                        document.execCommand("copy");

                    temporary.remove();

                    if (!copied) {
                        throw new Error("Copy failed");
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


    /* Download RSVP response */

    $("download-response").addEventListener(
        "click",
        () => {

            saveFile(
                "wedding-rsvp.txt",
                response
            );
        }
    );


    /* ========================================
       CINEMATIC SCROLL REVEALS
       ======================================== */

    if (
        "IntersectionObserver" in window &&
        !reduced.matches
    ) {

        document.documentElement.classList.add("js");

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
