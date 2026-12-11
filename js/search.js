
/* Aurora Sound Festival 2027 — Seminar 5 search */
"use strict";

(() => {
    const data = window.AURORA_DATA;
    const byId = id => document.getElementById(id);
    const input = byId("searchQuery");
    const status = byId("searchStatus");
    const results = byId("searchResults");

    if (!data || !Array.isArray(data.performers) ||
        !Array.isArray(data.programme) || !Array.isArray(data.venues)) {
        status.textContent = "Festival data could not be loaded.";
        return;
    }

    const artists = new Map(data.performers.map(artist => [artist.id, artist]));
    const stages = new Map(data.venues.map(stage => [stage.id, stage]));
    const days = {
        "2027-07-09": "Friday, 9 July",
        "2027-07-10": "Saturday, 10 July",
        "2027-07-11": "Sunday, 11 July"
    };
    const time = value => String(value || "").slice(11, 16);

    // Four searchable content types, all linked to existing pages/sections.
    const entries = [
        ...data.performers.map(artist => ({
            kind: "Performers",
            title: artist.name,
            detail: `${artist.genre} · ${artist.country}`,
            searchText: `${artist.name} ${artist.genre} ${artist.country}`,
            url: `performer.html?id=${encodeURIComponent(artist.id)}`
        })),
        ...data.programme.map(event => {
            const artist = artists.get(event.performerIds[0]);
            const stage = stages.get(event.venueId);
            const artistName = artist?.name || event.title || "Performance";
            const day = days[event.date] || event.date;
            return {
                kind: "Performances",
                title: `${artistName} — live performance`,
                detail: `${day} · ${time(event.start)}–${time(event.end)} · ${stage?.name || "Stage"}`,
                searchText: `${artistName} ${artist?.genre || ""} ${stage?.name || ""} ${day} ${event.date}`,
                url: artist ? `programme.html?artist=${encodeURIComponent(artist.id)}` : "programme.html"
            };
        }),
        ...data.venues.map(stage => ({
            kind: "Stages",
            title: stage.name,
            detail: `Capacity: ${stage.capacity.toLocaleString("en-US")} · View stage information`,
            searchText: `${stage.name} stage venue ${stage.capacity}`,
            url: `stage.html?id=${encodeURIComponent(stage.id)}`

        })),
        {
            kind: "Information",
            title: "Festival dates and location",
            detail: "9–11 July 2027 · Prague, Czech Republic",
            searchText: "dates location Prague Czech Republic Friday Saturday Sunday information",
            url: "info.html"
        },
        {
            kind: "Information",
            title: "Tickets, travel and accessibility",
            detail: "Visitor information for the fictional festival",
            searchText: "tickets travel transport accessibility visitor information entrance",
            url: "info.html"
        }
    ];

    const categories = ["Performers", "Performances", "Stages", "Information"];

    function showResults() {
        const query = input.value.trim().toLocaleLowerCase();
        results.replaceChildren();

        if (!query) {
            status.textContent = "Try an artist, genre, day or stage name.";
            return;
        }

        const matches = entries.filter(item =>
            `${item.title} ${item.detail} ${item.searchText}`
                .toLocaleLowerCase().includes(query)
        );
        status.textContent = `${matches.length} result${matches.length === 1 ? "" : "s"} for “${input.value.trim()}”`;

        if (!matches.length) {
            const empty = document.createElement("p");
            empty.className = "search-no-results";
            empty.textContent = "No results found. Try a different artist, genre or stage.";
            results.append(empty);
            return;
        }

        for (const category of categories) {
            const found = matches.filter(item => item.kind === category);
            if (!found.length) continue;

            const section = document.createElement("section");
            section.className = "search-group";
            const heading = document.createElement("h2");
            heading.textContent = `${category} (${found.length})`;
            const list = document.createElement("div");
            list.className = "search-result-grid";

            for (const item of found) {
                const link = document.createElement("a");
                link.href = item.url;
                link.className = "search-hit";
                const name = document.createElement("strong");
                name.textContent = item.title;
                const description = document.createElement("span");
                description.textContent = item.detail;
                const arrow = document.createElement("span");
                arrow.textContent = "↗";
                arrow.className = "search-hit-arrow";
                arrow.setAttribute("aria-hidden", "true");
                link.append(name, description, arrow);
                list.append(link);
            }
            section.append(heading, list);
            results.append(section);
        }
    }

    input.value = new URLSearchParams(location.search).get("q") || "";
    input.addEventListener("input", showResults);
    showResults();
})();
