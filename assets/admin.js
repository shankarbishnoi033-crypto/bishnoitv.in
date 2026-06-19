(function () {
  const storeKey = "bishnoitv-site-data";
  let data = loadData();
  let current = "site";
  const sections = {
    site: "Site Settings",
    youtube: "YouTube Links",
    news: "News",
    bhajans: "Bhajan Lyrics",
    sabadwani: "Sabadwani",
    gallery: "Photo Gallery",
    videos: "Video Gallery",
    events: "Events",
    saints: "Sant Pravachan",
    downloads: "Downloads",
    users: "User Management",
    rules29: "29 Rules",
    santVani: "Sant Vani"
  };

  function loadData() {
    try {
      return JSON.parse(localStorage.getItem(storeKey)) || structuredClone(window.BTV_DEFAULT_DATA);
    } catch (error) {
      return structuredClone(window.BTV_DEFAULT_DATA);
    }
  }

  function save() {
    localStorage.setItem(storeKey, JSON.stringify(data, null, 2));
    note("Saved. Open Home to view updates on this browser.");
  }

  function note(message) {
    const el = document.getElementById("status");
    el.textContent = message;
    setTimeout(() => { el.textContent = ""; }, 3500);
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function nav() {
    document.getElementById("adminNav").innerHTML = Object.entries(sections).map(([key, label]) => (
      `<button class="btn ${key === current ? "green" : ""}" data-section="${key}">${label}</button>`
    )).join("");
  }

  function field(path, label, value, type = "text") {
    const input = type === "textarea"
      ? `<textarea data-path="${path}">${esc(value)}</textarea>`
      : `<input data-path="${path}" type="${type}" value="${esc(value)}">`;
    const key = path.split(".").pop().toLowerCase();
    const upload = key === "image" || key === "audio"
      ? `<input data-file-path="${path}" type="file" accept="${key === "image" ? "image/*" : "audio/*"}">`
      : "";
    return `<label class="field ${type === "textarea" ? "full" : ""}"><span>${label}</span>${input}${upload}</label>`;
  }

  function renderSite() {
    const s = data.site;
    return `
      <div class="card">
        <h2>Site Settings & SEO</h2>
        <div class="form-grid">
          ${field("site.name", "Site Name", s.name)}
          ${field("site.domain", "Domain", s.domain)}
          ${field("site.tagline", "Tagline", s.tagline)}
          ${field("site.whatsapp", "WhatsApp", s.whatsapp)}
          ${field("site.email", "Email", s.email)}
          ${field("site.youtubeUrl", "YouTube URL", s.youtubeUrl)}
          ${field("site.liveUrl", "Live Darshan / Katha Embed URL", s.liveUrl)}
          ${field("site.youtubePlaylistEmbed", "Latest Videos Playlist Embed", s.youtubePlaylistEmbed)}
          ${field("site.seoTitle", "SEO Title", s.seoTitle)}
          ${field("site.seoDescription", "SEO Description", s.seoDescription, "textarea")}
        </div>
      </div>
    `;
  }

  function renderYoutube() {
    return `
      <div class="card">
        <h2>YouTube Links</h2>
        <p class="notice">Paste normal YouTube links, youtu.be short links, Shorts links, embed links, or playlist links. The website will convert them for the video player.</p>
        <div class="form-grid">
          ${field("site.liveUrl", "Home Live Darshan / Katha Link", data.site.liveUrl)}
          ${field("site.youtubePlaylistEmbed", "Latest Videos Link or Playlist", data.site.youtubePlaylistEmbed)}
          ${field("site.youtubeUrl", "Main YouTube Channel URL", data.site.youtubeUrl)}
        </div>
      </div>
      <div class="section-head" style="margin-top:24px">
        <div><h2>Video Gallery Links</h2><p>Add, edit, or delete video links shown in Video Gallery.</p></div>
        <button class="btn green" data-add="videos">Add Video</button>
      </div>
      ${data.videos.map((item, index) => renderItem("videos", item, index)).join("")}
      <div class="section-head" style="margin-top:24px">
        <div><h2>Sant Pravachan Links</h2><p>Update pravachan video links for saints.</p></div>
        <button class="btn green" data-add="saints">Add Pravachan</button>
      </div>
      ${data.saints.map((item, index) => renderItem("saints", item, index)).join("")}
    `;
  }

  function renderArray(section) {
    const items = data[section] || [];
    return `
      <div class="section-head">
        <div><h2>${sections[section]}</h2><p>Edit, add or delete entries.</p></div>
        <button class="btn green" data-add="${section}">Add New</button>
      </div>
      ${items.map((item, index) => renderItem(section, item, index)).join("") || `<p class="notice">No items yet. Add your first entry.</p>`}
    `;
  }

  function renderItem(section, item, index) {
    if (typeof item === "string") {
      return `<div class="card admin-item">
        <div class="form-grid">${field(`${section}.${index}`, "Text", item)}</div>
        <button class="btn danger" data-delete="${section}" data-index="${index}">Delete</button>
      </div>`;
    }
    return `<div class="card admin-item">
      <h3>${esc(item.title || item.name || item.chapter || "Entry")}</h3>
      <div class="form-grid">
        ${Object.entries(item).map(([key, value]) => field(`${section}.${index}.${key}`, key, value, String(value).length > 80 ? "textarea" : guessType(key))).join("")}
      </div>
      <button class="btn danger" data-delete="${section}" data-index="${index}">Delete</button>
    </div>`;
  }

  function guessType(key) {
    if (key.toLowerCase().includes("date")) return "date";
    if (key.toLowerCase().includes("body") || key.toLowerCase().includes("lyrics") || key.toLowerCase().includes("text") || key.toLowerCase().includes("details")) return "textarea";
    return "text";
  }

  function blankFor(section) {
    const first = (data[section] || [])[0];
    if (typeof first === "string") return "New item";
    if (!first) return { title: "New entry" };
    return Object.fromEntries(Object.keys(first).map((key) => [key, key.toLowerCase().includes("date") ? new Date().toISOString().slice(0, 10) : ""]));
  }

  function setByPath(path, value) {
    const parts = path.split(".");
    let target = data;
    parts.slice(0, -1).forEach((part) => {
      target = Array.isArray(target) ? target[Number(part)] : target[part];
    });
    const key = parts[parts.length - 1];
    if (Array.isArray(target)) target[Number(key)] = value;
    else target[key] = value;
  }

  function render() {
    nav();
    document.getElementById("editor").innerHTML = current === "site" ? renderSite() : current === "youtube" ? renderYoutube() : renderArray(current);
  }

  document.addEventListener("click", (event) => {
    const section = event.target.getAttribute("data-section");
    if (section) {
      current = section;
      render();
    }
    const add = event.target.getAttribute("data-add");
    if (add) {
      data[add].unshift(blankFor(add));
      render();
      save();
    }
    const del = event.target.getAttribute("data-delete");
    if (del) {
      data[del].splice(Number(event.target.getAttribute("data-index")), 1);
      render();
      save();
    }
    if (event.target.id === "saveAll") save();
    if (event.target.id === "resetData") {
      if (confirm("Reset all local edits to default sample data?")) {
        data = structuredClone(window.BTV_DEFAULT_DATA);
        save();
        render();
      }
    }
    if (event.target.id === "exportData") {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "bishnoitv-content-backup.json";
      link.click();
      URL.revokeObjectURL(link.href);
    }
    if (event.target.id === "importData") {
      document.getElementById("importFile").click();
    }
  });

  document.addEventListener("input", (event) => {
    const path = event.target.getAttribute("data-path");
    if (path) setByPath(path, event.target.value);
  });

  document.getElementById("importFile").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        data = JSON.parse(reader.result);
        save();
        render();
      } catch (error) {
        note("Import failed. Please choose a valid JSON backup.");
      }
    };
    reader.readAsText(file);
  });

  document.addEventListener("change", (event) => {
    const path = event.target.getAttribute("data-file-path");
    if (!path) return;
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setByPath(path, reader.result);
      save();
      render();
    };
    reader.readAsDataURL(file);
  });

  render();
})();
