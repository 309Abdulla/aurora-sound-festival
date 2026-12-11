/* Redirect bookmarks from the former single-page website. */
"use strict";
(() => {
 const pages = {"programme": "programme.html", "performers": "performers.html", "stages": "stages.html", "info": "info.html", "account": "account.html", "schedule": "my-schedule.html"};
 const page = pages[location.hash.slice(1)];
 if (Object.hasOwn(pages, location.hash.slice(1))) location.replace(page + location.search);
})();
