/* Aurora Sound Festival 2027 — Main website JavaScript */
"use strict";

(() => {
    const data = window.AURORA_DATA;
    const el = id => document.getElementById(id);
    if (!data || !Array.isArray(data.performers) || !Array.isArray(data.programme)) {
        const status = document.querySelector("main [role=status]");
        if (status) status.textContent = "Festival data is missing. Keep festival-data.js with the website.";
        return;
    }

    const artistById = new Map(data.performers.map(person => [person.id, person]));
    const stageById = new Map(data.venues.map(stage => [stage.id, stage]));
    const eventById = new Map(data.programme.map(event => [event.id, event]));
    const artistEvent = new Map();
    data.programme.forEach(event => event.performerIds.forEach(id => artistEvent.set(id, event)));
    const events = [...data.programme].sort((a, b) => a.start.localeCompare(b.start));
    const featured = person => /^p00[1-5]$/.test(person.id);
    const artists = [...data.performers].sort((a, b) => Number(featured(b)) - Number(featured(a)) || a.name.localeCompare(b.name));
    const dates = {"2027-07-09":"Friday, 9 July", "2027-07-10":"Saturday, 10 July", "2027-07-11":"Sunday, 11 July"};
    const time = iso => String(iso).slice(11,16);
    const nameOf = event => artistById.get(event.performerIds[0])?.name || event.title;
    const stageOf = event => stageById.get(event.venueId)?.name || "Unknown stage";

    // Local storage is only for fictional/demo profiles; fall back to memory if unavailable.
    const ACCOUNTS = "aurora.secure-demo.accounts.v2";
    const ACTIVE = "aurora.secure-demo.active.v2";
    let memoryAccounts = {};
    let memoryActive = "";
    let canStore = true;
    try { localStorage.setItem("aurora.storage.check", "1"); localStorage.removeItem("aurora.storage.check"); }
    catch { canStore = false; }
    const loadAccounts = () => {
        if (!canStore) return memoryAccounts;
        try { const parsed = JSON.parse(localStorage.getItem(ACCOUNTS) || "{}"); return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}; }
        catch { return {}; }
    };
    let accounts = loadAccounts();
    let active = canStore ? (localStorage.getItem(ACTIVE) || "") : memoryActive;
    if (!Object.hasOwn(accounts, active)) active = "";
    const params = new URLSearchParams(location.search);
    let pendingId = eventById.has(params.get("save")) ? params.get("save") : null;


    function persist() {
        if (!canStore) { memoryAccounts = accounts; memoryActive = active; return; }
        try { localStorage.setItem(ACCOUNTS, JSON.stringify(accounts)); localStorage.setItem(ACTIVE, active); window.dispatchEvent(new Event("aurora:account-changed")); }
        catch { canStore = false; memoryAccounts = accounts; memoryActive = active; setNotice("accountNotice", "Browser storage is blocked. Demo profiles will last only until this page is reloaded.", true); }
    }
    function setNotice(id, message = "", isError = false) {
        const target = el(id); if (!target) return; target.textContent = message;
        target.classList.toggle("error", !!message && isError);
        target.classList.toggle("success", !!message && !isError);
    }
    function make(tag, text = "", cls = "") {
        const item = document.createElement(tag);
        if (text) item.textContent = text;
        if (cls) item.className = cls;
        return item;
    }
    function savedIds() { return active ? accounts[active].savedIds : []; }
    function conflicts(candidate) {
        return savedIds().map(id => eventById.get(id)).find(saved =>
            saved && saved.id !== candidate.id && saved.date === candidate.date &&
            candidate.start < saved.end && saved.start < candidate.end
        );
    }

    function renderProgramme() {
        if (!el("programmeList")) return;
        const day = el("dayFilter").value;
        document.querySelectorAll("[data-programme-day]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.programmeDay === day)));
        const stage = el("stageFilter").value;
        const genre = el("genreFilter").value;
        const query = el("programmeSearch").value.trim().toLowerCase();
        const filtered = events.filter(event => {
            const artist = artistById.get(event.performerIds[0]);
            return (day === "all" || event.date === day) &&
                (stage === "all" || event.venueId === stage) &&
                (genre === "all" || artist?.genre === genre) &&
                (!query || artist?.name.toLowerCase().includes(query));
        });
        el("programmeCount").textContent = `${filtered.length} of ${events.length} performances`;
        const list = el("programmeList"); list.replaceChildren();
        if (!filtered.length) { list.append(make("p", "No performances match these filters. Try Reset filters.", "card")); return; }
        const saved = new Set(savedIds());
        const listMode = el("programmeView")?.value !== "timeline";
        // A shared, proportional time axis; retain empty slots when filtering.
        const minutes = iso => Number(iso.slice(11,13))*60 + Number(iso.slice(14,16));
        const clock = n => `${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
        const stages = data.venues.filter(v => stage === "all" || v.id === stage);
        for (const date of Object.keys(dates)) {
            const shows = filtered.filter(event => event.date === date);
            if (!shows.length) continue;
            const fullDay = events.filter(event => event.date === date);
            const from = Math.floor(Math.min(...fullDay.map(e => minutes(e.start)))/30)*30;
            const until = Math.ceil(Math.max(...fullDay.map(e => minutes(e.end)))/30)*30;
            const section = make("section", "", "timetable-day");
            const heading = make("h2", dates[date], "timetable-date");
            heading.id = `timetable-${date}`;
            section.setAttribute("aria-labelledby",heading.id);
            const header = make("div", "", "timetable-header");
            header.style.setProperty("--stage-count", stages.length);
            header.append(make("span", "Time"));
            stages.forEach(v => header.append(make("span", v.name)));
            const grid = make("div", "", "timetable-grid" + (listMode ? " compact-list horizontal-programme" : ""));
            grid.style.setProperty("--stage-count", stages.length);
            grid.style.setProperty("--slots", until-from);
            for(let t=from; !listMode && t<until; t+=30){
                const label = make("div",clock(t),"timetable-time");
                label.style.gridRow = `${(t-from)+1} / span 30`;
                label.style.gridColumn = "1";
                grid.append(label);
                const line = make("div","","timetable-line");
                line.style.gridRow = `${(t-from)+1}`;
                line.style.gridColumn = `2 / ${stages.length+2}`;
                line.setAttribute("aria-hidden","true"); grid.append(line);
            }
            for (const event of shows) {
                const person = artistById.get(event.performerIds[0]);
                const card = make("article", "", "timetable-set");
                card.dataset.stage = event.venueId;
                card.dataset.genre = person.genre;
                if (!listMode) card.style.gridColumn = String(stages.findIndex(v=>v.id===event.venueId)+2);
                if (!listMode) card.style.gridRow = `${(minutes(event.start)-from)+1} / ${ (minutes(event.end)-from)+1}`;
                card.setAttribute("aria-label", `${nameOf(event)}, ${stageOf(event)}, ${time(event.start)} to ${time(event.end)}`);
                const label = make("div", "", "set-label");
                const timing=make("div", "", "row-timing");
                const timeLabel=make("p", `${time(event.start)}–${time(event.end)}`, "set-time");
                if(listMode){timing.append(timeLabel,make("p",dates[date],"row-date"));}else label.append(timeLabel);
                const link = make("a", nameOf(event), "set-artist");
                link.href = `performer.html?id=${encodeURIComponent(person.id)}`;
                label.append(link);
                label.append(make("p", person.genre + " · " + person.country, "set-meta"));
                if(listMode){const stageLink=make("a",stageOf(event),"set-stage");stageLink.href=`stage.html?id=${encodeURIComponent(event.venueId)}`;label.append(stageLink);}
                const isSaved = saved.has(event.id);
                const save = make("button", "", "bookmark-button"); save.type = "button";
                save.dataset.saveId = event.id;
                save.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${nameOf(event)} ${isSaved ? "from" : "to"} My Schedule`);
                save.setAttribute("aria-pressed", String(isSaved));
                save.title = isSaved ? "Remove from My Schedule" : "Save to My Schedule";
                save.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z" stroke-linejoin="round"/></svg>';
                save.addEventListener("click", () => {
                    toggleSave(event.id);
                    document.querySelector(`[data-save-id="${event.id}"]`)?.focus({preventScroll:true});
                });
                const portrait=make("img","","set-portrait"); portrait.src=window.auroraArtwork(person.id); portrait.dataset.artistId=person.id; portrait.alt="";portrait.width=96;portrait.height=96; portrait.loading="lazy"; if(listMode){
                    const actions=make("div","","row-actions");
                    const saveText=make("span",isSaved?"Saved":"Save to my plan","row-save-text");save.append(saveText);
                    const details=make("a","Details →","row-details");details.href=link.href;
                    actions.append(save,details);card.append(timing,portrait,label,actions);
                }else card.append(portrait,label,save);grid.append(card);
            }
            const foot=make("p",`Timeline ends ${clock(until)}`,"timetable-end");
            if(listMode) section.append(heading,grid);else section.append(heading,header,grid,foot); list.append(section);
        }
    }

    function renderArtists() {
        if (!el("artistList")) return;
        const query = el("artistSearch").value.trim().toLowerCase();
        const genre = el("artistGenre").value;
        const result = artists.filter(artist => [artist.name,artist.country,artist.genre].join(" ").toLowerCase().includes(query) && (genre === "all" || artist.genre === genre));
        el("artistCount").textContent = `${result.length} of ${artists.length} performers`;
        const list = el("artistList"); list.replaceChildren();
        if (!result.length) { list.append(make("p", "No performers found.", "card")); return; }
        for (const person of result) {
            const card = make("a", "", "card artist-card");
            card.href = `performer.html?id=${encodeURIComponent(person.id)}`;
            const logo = make("img", "", "artist-logo");
            logo.src = window.auroraArtwork(person.id); logo.dataset.artistId=person.id;
            logo.alt = ""; logo.width = 400; logo.height = 400; logo.loading = "lazy";
            card.append(logo, make("h3", person.name), make("p", `${person.genre} · ${person.country}`, "meta"));
            list.append(card);
        }
    }


    function toggleSave(id) {
        const event = eventById.get(id);
        if (!event) return;
        if (!active) {
            if (!canStore) { setNotice("programmeNotice", "Browser storage is blocked. Enable storage to save performances across pages.", true); setNotice("profileNotice", "Browser storage is blocked.", true); return; }
            location.href = `login.html?save=${encodeURIComponent(id)}`;
            return;
        }
        const saved = savedIds();
        const removing = saved.includes(id);
        if (removing) {
            accounts[active].savedIds = saved.filter(entry => entry !== id);
            persist(); setNotice("programmeNotice", `${nameOf(event)} removed from your schedule.`);
            setNotice("scheduleNotice", "Performance removed.");
            setNotice("profileNotice", "Performance removed.");
        } else {
            const conflict = conflicts(event);
            if (conflict) {
                const message = `Can't save ${nameOf(event)}: it overlaps with ${nameOf(conflict)} (${time(conflict.start)}–${time(conflict.end)}).`;
                setNotice("programmeNotice", message, true);
                setNotice("scheduleNotice", message, true);
                setNotice("profileNotice", message, true);
                return {message, error: true};
            }
            saved.push(id); persist();
            setNotice("programmeNotice", `${nameOf(event)} saved to My Schedule.`);
            setNotice("scheduleNotice", `${nameOf(event)} saved.`);
            setNotice("profileNotice", `${nameOf(event)} saved.`);
        }
        renderProgramme(); renderSchedule(); renderProfileSave();
        return {message: removing ? `${nameOf(event)} removed.` : `${nameOf(event)} saved.`, error: false};
    }

    function renderSchedule() {
        if (!el("scheduleList")) return;
        const list = el("scheduleList"); list.replaceChildren();
        el("scheduleOwner").textContent = active ? `Schedule for ${accounts[active].displayName}` : "You are browsing as a guest.";
        if (!active) { list.append(make("p", "Create or log in to a demo account to save performances.", "card")); return; }
        const items = savedIds().map(id => eventById.get(id)).filter(Boolean).sort((a,b)=>a.start.localeCompare(b.start));
        if (!items.length) { list.append(make("p", "No saved performances yet. Open the Programme and select a bookmark icon.", "card")); return; }
        for (const event of items) {
            const card = make("article", "", "card");
            const person = artistById.get(event.performerIds[0]);
            const visual = make("img", "", "schedule-art"); visual.src = window.auroraArtwork(person.id); visual.dataset.artistId=person.id; visual.alt = ""; visual.width = 64; visual.height = 64;
            const link = make("a", nameOf(event), "schedule-artist"); link.href = `performer.html?id=${person.id}`;
            const heading = make("h3"); heading.append(link);
            card.append(visual, heading);
            card.append(make("p", `${dates[event.date]} · ${time(event.start)}–${time(event.end)} · ${stageOf(event)}`, "meta"));
            const btn = make("button", "Remove", "button ghost small"); btn.type = "button";
            btn.addEventListener("click", () => toggleSave(event.id));
            card.append(btn); list.append(card);
        }
    }

    function renderProfileSave() {
        const button = el("profileSave");
        const event = artistEvent.get(params.get("id"));
        if (!button || !event) return;
        const saved = savedIds().includes(event.id);
        button.hidden = false;
        button.setAttribute("aria-pressed", String(saved));
        button.querySelector("span").textContent = saved ? "Remove from schedule" : "Save performance";
        button.onclick = () => toggleSave(event.id);
    }
    function renderAccount() {
        if (!el("accountStatus")) return;
        el("accountStatus").textContent = active ? `Signed in as ${accounts[active].displayName} (${accounts[active].email})` : "Not signed in";
        el("accountForms").hidden = Boolean(active);
        el("logout").hidden = !active;
        if (!canStore && !el("accountNotice").textContent) setNotice("accountNotice", "Your browser blocks local storage. Accounts won't remain after reloading.", true);
    }
    function loginComplete(username, message) {
        active = username; persist();
        setNotice("accountNotice", message);
        renderAccount(); renderProgramme(); renderSchedule();
        if (!pendingId && ["wallet","tickets","booking"].includes(params.get("return")) && canStore) { location.href = (params.get("return")==="tickets" ? "booking" : params.get("return"))+".html"; return; }
        if (pendingId) {
            const id = pendingId; pendingId = null;
            // An already saved show stays saved when signing in from a guest Save action.
            const outcome = savedIds().includes(id) ? {message: `${nameOf(eventById.get(id))} is already saved.`, error: false} : toggleSave(id);
            if (!canStore) { setNotice("accountNotice", "Storage is blocked; saved selections cannot follow you to another page.", true); return; }
            const query = new URLSearchParams({notice: outcome.message, error: String(outcome.error)});
            location.href = `my-schedule.html?${query}`;
        } else if (canStore && /(?:login|register)\.html$/.test(location.pathname)) {
            const tab = params.get("tab");
            location.href = "account.html" + (["profile","settings","notifications","security"].includes(tab) ? "#"+tab : "");
        }
    }

    // Events: programme day tabs.
    document.querySelectorAll("[data-programme-day]").forEach(b => b.addEventListener("click", () => {
        el("dayFilter").value = b.dataset.programmeDay;
        setNotice("programmeNotice"); renderProgramme();
    }));
    el("programmeView")?.addEventListener("change",renderProgramme);
    // Events: programme filters.
    ["dayFilter", "stageFilter", "genreFilter"].forEach(id => el(id)?.addEventListener("change", () => { setNotice("programmeNotice"); renderProgramme(); }));
    el("programmeSearch")?.addEventListener("input", () => { setNotice("programmeNotice"); renderProgramme(); });
    el("resetProgramme")?.addEventListener("click", () => {
        el("dayFilter").value = "all"; el("stageFilter").value = "all"; if(el("programmeView"))el("programmeView").value="list";
        el("genreFilter").value = "all"; el("programmeSearch").value = "";
        setNotice("programmeNotice"); renderProgramme();
    });
    // Events: performer search.
    el("artistSearch")?.addEventListener("input", renderArtists);
    el("artistGenre")?.addEventListener("change", renderArtists);
    el("resetArtists")?.addEventListener("click", () => { el("artistSearch").value = ""; el("artistGenre").value = "all"; renderArtists(); });
    // Events: stage shortcut buttons.
    document.querySelectorAll("[data-open-stage]").forEach(button => button.addEventListener("click", () => {
        location.href = `programme.html?stage=${encodeURIComponent(button.dataset.openStage)}`;
    }));

    // Local educational password demo. Credentials are salted PBKDF2 hashes, never plaintext.
    el("signup")?.addEventListener("submit", async evt => {
        evt.preventDefault();
        const displayName = el("displayName").value.trim();
        const email = el("newEmail").value.trim().toLowerCase();
        const password = el("newPassword").value;
        const submit = evt.target.querySelector('button[type=submit]');
        if (!displayName || !email || !el("newEmail").validity.valid) { setNotice("accountNotice", "Enter a valid name and email.", true); return; }
        if (!window.AuroraAuth.valid(password)) { setNotice("accountNotice", "Use at least 8 characters, a letter, a number and a symbol.", true); return; }
        if (password !== el("confirmPassword").value) { setNotice("accountNotice", "Passwords do not match.", true); return; }
        if (!canStore) { setNotice("accountNotice", "Open this project through localhost and enable browser storage.", true); return; }
        if (Object.values(accounts).some(a=>a.email===email)) { setNotice("accountNotice", "That email already has a demo account.", true); return; }
        submit.disabled=true;
        try {
          const credential=await window.AuroraAuth.create(password);
          const username='member-'+crypto.randomUUID();
          accounts=loadAccounts();
          if (Object.values(accounts).some(a=>a.email===email)) throw Error('That email already has an account.');
          accounts[username]={displayName,email,credential,savedIds:[],country:el("newCountry").value.trim(),city:el("newCity").value.trim(),wallet:{balance:0,pass:false,history:[]}};
          el("signup").reset();loginComplete(username,"Demo account created.");
        } catch(e) {setNotice("accountNotice",e.message,true);} finally {submit.disabled=false;}
    });
    el("login")?.addEventListener("submit", async evt => {
        evt.preventDefault();const email=el("loginEmail").value.trim().toLowerCase(),password=el("loginPassword").value;
        const submit=evt.target.querySelector('button[type=submit]');submit.disabled=true;
        try { accounts=loadAccounts(); const entry=Object.entries(accounts).find(([,a])=>a.email===email);
          if (!entry || !await window.AuroraAuth.verify(password,entry[1].credential)) {setNotice("accountNotice","Incorrect email or password.",true);return;}
          el("login").reset();loginComplete(entry[0],"Logged in to your demo account.");
        } catch(e){setNotice("accountNotice",e.message,true);}finally{submit.disabled=false;}
    });
    el("logout")?.addEventListener("click", () => {
        active = ""; pendingId = null; persist();
        if (params.has("save")) { try { history.replaceState(null, "", location.pathname); } catch {} }
        setNotice("accountNotice", "You have logged out.");
        setNotice("programmeNotice"); setNotice("scheduleNotice");
        renderAccount(); renderProgramme(); renderSchedule();
    });

