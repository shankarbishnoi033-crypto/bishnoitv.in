(function () {
  const storeKey = "bishnoitv-site-data";
  const data = loadData();

  function loadData() {
    try {
      return JSON.parse(localStorage.getItem(storeKey)) || window.BTV_DEFAULT_DATA;
    } catch (error) {
      return window.BTV_DEFAULT_DATA;
    }
  }

  function saveData(nextData) {
    localStorage.setItem(storeKey, JSON.stringify(nextData, null, 2));
  }

  function $(id) {
    return document.getElementById(id);
  }

  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function youtubeSrc(url) {
    if (!url) return data.site.youtubePlaylistEmbed;
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtu.be")) {
        const id = parsed.pathname.replace("/", "");
        return id ? `https://www.youtube.com/embed/${id}` : url;
      }
      if (parsed.hostname.includes("youtube.com")) {
        const videoId = parsed.searchParams.get("v");
        const listId = parsed.searchParams.get("list");
        if (videoId) return `https://www.youtube.com/embed/${videoId}`;
        if (listId) return `https://www.youtube.com/embed/videoseries?list=${listId}`;
        if (parsed.pathname.includes("/shorts/")) return `https://www.youtube.com/embed/${parsed.pathname.split("/shorts/")[1].split("/")[0]}`;
      }
    } catch (error) {
      return url;
    }
    return url;
  }

  function renderSiteInfo() {
    document.title = data.site.seoTitle || data.site.name;
    const desc = document.querySelector("meta[name='description']");
    if (desc) desc.setAttribute("content", data.site.seoDescription || data.site.tagline);
    document.querySelectorAll("[data-site-name]").forEach((el) => { el.textContent = data.site.name; });
    document.querySelectorAll("[data-site-domain]").forEach((el) => { el.textContent = data.site.domain; });
    document.querySelectorAll("[data-site-tagline]").forEach((el) => { el.textContent = data.site.tagline; });
    document.querySelectorAll("[data-whatsapp]").forEach((el) => {
      el.textContent = data.site.whatsapp;
      el.href = "https://wa.me/" + String(data.site.whatsapp).replace(/\D/g, "");
    });
    document.querySelectorAll("[data-email]").forEach((el) => {
      el.textContent = data.site.email;
      el.href = "mailto:" + data.site.email;
    });
    const live = $("liveFrame");
    if (live) live.src = youtubeSrc(data.site.liveUrl);
    const latest = $("latestVideosFrame");
    if (latest) latest.src = youtubeSrc(data.site.youtubePlaylistEmbed);
  }

  function renderHome() {
    const vani = data.santVani[new Date().getDate() % data.santVani.length];
    $("santVani").innerHTML = `<strong>आज की संत वाणी</strong><br>${esc(vani.text)}<div class="meta">${esc(vani.by)}</div>`;
    $("trendingBhajan").innerHTML = data.bhajans.slice(0, 3).map((item) => `
      <article class="card compact-card">
        <span class="tag">${esc(item.category)}</span>
        <h3>${esc(item.title)}</h3>
        <p class="lyrics">${esc(item.lyrics.split("\n").slice(0, 3).join("\n"))}</p>
      </article>
    `).join("");
    $("latestNews").innerHTML = data.news.slice(0, 4).map((item) => `
      <article class="card compact-card">
        <span class="tag">${esc(item.category)}</span>
        <h3>${esc(item.title)}</h3>
        <p class="meta">${esc(formatDate(item.date))}</p>
        <p>${esc(item.excerpt)}</p>
      </article>
    `).join("");
    $("upcomingEvents").innerHTML = data.events.slice(0, 4).map((item) => `
      <article class="card compact-card">
        <span class="tag">${esc(item.type)}</span>
        <h3>${esc(item.title)}</h3>
        <p class="meta">${esc(formatDate(item.date))} · ${esc(item.location)}</p>
        <p>${esc(item.details)}</p>
      </article>
    `).join("");
  }

  function formatDate(date) {
    if (!date) return "";
    return new Date(date + "T00:00:00").toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" });
  }

  function setupSearch(section, inputId, render) {
    const input = $(inputId);
    if (!input) return;
    input.addEventListener("input", () => render(input.value.trim().toLowerCase()));
    render("");
  }

  function renderBhajans(term) {
    const items = data.bhajans.filter((item) => JSON.stringify(item).toLowerCase().includes(term));
    $("bhajanList").innerHTML = items.map((item, index) => `
      <article class="card">
        <span class="tag">${esc(item.category)}</span>
        <h3>${esc(item.title)}</h3>
        ${item.audio ? `<audio controls src="${esc(item.audio)}"></audio>` : `<p class="meta">ऑडियो URL admin panel से जोड़ें</p>`}
        <p class="lyrics">${esc(item.lyrics)}</p>
        <button class="btn green" data-print-bhajan="${index}">Print / Save PDF</button>
        <button class="btn" data-download-bhajan="${index}">Text Download</button>
      </article>
    `).join("") || `<p class="notice">कोई भजन नहीं मिला।</p>`;
  }

  function renderSabadwani(term) {
    const bookmarks = JSON.parse(localStorage.getItem("bishnoitv-bookmarks") || "[]");
    const items = data.sabadwani.filter((item) => JSON.stringify(item).toLowerCase().includes(term));
    $("sabadwaniList").innerHTML = items.map((item) => {
      const key = `${item.chapter}-${item.title}`;
      return `
        <article class="card">
          <span class="tag">${esc(item.chapter)}</span>
          <h3>${esc(item.title)}</h3>
          <p class="sabad-text">${esc(item.text)}</p>
          <button class="btn" data-bookmark="${esc(key)}">${bookmarks.includes(key) ? "Bookmarked" : "Bookmark"}</button>
        </article>
      `;
    }).join("") || `<p class="notice">कोई सबदवाणी पाठ नहीं मिला।</p>`;
  }

  function renderCollections() {
    $("newsList").innerHTML = data.news.map((item) => `
      <article class="card">
        ${item.image ? `<img src="${esc(item.image)}" alt="" style="width:100%;height:190px;object-fit:cover;border-radius:6px;margin-bottom:12px">` : ""}
        <span class="tag">${esc(item.category)}</span>
        <h3>${esc(item.title)}</h3>
        <p class="meta">${esc(formatDate(item.date))}</p>
        <p>${esc(item.excerpt)}</p>
        <p>${esc(item.body)}</p>
      </article>
    `).join("");
    $("galleryList").innerHTML = data.gallery.map((item) => `
      <article class="card gallery-tile">
        ${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.title)}">` : ""}
        <span class="tag">${esc(item.category)}</span>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.note)}</p>
      </article>
    `).join("");
    $("videoList").innerHTML = data.videos.map((item) => `
      <article class="card">
        <span class="tag">${esc(item.tag || item.type)}</span>
        <h3>${esc(item.title)}</h3>
        <iframe class="video-frame" src="${esc(youtubeSrc(item.url))}" title="${esc(item.title)}" allowfullscreen></iframe>
      </article>
    `).join("");
    $("saintList").innerHTML = data.saints.map((item) => `
      <article class="card">
        <span class="tag">${esc(item.topic)}</span>
        <h3>${esc(item.name)}</h3>
        <iframe class="video-frame" src="${esc(youtubeSrc(item.videoUrl))}" title="${esc(item.name)}" allowfullscreen></iframe>
      </article>
    `).join("");
    $("downloadList").innerHTML = data.downloads.map((item) => `
      <li><a href="${esc(item.url)}" target="_blank" rel="noreferrer">${esc(item.title)}</a> <span class="meta">(${esc(item.type)} - ${esc(item.note)})</span></li>
    `).join("");
    $("rules29").innerHTML = data.rules29.map((rule) => `<li>${esc(rule)}</li>`).join("");
  }

  document.addEventListener("click", (event) => {
    const downloadIndex = event.target.getAttribute("data-download-bhajan");
    if (downloadIndex !== null) {
      const item = data.bhajans[Number(downloadIndex)];
      const blob = new Blob([`${item.title}\n\n${item.lyrics}`], { type: "text/plain;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = item.pdfName || `${item.title}.txt`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
    const printIndex = event.target.getAttribute("data-print-bhajan");
    if (printIndex !== null) {
      const item = data.bhajans[Number(printIndex)];
      const win = window.open("", "_blank");
      win.document.write(`<!doctype html><html lang="hi"><head><title>${esc(item.title)}</title><style>body{font-family:'Noto Sans Devanagari','Segoe UI',Arial,sans-serif;line-height:1.7;padding:32px}.lyrics{white-space:pre-line;font-size:20px}</style></head><body><h1>${esc(item.title)}</h1><p>${esc(item.category)}</p><div class="lyrics">${esc(item.lyrics)}</div><script>window.print()<\/script></body></html>`);
      win.document.close();
    }
    const bookmark = event.target.getAttribute("data-bookmark");
    if (bookmark) {
      const bookmarks = JSON.parse(localStorage.getItem("bishnoitv-bookmarks") || "[]");
      const next = bookmarks.includes(bookmark) ? bookmarks.filter((x) => x !== bookmark) : [...bookmarks, bookmark];
      localStorage.setItem("bishnoitv-bookmarks", JSON.stringify(next));
      renderSabadwani(($("sabadSearch")?.value || "").trim().toLowerCase());
    }
  });

  window.addEventListener("storage", () => location.reload());
  window.BTV = { data, saveData, storeKey };
  renderSiteInfo();
  renderHome();
  setupSearch("bhajan", "bhajanSearch", renderBhajans);
  setupSearch("sabadwani", "sabadSearch", renderSabadwani);
  renderCollections();
})();
