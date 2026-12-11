
/* Aurora Seminar 4 — Performer detail page */
"use strict";

(() => {

    const get = id => document.getElementById(id);
    const data = window.AURORA_DATA;

    // READ ARTIST ID FROM PAGE URL

    const artistId =
        new URLSearchParams(location.search).get("id");

    const artist = data?.performers?.find(
        person => person.id === artistId
    );

    // HANDLE AN INVALID ARTIST ID

    if (!artist) {
        document.title = "Artist not found | Aurora 2027";

        get("artistName").textContent = "Artist not found";
        get("artistSubtitle").textContent =
            "Return to the performers list and select an artist.";
        get("artistBio").textContent =
            "No performer matches this link.";

        get("programmeLink").hidden = true;
        get("relatedHeading").textContent =
            "Explore the lineup";
        return;
    }

    // LOOK UP THE ARTIST'S PERFORMANCE AND STAGE

    const event = data.programme.find(show =>
        show.performerIds.includes(artist.id)
    );

    const stage = data.venues.find(
        venue => venue.id === event?.venueId
    );

    const days = {
        "2027-07-09": "Friday, 9 July 2027",
        "2027-07-10": "Saturday, 10 July 2027",
        "2027-07-11": "Sunday, 11 July 2027"
    };

    const shortTime = value =>
        String(value ?? "").slice(11, 16);

    // UPDATE ARTIST INFORMATION

    document.title =
        `${artist.name} | Aurora Sound Festival 2027`;

    document.querySelector(
        'meta[name="description"]'
    ).content =
        `Discover ${artist.name}, an illustrative ${artist.genre} artist profile (no confirmed appearance).`;

    get("breadcrumbName").textContent = artist.name;
    get("artistName").textContent = artist.name;
    const logo = get("profileLogo");
    if (logo) { logo.src = window.auroraArtwork(artist.id); logo.dataset.artistId=artist.id; logo.alt = `${artist.name} artist portrait (if available)`; logo.hidden = false; }

    get("artistSubtitle").textContent =
        `${artist.genre} music · ${artist.country}`;

    get("artistGenre").textContent = artist.genre;
    get("artistCountry").textContent = artist.country;
    get("artistBio").textContent = artist.bio;
    const genreNotes={Electronic:["layered synthesizers, driving bass and textured percussion","a steady build from atmospheric openings to a dance-floor finale","live electronic sequencing and rhythmic transitions"],Indie:["expressive guitar textures, understated rhythms and melodic vocals","a gradual shift from intimate arrangements to energetic choruses","a balance of instrumental passages and vocal-led songs"],Pop:["melodic hooks, clear vocals and polished rhythmic arrangements","a sequence of upbeat songs and quieter melodic moments","a performance built around choruses and dynamic changes"],Rock:["guitar riffs, live drums and powerful melodic sections","a set that moves between driving riffs and more reflective passages","energetic band interplay and live instrumentation"]};
    const notes=genreNotes[artist.genre]||genreNotes.Indie; const ix=Number(artist.id.slice(1));
    get("artistStyle").textContent = `${artist.name}'s fictional performance concept highlights ${notes[ix%3]}. The proposed set focuses on ${notes[(ix+1)%3]}.`;
    const extra=document.createElement("div");extra.className="artist-extra"; const title=document.createElement("h3"); title.textContent="What to expect"; const desc=document.createElement("p");desc.textContent=`A ${artist.genre.toLowerCase()} showcase from ${artist.country}, with ${notes[(ix+2)%3]}. This imagined set is not a prediction or confirmed performance.`;extra.append(title,desc);get("artistBio").after(extra);


    get("artistAppearance").textContent = event && stage ? `In the hypothetical Aurora timetable, ${artist.name} has a demo slot on ${days[event.date] || event.date}, ${shortTime(event.start)}–${shortTime(event.end)}, at ${stage.name}. Use the programme to compare times across both stages and save the performance to your personal schedule.` : 'Performance information is not available.';

    get("artistPlanning").textContent = stage ? `The ${stage.name} can accommodate ${stage.capacity.toLocaleString("en-US")} visitors. Check the full timetable for other sets and use My Schedule to plan your day without overlapping performances.` : "Check the programme for available performances.";

    // UPDATE PERFORMANCE INFORMATION

    get("showDate").textContent = event
        ? (days[event.date] ?? event.date)
        : "Not scheduled";

    get("showTime").textContent = event
        ? `${shortTime(event.start)}–${shortTime(event.end)}`
        : "Not scheduled";


    if (stage) {
        const stageLink = document.createElement("a");
        stageLink.href = `stage.html?id=${encodeURIComponent(stage.id)}`;
        stageLink.textContent = stage.name;
        get("showStage").replaceChildren(stageLink);
    } else {
        get("showStage").textContent = "Not announced";
    }


    get("showCapacity").textContent = stage
        ? `${stage.capacity.toLocaleString("en-US")} visitors`
        : "—";

    // LINK BACK TO THE CORRECT PROGRAMME ENTRY

    if (event) {
        get("programmeLink").href =
            `programme.html?artist=${encodeURIComponent(artist.id)}`;
    } else {
        get("programmeLink").hidden = true;
    }

    // DISPLAY 3 MORE ARTISTS FROM THE SAME GENRE

    const related = data.performers
        .filter(person =>
            person.id !== artist.id &&
            person.genre === artist.genre
        )
        .slice(0, 3);

    const list = get("relatedArtists");

    for (const person of related) {

        const card = document.createElement("article");
        card.className = "card performer-related-card";

        const name = document.createElement("h3");
        name.textContent = person.name;

        const caption = document.createElement("p");
        caption.className = "meta";
        caption.textContent =
            `${person.genre} · ${person.country}`;

        const link = document.createElement("a");
        link.className = "button ghost small";

        link.href =
            `performer.html?id=${encodeURIComponent(person.id)}`;

        link.textContent = "View profile ↗";

        const art = document.createElement("img"); art.src = window.auroraArtwork(person.id); art.dataset.artistId=person.id; art.alt = ""; art.width = 400; art.height = 400; art.loading = "lazy";
        card.append(art, name, caption, link);
        list.append(card);
    }

})();
