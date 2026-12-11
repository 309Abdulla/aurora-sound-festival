
/* Aurora Sound Festival 2027 — Seminar 5 stage detail page */
"use strict";

(() => {
    const get = id => document.getElementById(id);
    const data = window.AURORA_DATA;

    // Identify which stage was requested.
    const stageId = new URLSearchParams(location.search).get("id") || "v01";
    const stage = data?.venues?.find(item => item.id === stageId);

    if (!stage || !Array.isArray(data?.programme) ||
        !Array.isArray(data?.performers)) {
        document.title = "Stage not found | Aurora 2027";
        get("stageName").textContent = "Stage not found";
        get("stageDescription").textContent = "Choose a stage from the homepage.";
        get("stageContent").hidden = true;
        get("stageCapacity").textContent = "—";
        get("stageCount").textContent = "—";
        get("stageAddress").textContent = "—";
        return;
    }

    const stageDescriptions = {
        v01: "The larger setting for big sounds, powerful performances and a crowd of music lovers.",
        v02: "A more intimate atmosphere with a varied lineup that goes beyond electronic music."
    };

    const stageImages = {
        v01: "images/main-stage.jpg",
        v02: "images/dome-stage.jpg"
    };

    const artistById = new Map(
        data.performers.map(person => [person.id, person])
    );

    const shows = data.programme
        .filter(show => show.venueId === stageId)
        .sort((a, b) => a.start.localeCompare(b.start));

    const time = iso => String(iso || "").slice(11, 16);

    // Display stage information.
    document.title = `${stage.name} | Aurora Sound Festival 2027`;

    document.querySelector('meta[name="description"]').content =
        `${stage.name} timetable and information for Aurora Sound Festival 2027.`;

    get("breadcrumbStage").textContent = stage.name;
    get("stageName").textContent = stage.name;

    get("stageDescription").textContent =
        stageDescriptions[stageId] || "Explore this festival stage.";

    get("stageCapacity").textContent =
        stage.capacity.toLocaleString("en-US") + " visitors";

    get("stageCount").textContent = String(shows.length);
    get("stageAddress").textContent = stage.address || "Not specified";

    get("stageImage").src =
        stageImages[stageId] || "images/main-stage.jpg";

    get("stageImage").alt =
        `Illustrative concert scene for ${stage.name}`;

    // Default to Friday.
    let chosenDay = "2027-07-09";

    const dayButtons = [
        ...document.querySelectorAll("[data-stage-day]")
    ];

    const list = get("stageShows");

    function renderShows() {
        const filtered = shows.filter(show =>
            chosenDay === "all" || show.date === chosenDay
        );

        get("stageResultCount").textContent =
            `${filtered.length} of ${shows.length} performances`;

        dayButtons.forEach(button => {
            const active = button.dataset.stageDay === chosenDay;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        list.replaceChildren();

        if (!filtered.length) {
            const empty = document.createElement("p");
            empty.textContent = "No performances scheduled on this day.";
            list.append(empty);
        }

        for (const show of filtered) {
            const artist = artistById.get(show.performerIds[0]);

            const card = document.createElement("article");
            card.className = "stage-show-card";

            const when = document.createElement("p");
            when.className = "event-time";
            when.textContent =
                `${show.date} · ${time(show.start)}–${time(show.end)}`;

            const heading = document.createElement("h3");
            const link = document.createElement("a");

            link.href = artist
                ? `performer.html?id=${encodeURIComponent(artist.id)}`
                : "performers.html";

            link.textContent =
                artist?.name || show.title || "Performance";

            heading.append(link);

            const genre = document.createElement("p");
            genre.className = "meta";
            genre.textContent = artist?.genre || "Live music";

            const programme = document.createElement("a");
            programme.className = "text-link";

            programme.href = artist
                ? `programme.html?artist=${encodeURIComponent(artist.id)}`
                : "programme.html";

            programme.textContent = "View in programme ↗";

            card.append(when, heading, genre, programme);
            list.append(card);
        }
    }

    dayButtons.forEach(button =>
        button.addEventListener("click", () => {
            chosenDay = button.dataset.stageDay;
            renderShows();
        })
    );

    renderShows();
})();
