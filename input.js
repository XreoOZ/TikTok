document.addEventListener("DOMContentLoaded", () => {
  function parseK(str) {
    if (typeof str !== "string") return str;
    let s = str.trim().toUpperCase();
    if (s.endsWith("K")) return parseFloat(s) * 1000;
    if (s.endsWith("M")) return parseFloat(s) * 1000000;
    return parseFloat(s);
  }

  const RETENTION_PRESETS = [
    { label: "Option 1", data: [100, 42, 16, 8, 5.5, 4.3, 3.7, 3.3, 3.1, 3] },
    { label: "Option 2", data: [100, 36, 12, 6.5, 4.5, 3.7, 3.2, 2.9, 2.7, 2.6] },
    { label: "Option 3", data: [100, 48, 19, 9.5, 6.2, 4.8, 4, 3.5, 3.2, 3] },
    { label: "Option 4", data: [100, 32, 10, 5.5, 3.8, 3.2, 2.8, 2.5, 2.3, 2.2] },
    { label: "Option 5", data: [100, 55, 22, 11, 7.2, 5.5, 4.5, 3.9, 3.5, 3.2] },
    { label: "Option 6", data: [100, 40, 14, 7, 4.8, 3.9, 3.4, 3, 2.8, 2.6] },
    { label: "Option 7", data: [100, 28, 8.5, 4.8, 3.4, 2.9, 2.5, 2.2, 2, 1.9] },
    { label: "Option 8", data: [100, 44, 17, 8.5, 5.4, 4.2, 3.5, 3, 2.7, 2.5] },
    { label: "Option 9", data: [100, 34, 11, 6, 4, 3.3, 2.9, 2.5, 2.3, 2.1] },
    { label: "Option 10", data: [100, 46, 13, 6.8, 4.6, 3.8, 3.2, 2.8, 2.5, 2.3] }
  ];

  function sampleCurve(values, length) {
    if (!Array.isArray(values) || !values.length) return [];
    if (values.length === length) return values.slice();
    if (length <= 1) return [values[0]];

    return Array.from({ length }, (_, i) => {
      const idx = (i / (length - 1)) * (values.length - 1);
      const lo = Math.floor(idx);
      const hi = Math.min(values.length - 1, lo + 1);
      const mix = idx - lo;
      return values[lo] + ((values[hi] - values[lo]) * mix);
    });
  }

  function findClosestRetentionPreset(values) {
    const data = sampleCurve(values, 10);
    if (!data.length) return 0;

    let bestIdx = 0;
    let bestScore = Infinity;

    RETENTION_PRESETS.forEach((preset, idx) => {
      const score = preset.data.reduce((sum, val, i) => {
        const diff = val - data[i];
        return sum + (diff * diff);
      }, 0);

      if (score < bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });

    return bestIdx;
  }

  function retentionPreviewPath(values) {
    const points = values.map((val, i) => {
      const x = 4 + ((i / (values.length - 1)) * 112);
      const y = 38 - ((Math.max(0, Math.min(100, val)) / 100) * 30);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return points.join(" ");
  }

  function clampNumDays(value) {
    let numDays = parseInt(value, 10) || 7;
    if (numDays < 2) numDays = 2;
    if (numDays > 14) numDays = 14;
    return numDays;
  }

  function normalizeListLength(values, length, fallback = "") {
    const list = Array.isArray(values) ? values.slice(0, length) : [];
    while (list.length < length) list.push(fallback);
    return list;
  }

  function parseChartValue(raw, fallback) {
    const value = String(raw || "").trim();
    if (value === "") return fallback ?? 0;
    const parsed = parseK(value);
    return Number.isFinite(parsed) ? parsed : (fallback ?? 0);
  }

  const MONTH_SHORTS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function normalizeMonthShort(value) {
    const raw = String(value || "").trim();
    if (!raw) return "Jul";
    const lower = raw.toLowerCase();
    const exact = MONTH_SHORTS.find(month => month.toLowerCase() === lower);
    if (exact) return exact;

    const match = MONTH_SHORTS.find(month => {
      const short = month.toLowerCase();
      return lower.startsWith(short) || short.startsWith(lower.slice(0, 3));
    });
    if (match) return match;

    const base = raw.slice(0, 3);
    return base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
  }

  function monthIndexFromShort(value) {
    const short = normalizeMonthShort(value).toLowerCase();
    return MONTH_SHORTS.findIndex(month => month.toLowerCase() === short);
  }

  function clampDayOfMonth(value) {
    let day = parseInt(value, 10) || 1;
    if (day < 1) day = 1;
    if (day > 31) day = 31;
    return day;
  }

  function parseChartDateLabel(label) {
    const match = String(label || "").trim().match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
    if (!match) return null;
    return {
      month: normalizeMonthShort(match[1]),
      day: clampDayOfMonth(match[2])
    };
  }

  function buildChartDateLabels(startMonth, startDay, numDays, year) {
    const monthIndex = monthIndexFromShort(startMonth);
    const safeMonthIndex = monthIndex >= 0 ? monthIndex : 0;
    const safeYear = parseInt(year, 10) || 2026;
    const safeDay = clampDayOfMonth(startDay);
    const startDate = new Date(safeYear, safeMonthIndex, safeDay);
    const totalDays = clampNumDays(numDays);

    return Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).replace(/\./g, "");
    });
  }

  const TIER_1_2_COUNTRIES = [
    "United States", "United Kingdom", "Canada", "Australia", "Germany",
    "France", "Netherlands", "Sweden", "Norway", "Denmark",
    "Finland", "Switzerland", "Austria", "Ireland", "Belgium",
    "New Zealand", "Spain", "Italy", "Portugal", "Japan",
    "South Korea", "Singapore", "Hong Kong", "Taiwan", "United Arab Emirates"
  ];

  function round1(value) {
    return Math.round(value * 10) / 10;
  }

  function randomBetween(min, max) {
    return round1(min + (Math.random() * (max - min)));
  }

  function randomInt(min, max) {
    return Math.floor(min + (Math.random() * (max - min + 1)));
  }

  function readSavedMockupData() {
    const raw = localStorage.getItem("tiktokMockupData");
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function allocatePercent(total, weights) {
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    let used = 0;

    return weights.map((weight, idx) => {
      if (idx === weights.length - 1) {
        return round1(total - used);
      }

      const value = round1((total * weight) / weightSum);
      used = round1(used + value);
      return value;
    });
  }

  function allocateIntegerPercent(total, weights) {
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const rawValues = weights.map((weight) => (total * weight) / weightSum);
    const values = rawValues.map(Math.floor);
    let remainder = total - values.reduce((sum, value) => sum + value, 0);
    const order = rawValues
      .map((value, idx) => ({ idx, frac: value - Math.floor(value) }))
      .sort((a, b) => b.frac - a.frac);

    for (let i = 0; i < remainder; i++) {
      values[order[i % order.length].idx] += 1;
    }

    return values;
  }

  function pickUnique(items, count) {
    const pool = items.slice();
    const picked = [];

    while (picked.length < count && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }

    return picked;
  }

  const OTHER_POST_COUNT = 3;
  const KEY_METRICS_UPDATE_MODE_KEY = "tiktokMockupKeyMetricsUpdateModeV1";
  const DEFAULT_LOCATION_COUNT = 6;

  function normalizeKeyMetricsUpdateMode(value) {
    return value === "realtime" ? "realtime" : "date";
  }

  function readStoredKeyMetricsUpdateMode() {
    try {
      return normalizeKeyMetricsUpdateMode(localStorage.getItem(KEY_METRICS_UPDATE_MODE_KEY));
    } catch (err) {
      return "date";
    }
  }

  function normalizeOtherPostValue(entry) {
    if (!entry) return "";
    if (typeof entry === "string") return entry.trim();
    if (typeof entry === "object") {
      return String(entry.src || entry.url || entry.dataUrl || "").trim();
    }
    return "";
  }

  function normalizeOtherPosts(list) {
    return normalizeListLength(
      Array.isArray(list) ? list.map(normalizeOtherPostValue) : [],
      OTHER_POST_COUNT,
      ""
    );
  }

  function normalizeLocationsForInput(list) {
    const locations = Array.isArray(list)
      ? list.map(item => ({
          label: String(item && item.label ? item.label : "").trim(),
          pct: item && item.pct !== undefined && item.pct !== null ? item.pct : ""
        }))
      : [];

    while (locations.length < DEFAULT_LOCATION_COUNT) {
      locations.push({ label: "", pct: "" });
    }

    return locations;
  }

  function escapeAttr(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function fileToThumbnailDataUrl(file, maxSize = 180, quality = 0.86) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error || new Error("Could not read image file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Could not decode image file"));
        img.onload = () => {
          const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not create canvas for thumbnail"));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL("image/jpeg", quality));
          } catch (err) {
            reject(err);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function videoFileToThumbnailDataUrl(file, maxSize = 180, quality = 0.86) {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const objectUrl = URL.createObjectURL(file);
      let settled = false;
      let timeoutId = null;

      const cleanup = () => {
        clearTimeout(timeoutId);
        video.removeEventListener("loadeddata", drawFrame);
        video.removeEventListener("error", handleError);
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(objectUrl);
      };

      const finish = (value, isError = false) => {
        if (settled) return;
        settled = true;
        cleanup();
        isError ? reject(value) : resolve(value);
      };

      function drawFrame() {
        if (!video.videoWidth || !video.videoHeight) return;

        const scale = Math.min(maxSize / video.videoWidth, maxSize / video.videoHeight, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          finish(new Error("Could not create canvas for video thumbnail"), true);
          return;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        try {
          finish(canvas.toDataURL("image/jpeg", quality));
        } catch (err) {
          finish(err, true);
        }
      }

      function handleError() {
        finish(new Error("Could not decode video file"), true);
      }

      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.addEventListener("loadeddata", drawFrame, { once: true });
      video.addEventListener("error", handleError, { once: true });
      timeoutId = setTimeout(() => {
        finish(new Error("Timed out while reading first video frame"), true);
      }, 5000);
      video.src = objectUrl;
      video.load();
    });
  }

  // Track manual input changes
  document.addEventListener("input", (e) => {
    if (e.target && e.target.tagName === "INPUT") {
      e.target.isDirty = true;
    }
  });

  const DEFAULT_DATA = {
    videoInfo: {
      month: "Jun",
      date: "10",
      year: "2026",
      time: "14:10",
      dur: "21.97s"
    },
    engagement: {
      views: "2,245",
      likes: "59",
      comments: "0",
      shares: "0",
      saves: "4"
    },
    feedText: {
      location: "Los Angeles",
      username: "elf07",
      postAge: "1d ago",
      description: "Deskripsi",
      viewsSuffix: "views",
      privacyText: "Privacy settings"
    },
    numDays: 4,
    chartStartMonth: "Jul",
    chartStartDay: 14,
    keyMetricsUpdateMode: "date",
    dates: ["Jul 14", "Jul 15", "Jul 16", "Jul 17"],
    metrics: {
      views: { val: "2.2K", chart: [1200, 200, 800, 45] },
      playTime: { val: "1h:25m:56s", chart: [2500, 500, 1500, 656] },
      watchTime: { val: "5.7s", chart: [6.0, 5.0, 6.5, 5.3] },
      fullVideo: { val: "16.8%", chart: [20, 12, 19, 16.2] },
      followers: { val: "1", chart: [1, 0, 0, 0] }
    },
    retention: RETENTION_PRESETS[0].data.slice(),
    retentionPreset: 0,
    trafficSources: {
      forYou: "94.2", profile: "3.1", following: "1.2", search: "1.0", other: "0.5", sound: "0.0", directMessages: "0.0"
    },
    viewers: {
      total: "666", diff: "+7",
      types: { newPct: 99, retPct: 1, nonPct: 63, folPct: 37 },
      gender: { male: 30, female: 70, other: 0 },
      age: [
        { label: "18 - 24", pct: 45 },
        { label: "25 - 34", pct: 30 },
        { label: "35 - 44", pct: 15 },
        { label: "45 - 54", pct: 7 },
        { label: "55+", pct: 3 }
      ],
      locations: [
        { label: "United States", pct: 87.6 },
        { label: "United Kingdom", pct: 6.0 },
        { label: "Canada", pct: 4.2 },
        { label: "Australia", pct: 3.1 },
        { label: "Germany", pct: 1.3 }
      ]
    },
    otherPosts: ["", "", ""],
    statusBarIcons: {
      // Left side
      vpn: false, location: false, lock: false, dnd: false,
      cloud: false, message: false, messenger: false, twitter: false,
      // Right side
      alarm: false, bluetooth: false,
      networkType: "wifi", // "wifi", "4g", "5g", "lte", "none"
      networkIconStyle: "clean",
      signal: true, battery: true
    },
    searchQueries: [
      { q: "athxyax", p: "55.9" },
      { q: "athxya", p: "43.9" },
      { q: "attcak on titan", p: "0.2" },
      { q: "", p: "" }
    ]
  };

  // Force seed the new correct distribution so user doesn't need to manually click reset
  if (!localStorage.getItem("seeded_v7")) {
    localStorage.setItem("tiktokMockupData", JSON.stringify(DEFAULT_DATA));
    localStorage.setItem("seeded_v7", "true");
  }

  const inputData = readSavedMockupData();
  let currentData = inputData || DEFAULT_DATA;
  currentData.videoInfo = { ...DEFAULT_DATA.videoInfo, ...(currentData.videoInfo || {}) };
  currentData.feedText = { ...DEFAULT_DATA.feedText, ...(currentData.feedText || {}) };
  currentData.numDays = clampNumDays(currentData.numDays || (currentData.dates && currentData.dates.length) || DEFAULT_DATA.numDays);
  currentData.keyMetricsUpdateMode = normalizeKeyMetricsUpdateMode(currentData.keyMetricsUpdateMode || readStoredKeyMetricsUpdateMode());
  const parsedFirstDate = parseChartDateLabel(Array.isArray(currentData.dates) ? currentData.dates[0] : "");
  currentData.chartStartMonth = normalizeMonthShort(
    currentData.chartStartMonth ||
    (parsedFirstDate && parsedFirstDate.month) ||
    currentData.videoInfo.month ||
    DEFAULT_DATA.chartStartMonth
  );
  currentData.chartStartDay = clampDayOfMonth(
    currentData.chartStartDay ||
    (parsedFirstDate && parsedFirstDate.day) ||
    currentData.videoInfo.date ||
    DEFAULT_DATA.chartStartDay
  );
  currentData.dates = buildChartDateLabels(currentData.chartStartMonth, currentData.chartStartDay, currentData.numDays, currentData.videoInfo.year);
  currentData.viewers = currentData.viewers || DEFAULT_DATA.viewers;
  currentData.viewers.locations = normalizeLocationsForInput(currentData.viewers.locations || DEFAULT_DATA.viewers.locations);
  currentData.otherPosts = normalizeOtherPosts(currentData.otherPosts || DEFAULT_DATA.otherPosts);
  let locationsState = currentData.viewers.locations.slice();
  let otherPostsState = currentData.otherPosts.slice();

  // Initialize UI
  if (inputData && inputData.videoInfo) {
    document.getElementById("vid-month").value = inputData.videoInfo.month || "Jun";
    document.getElementById("vid-date").value = inputData.videoInfo.date || "10";
    document.getElementById("vid-year").value = inputData.videoInfo.year || "2026";
    document.getElementById("vid-time").value = inputData.videoInfo.time || "14:10";
    document.getElementById("vid-dur").value = inputData.videoInfo.dur || "21.97s";
  }
  document.getElementById("eng-views").value = currentData.engagement.views;
  document.getElementById("eng-likes").value = currentData.engagement.likes;
  document.getElementById("eng-comments").value = currentData.engagement.comments;
  document.getElementById("eng-shares").value = currentData.engagement.shares;
  document.getElementById("eng-saves").value = currentData.engagement.saves;
  document.getElementById("feed-location").value = currentData.feedText.location;
  document.getElementById("feed-username").value = currentData.feedText.username;
  document.getElementById("feed-age").value = currentData.feedText.postAge;
  document.getElementById("feed-description").value = currentData.feedText.description;
  document.getElementById("feed-views-suffix").value = currentData.feedText.viewsSuffix;
  document.getElementById("feed-privacy").value = currentData.feedText.privacyText;
  const keyMetricsUpdateModeInput = document.getElementById("keymetrics-update-mode");
  if (keyMetricsUpdateModeInput) {
    keyMetricsUpdateModeInput.value = currentData.keyMetricsUpdateMode;
    keyMetricsUpdateModeInput.addEventListener("change", () => {
      currentData.keyMetricsUpdateMode = normalizeKeyMetricsUpdateMode(keyMetricsUpdateModeInput.value);
    });
  }

  function readLocationRowsFromDom() {
    const rows = Array.from(document.querySelectorAll(".location-row"));
    return rows.map(row => {
      const nameInput = row.querySelector(".vl-name");
      const pctInput = row.querySelector(".vl-pct");
      return {
        label: nameInput ? nameInput.value.trim() : "",
        pct: pctInput ? pctInput.value : ""
      };
    });
  }

  function renderLocationInputs() {
    const grid = document.getElementById("locations-grid");
    if (!grid) return;

    grid.innerHTML = "";
    locationsState.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "location-row";
      row.innerHTML = `
        <div class="input-group">
          <label>Loc ${idx + 1} Name</label>
          <input type="text" class="vl-name" id="vl-n${idx + 1}" value="${escapeAttr(item.label)}">
        </div>
        <div class="input-group">
          <label>Loc ${idx + 1} (%)</label>
          <input type="number" class="vl-pct" step="0.1" id="vl-p${idx + 1}" value="${escapeAttr(item.pct)}">
        </div>
        <button type="button" class="location-remove" data-location-remove="${idx}" aria-label="Remove location ${idx + 1}">Hapus</button>
      `;
      grid.appendChild(row);
    });

    grid.querySelectorAll("[data-location-remove]").forEach(btn => {
      btn.addEventListener("click", () => {
        locationsState = readLocationRowsFromDom();
        if (locationsState.length <= 1) return;
        locationsState.splice(parseInt(btn.getAttribute("data-location-remove"), 10), 1);
        renderLocationInputs();
      });
    });
  }

  renderLocationInputs();

  function renderOtherPostPreview(index) {
    const preview = document.getElementById(`other-post-preview-${index + 1}`);
    if (!preview) return;
    const src = otherPostsState[index] || "";
    if (src) {
      preview.innerHTML = `<img src="${src}" alt="Other post ${index + 1}">`;
    } else {
      preview.innerHTML = `<span>Belum ada gambar</span>`;
    }
  }

  function renderOtherPostPreviews() {
    for (let i = 0; i < OTHER_POST_COUNT; i++) {
      renderOtherPostPreview(i);
    }
  }

  renderOtherPostPreviews();

  const otherPostLoadTokens = Array(OTHER_POST_COUNT).fill(0);

  for (let i = 1; i <= OTHER_POST_COUNT; i++) {
    const input = document.getElementById(`other-post-file-${i}`);
    if (!input) continue;
    input.addEventListener("change", async (event) => {
      const slot = i - 1;
      const loadToken = ++otherPostLoadTokens[slot];
      const file = event.target.files && event.target.files[0];
      if (!file) {
        otherPostsState[slot] = "";
        renderOtherPostPreview(slot);
        return;
      }

      try {
        const dataUrl = file.type.startsWith("video/")
          ? await videoFileToThumbnailDataUrl(file)
          : await fileToThumbnailDataUrl(file);
        if (loadToken !== otherPostLoadTokens[slot]) return;
        otherPostsState[slot] = dataUrl;
        renderOtherPostPreview(slot);
      } catch (err) {
        if (loadToken === otherPostLoadTokens[slot]) {
          console.warn("Could not create other post thumbnail", err);
        }
      }
    });
  }

  if (currentData.trafficSources) {
    document.getElementById("ts-foryou").value = currentData.trafficSources.forYou;
    document.getElementById("ts-following").value = currentData.trafficSources.following;
    document.getElementById("ts-sound").value = currentData.trafficSources.sound;
    document.getElementById("ts-profile").value = currentData.trafficSources.profile;
    document.getElementById("ts-other").value = currentData.trafficSources.other;
    document.getElementById("ts-search").value = currentData.trafficSources.search;
    document.getElementById("ts-direct").value = currentData.trafficSources.directMessages || "0.0";
    if (currentData.searchQueries) {
      for (let i = 0; i < 4; i++) {
        if (currentData.searchQueries[i]) {
          document.getElementById(`sq-q${i+1}`).value = currentData.searchQueries[i].q;
          document.getElementById(`sq-p${i+1}`).value = currentData.searchQueries[i].p;
        }
      }
    }
    if (currentData.searchQueriesLowTraffic) {
      document.getElementById("sq-low-traffic").checked = true;
    }
  }

  if (currentData.viewers) {
    const v = currentData.viewers;
    if(document.getElementById("v-tot")) document.getElementById("v-tot").value = v.total || "";
    if(document.getElementById("v-diff")) document.getElementById("v-diff").value = v.diff || "";
    if(document.getElementById("v-hide-diff")) document.getElementById("v-hide-diff").checked = !!v.hideDiff;
    if(document.getElementById("v-processing")) document.getElementById("v-processing").checked = !!v.processing;
    if(v.types) {
      if(document.getElementById("v-new")) document.getElementById("v-new").value = v.types.newPct || 0;
      if(document.getElementById("v-ret")) document.getElementById("v-ret").value = v.types.retPct || 0;
      if(document.getElementById("v-non")) document.getElementById("v-non").value = v.types.nonPct || 0;
      if(document.getElementById("v-fol")) document.getElementById("v-fol").value = v.types.folPct || 0;
    }
    if(v.gender) {
      if(document.getElementById("v-gm")) document.getElementById("v-gm").value = v.gender.male || 0;
      if(document.getElementById("v-gf")) document.getElementById("v-gf").value = v.gender.female || 0;
      if(document.getElementById("v-go")) document.getElementById("v-go").value = v.gender.other || 0;
    }
    if(v.age && v.age.length >= 5) {
      for(let i=0; i<5; i++) {
        let el = document.getElementById(`v-a${i+1}`);
        if(el) el.value = v.age[i].pct || 0;
      }
    }
  }

  function randomizeTrafficSources() {
    const forYou = randomBetween(88, 97);
    let remainder = round1(100 - forYou);
    const randomLimitedSource = (max) => {
      if (Math.random() < 0.6 || remainder < 0.1) return 0;
      const value = randomBetween(0.1, Math.min(max, remainder));
      remainder = round1(remainder - value);
      return value;
    };

    const profile = randomLimitedSource(0.5);
    const search = randomLimitedSource(0.5);
    const sound = randomLimitedSource(5.0);
    const directMessages = 0;
    const [following, other] = allocatePercent(remainder, [
      randomBetween(0.8, 2.2),
      randomBetween(0.4, 1.8)
    ]);

    setInputValue("ts-foryou", forYou.toFixed(1));
    setInputValue("ts-profile", profile.toFixed(1));
    setInputValue("ts-following", following.toFixed(1));
    setInputValue("ts-search", search.toFixed(1));
    setInputValue("ts-other", other.toFixed(1));
    setInputValue("ts-sound", sound.toFixed(1));
    setInputValue("ts-direct", directMessages.toFixed(1));
  }

  function randomizeLocations() {
    locationsState = readLocationRowsFromDom();
    const count = Math.max(1, locationsState.length || DEFAULT_LOCATION_COUNT);
    const countries = pickUnique(TIER_1_2_COUNTRIES, count);
    const leadPct = randomBetween(60, 90);
    const restTotal = round1(100 - leadPct);
    const restWeights = Array.from({ length: Math.max(0, count - 1) }, (_, idx) => {
      const falloff = Math.max(0.2, count - idx - 1);
      return falloff * randomBetween(0.7, 1.4);
    });
    const restPcts = allocatePercent(restTotal, restWeights).sort((a, b) => b - a);
    const pcts = [leadPct, ...restPcts];

    locationsState = Array.from({ length: count }, (_, idx) => ({
      label: countries[idx] || "",
      pct: pcts[idx] !== undefined ? pcts[idx].toFixed(1) : ""
    }));
    renderLocationInputs();
  }

  function randomizeViewerTypes() {
    const newPct = randomInt(60, 95);
    const nonFollowerPct = randomInt(78, 100);

    setInputValue("v-new", newPct);
    setInputValue("v-ret", 100 - newPct);
    setInputValue("v-non", nonFollowerPct);
    setInputValue("v-fol", 100 - nonFollowerPct);
  }

  function randomizeGender() {
    const otherPct = Math.random() < 0.7 ? 0 : randomInt(1, 2);
    const remainder = 100 - otherPct;
    const malePct = randomInt(28, 72);
    const femalePct = remainder - malePct;

    setInputValue("v-gm", malePct);
    setInputValue("v-gf", femalePct);
    setInputValue("v-go", otherPct);
  }

  function randomizeAge() {
    const agePcts = allocateIntegerPercent(100, [
      randomBetween(5.0, 9.5),
      randomBetween(4.0, 8.5),
      randomBetween(0.8, 2.7),
      randomBetween(0.3, 1.5),
      randomBetween(0.1, 0.9)
    ]);

    for (let i = 1; i <= 5; i++) {
      setInputValue(`v-a${i}`, agePcts[i - 1]);
    }
  }

  const randomTrafficBtn = document.getElementById("btn-random-traffic");
  if (randomTrafficBtn) {
    randomTrafficBtn.addEventListener("click", randomizeTrafficSources);
  }

  const randomLocationsBtn = document.getElementById("btn-random-locations");
  const addLocationBtn = document.getElementById("btn-add-location");
  if (addLocationBtn) {
    addLocationBtn.addEventListener("click", () => {
      locationsState = readLocationRowsFromDom();
      locationsState.push({ label: "", pct: "" });
      renderLocationInputs();
      const nextInput = document.getElementById(`vl-n${locationsState.length}`);
      if (nextInput) nextInput.focus();
    });
  }
  if (randomLocationsBtn) {
    randomLocationsBtn.addEventListener("click", randomizeLocations);
  }

  const randomViewerTypesBtn = document.getElementById("btn-random-viewer-types");
  if (randomViewerTypesBtn) {
    randomViewerTypesBtn.addEventListener("click", randomizeViewerTypes);
  }

  const randomGenderBtn = document.getElementById("btn-random-gender");
  if (randomGenderBtn) {
    randomGenderBtn.addEventListener("click", randomizeGender);
  }

  const randomAgeBtn = document.getElementById("btn-random-age");
  if (randomAgeBtn) {
    randomAgeBtn.addEventListener("click", randomizeAge);
  }

  const chartMonthInput = document.getElementById("chart-month");
  const chartStartDayInput = document.getElementById("chart-start-day");
  const numDaysInput = document.getElementById("num-days-input");

  if (chartMonthInput && chartMonthInput.options.length === 0) {
    MONTH_SHORTS.forEach(month => {
      const option = document.createElement("option");
      option.value = month;
      option.textContent = month;
      chartMonthInput.appendChild(option);
    });
  }

  function syncChartDateStateFromInputs() {
    if (chartMonthInput) {
      currentData.chartStartMonth = normalizeMonthShort(chartMonthInput.value || currentData.chartStartMonth);
      chartMonthInput.value = currentData.chartStartMonth;
    }
    if (chartStartDayInput) {
      currentData.chartStartDay = clampDayOfMonth(chartStartDayInput.value || currentData.chartStartDay);
      chartStartDayInput.value = currentData.chartStartDay;
    }
  }
  
  function renderDynamicGrids(numDays) {
    syncChartDateStateFromInputs();
    const datesGrid = document.getElementById("chart-dates-grid");
    const generatedDates = buildChartDateLabels(
      currentData.chartStartMonth,
      currentData.chartStartDay,
      numDays,
      currentData.videoInfo.year
    );
    currentData.dates = generatedDates.slice();
    datesGrid.innerHTML = "";
    for(let i=0; i<generatedDates.length; i++) {
      const val = generatedDates[i] || "";
      datesGrid.innerHTML += `<div class="input-group chart-date-preview"><label>Day ${i+1}</label><input type="text" class="inp-date" value="${escapeAttr(val)}" readonly></div>`;
    }

    const mBlocks = document.querySelectorAll(".metric-block");
    mBlocks.forEach(block => {
      const key = block.dataset.key;
      const data = currentData.metrics[key];
      // block.querySelector(".m-val").value = data.val; // Move this out of re-render
      const chartGrid = block.querySelector(".m-chart");
      const currentVals = Array.from(block.querySelectorAll(".inp-chart")).map(el => el.value);
      
      chartGrid.innerHTML = "";
      for(let i=0; i<numDays; i++) {
         let val = currentVals[i] !== undefined ? currentVals[i] : (data.chart[i] !== undefined ? data.chart[i] : "");
         chartGrid.innerHTML += `<div class="input-group"><label>Day ${i+1}</label><input type="text" class="inp-chart" value="${val}"></div>`;
      }
      
      // Auto calculation removed
    });
  }

  // Set initial m-val values
  const mBlocks = document.querySelectorAll(".metric-block");
  mBlocks.forEach(block => {
    const key = block.dataset.key;
    if (currentData.metrics[key]) {
      block.querySelector(".m-val").value = currentData.metrics[key].val;
    }
  });

  if (chartMonthInput) {
    chartMonthInput.value = currentData.chartStartMonth;
    chartMonthInput.addEventListener("change", () => {
      currentData.chartStartMonth = normalizeMonthShort(chartMonthInput.value);
      renderDynamicGrids(clampNumDays(numDaysInput ? numDaysInput.value : currentData.numDays));
    });
  }

  if (chartStartDayInput) {
    chartStartDayInput.value = currentData.chartStartDay;
    chartStartDayInput.addEventListener("input", () => {
      currentData.chartStartDay = clampDayOfMonth(chartStartDayInput.value);
      renderDynamicGrids(clampNumDays(numDaysInput ? numDaysInput.value : currentData.numDays));
    });
  }

  if (numDaysInput) {
    numDaysInput.value = currentData.numDays;
    numDaysInput.addEventListener("change", (e) => {
      const val = clampNumDays(e.target.value);
      numDaysInput.value = val;
      currentData.numDays = val;
      renderDynamicGrids(val);
    });
    // Initial render
    renderDynamicGrids(currentData.numDays);
  }

  const retGrid = document.getElementById("retention-grid");
  let selectedRetPresetIndex = Number.isInteger(currentData.retentionPreset)
    ? currentData.retentionPreset
    : findClosestRetentionPreset(currentData.retention);

  if (!RETENTION_PRESETS[selectedRetPresetIndex]) selectedRetPresetIndex = 0;

  function renderRetentionOptions() {
    retGrid.innerHTML = "";

    RETENTION_PRESETS.forEach((preset, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `retention-option${idx === selectedRetPresetIndex ? " active" : ""}`;
      btn.dataset.index = idx;
      btn.innerHTML = `
        <div class="retention-option-top">
          <span>${preset.label}</span>
          <strong>${preset.data[preset.data.length - 1]}%</strong>
        </div>
        <svg viewBox="0 0 120 42" aria-hidden="true">
          <polyline points="${retentionPreviewPath(preset.data)}"></polyline>
        </svg>
      `;

      btn.addEventListener("click", () => {
        selectedRetPresetIndex = idx;
        renderRetentionOptions();
      });

      retGrid.appendChild(btn);
    });
  }

  renderRetentionOptions();

  // Auto-calculation disabled per user request

  const DATA_PRESETS_KEY = "tiktokMockupDataPresetsV1";

  function readDataPresets() {
    try {
      const presets = JSON.parse(localStorage.getItem(DATA_PRESETS_KEY) || "[]");
      return Array.isArray(presets) ? presets.filter(preset => preset && preset.data) : [];
    } catch (err) {
      return [];
    }
  }

  function writeDataPresets(presets) {
    localStorage.setItem(DATA_PRESETS_KEY, JSON.stringify(presets));
  }

  function showSaveStatus(message, color = "#4CAF50") {
    const msg = document.getElementById("save-msg");
    if (!msg) return;
    msg.textContent = message;
    msg.style.color = color;
    msg.style.display = "inline";
  }

  function buildMockupDataFromForm() {
    const previousData = readSavedMockupData() || {};
    const selectedNumDays = clampNumDays(numDaysInput ? numDaysInput.value : document.querySelectorAll(".inp-date").length);
    syncChartDateStateFromInputs();
    const selectedChartYear = document.getElementById("vid-year")?.value || currentData.videoInfo.year || DEFAULT_DATA.videoInfo.year;
    const dateValues = buildChartDateLabels(
      currentData.chartStartMonth,
      currentData.chartStartDay,
      selectedNumDays,
      selectedChartYear
    );

    const newData = {
      videoInfo: {
        month: document.getElementById("vid-month").value,
        date: document.getElementById("vid-date").value,
        year: document.getElementById("vid-year").value,
        time: document.getElementById("vid-time").value,
        dur: document.getElementById("vid-dur").value
      },
      engagement: {
        views: document.getElementById("eng-views").value,
        likes: document.getElementById("eng-likes").value,
        comments: document.getElementById("eng-comments").value,
        shares: document.getElementById("eng-shares").value,
        saves: document.getElementById("eng-saves").value
      },
      feedText: {
        location: document.getElementById("feed-location").value,
        username: document.getElementById("feed-username").value,
        postAge: document.getElementById("feed-age").value,
        description: document.getElementById("feed-description").value,
        viewsSuffix: document.getElementById("feed-views-suffix").value,
        privacyText: document.getElementById("feed-privacy").value
      },
      numDays: selectedNumDays,
      chartStartMonth: currentData.chartStartMonth,
      chartStartDay: currentData.chartStartDay,
      keyMetricsUpdateMode: normalizeKeyMetricsUpdateMode(document.getElementById("keymetrics-update-mode")?.value),
      dates: dateValues,
      metrics: {},
      retention: RETENTION_PRESETS[selectedRetPresetIndex].data.slice(),
      retentionPreset: selectedRetPresetIndex
    };

    document.querySelectorAll(".metric-block").forEach(block => {
      const key = block.dataset.key;
      const currentMetric = (currentData.metrics && currentData.metrics[key])
        || (DEFAULT_DATA.metrics && DEFAULT_DATA.metrics[key])
        || { chart: [] };
      const fallbackChart = normalizeListLength(currentMetric.chart, selectedNumDays, 0);
      newData.metrics[key] = {
        val: block.querySelector(".m-val").value,
        chart: normalizeListLength(
          Array.from(block.querySelectorAll(".inp-chart")).map((el, i) => parseChartValue(el.value, fallbackChart[i])),
          selectedNumDays,
          0
        )
      };
    });

    newData.trafficSources = {
      forYou: document.getElementById("ts-foryou").value,
      following: document.getElementById("ts-following").value,
      sound: document.getElementById("ts-sound").value,
      profile: document.getElementById("ts-profile").value,
      other: document.getElementById("ts-other").value,
      search: document.getElementById("ts-search").value,
      directMessages: document.getElementById("ts-direct").value
    };

    newData.searchQueriesLowTraffic = document.getElementById("sq-low-traffic").checked;
    
    newData.searchQueries = [
      { q: document.getElementById("sq-q1").value, p: document.getElementById("sq-p1").value },
      { q: document.getElementById("sq-q2").value, p: document.getElementById("sq-p2").value },
      { q: document.getElementById("sq-q3").value, p: document.getElementById("sq-p3").value },
      { q: document.getElementById("sq-q4").value, p: document.getElementById("sq-p4").value }
    ];

      newData.viewers = {
        total: document.getElementById("v-tot").value,
        diff: document.getElementById("v-diff").value,
        hideDiff: document.getElementById("v-hide-diff").checked,
        processing: document.getElementById("v-processing").checked,
        types: {
          newPct: parseFloat(document.getElementById("v-new").value)||0,
          retPct: parseFloat(document.getElementById("v-ret").value)||0,
          nonPct: parseFloat(document.getElementById("v-non").value)||0,
          folPct: parseFloat(document.getElementById("v-fol").value)||0
        },
        gender: {
          male: parseFloat(document.getElementById("v-gm").value)||0,
          female: parseFloat(document.getElementById("v-gf").value)||0,
          other: parseFloat(document.getElementById("v-go").value)||0
        },
        age: [
          { label: "18 - 24", pct: parseFloat(document.getElementById("v-a1").value)||0 },
          { label: "25 - 34", pct: parseFloat(document.getElementById("v-a2").value)||0 },
          { label: "35 - 44", pct: parseFloat(document.getElementById("v-a3").value)||0 },
          { label: "45 - 54", pct: parseFloat(document.getElementById("v-a4").value)||0 },
          { label: "55+", pct: parseFloat(document.getElementById("v-a5").value)||0 }
        ],
        locations: []
      };
      
    readLocationRowsFromDom().forEach(item => {
      const label = String(item.label || "").trim();
      const pct = parseFloat(item.pct);
      if (label) {
        newData.viewers.locations.push({ label, pct: Number.isFinite(pct) ? pct : 0 });
      }
    });

    newData.otherPosts = otherPostsState.slice();

    if (previousData.statusBarIcons) {
      newData.statusBarIcons = { ...previousData.statusBarIcons };
    } else {
      newData.statusBarIcons = { ...DEFAULT_DATA.statusBarIcons };
    }

    if (newData.statusBarIcons.networkIconStyle === undefined) {
      newData.statusBarIcons.networkIconStyle = DEFAULT_DATA.statusBarIcons.networkIconStyle;
    }

    if (Array.isArray(previousData.statusBarIconsOrder)) {
      newData.statusBarIconsOrder = previousData.statusBarIconsOrder.slice();
    }

    return newData;
  }

  const saveBtn = document.getElementById("btn-save");
  const savePresetBtn = document.getElementById("btn-save-preset");
  const presetNameInput = document.getElementById("preset-name");

  // Save logic
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const newData = buildMockupDataFromForm();

      localStorage.setItem("tiktokMockupData", JSON.stringify(newData));
      localStorage.setItem(KEY_METRICS_UPDATE_MODE_KEY, normalizeKeyMetricsUpdateMode(newData.keyMetricsUpdateMode));
      currentData = newData;

      const btn = saveBtn;
      const originalText = btn.dataset.originalText || btn.textContent;
      btn.dataset.originalText = originalText;
      btn.textContent = "Saved!";
      showSaveStatus("Saved successfully! You can go back to the mockup tab.");
      setTimeout(() => { btn.textContent = originalText; }, 1500);
    });
  }

  if (savePresetBtn) {
    savePresetBtn.addEventListener("click", () => {
      const typedName = presetNameInput ? presetNameInput.value.trim() : "";
      const promptedName = typedName || (prompt("Nama preset?") || "").trim();
      if (!promptedName) {
        showSaveStatus("Preset batal disimpan karena namanya kosong.", "#d97706");
        return;
      }

      const presetData = buildMockupDataFromForm();
      const presets = readDataPresets();
      const now = new Date().toISOString();
      const existingIdx = presets.findIndex(preset =>
        String(preset.name || "").trim().toLowerCase() === promptedName.toLowerCase()
      );

      if (existingIdx >= 0 && !confirm(`Preset "${promptedName}" sudah ada. Replace?`)) {
        showSaveStatus("Preset batal diganti.", "#d97706");
        return;
      }

      const previousPreset = existingIdx >= 0 ? presets[existingIdx] : null;
      const nextPreset = {
        id: previousPreset ? previousPreset.id : `preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: promptedName,
        createdAt: previousPreset ? previousPreset.createdAt : now,
        updatedAt: now,
        data: presetData
      };

      if (existingIdx >= 0) {
        presets[existingIdx] = nextPreset;
      } else {
        presets.unshift(nextPreset);
      }

      try {
        writeDataPresets(presets);
        if (presetNameInput) presetNameInput.value = promptedName;
        const originalText = savePresetBtn.dataset.originalText || savePresetBtn.textContent;
        savePresetBtn.dataset.originalText = originalText;
        savePresetBtn.textContent = "Preset Saved!";
        showSaveStatus(`Preset "${promptedName}" saved.`);
        setTimeout(() => { savePresetBtn.textContent = originalText; }, 1500);
      } catch (err) {
        showSaveStatus("Preset gagal disimpan. Storage browser penuh atau diblokir.", "#dc2626");
      }
    });
  }

  
  // btnAuto removed per user request
  document.getElementById("btn-reset").addEventListener("click", () => {
    if(confirm("Reset all data to default?")) {
      localStorage.removeItem("tiktokMockupData");
      location.reload();
    }
  });
  
  
  // Removed Auto-distribution as per user request to allow manual input in peace.
});