// Select the correct performer when returning from
// the individual performer page.

    const linkedArtistId =
        new URLSearchParams(location.search).get("artist");

    if (el("dayFilter") && (params.get("day") === "all" || Object.hasOwn(dates, params.get("day")))) el("dayFilter").value = params.get("day");
    if (el("dayFilter") && stageById.has(params.get("stage"))) {
        if (!params.has("day")) el("dayFilter").value = Object.keys(dates)[0];
        el("stageFilter").value = params.get("stage");
    }
    if (el("dayFilter") && artistById.has(linkedArtistId)) {

        const linkedEvent =
            artistEvent.get(linkedArtistId);

        el("dayFilter").value =
            linkedEvent?.date || "all";

        el("programmeSearch").value =
            artistById.get(linkedArtistId).name;
    }

    window.addEventListener("aurora:member-edited", () => { accounts = loadAccounts(); renderAccount(); renderSchedule(); });
    renderProgramme();
    renderArtists();
    renderSchedule();
    renderAccount();
    renderProfileSave();
    if (pendingId && el("accountNotice") && active) { loginComplete(active, "Signed in."); }
    if (pendingId && el("accountNotice") && !active) {
        setNotice("accountNotice", `Create or log into a demo account to save ${nameOf(eventById.get(pendingId))}.`, true);
    }
    if (el("scheduleNotice") && params.has("notice")) {
        setNotice("scheduleNotice", params.get("notice"), params.get("error") === "true");
        try { history.replaceState(null, "", location.pathname); } catch {}
    }
})();
