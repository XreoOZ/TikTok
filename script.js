document.addEventListener("DOMContentLoaded", () => {
  const DEFAULT_NETWORK_ICON_STYLE = "clean";
  const NETWORK_ICON_VARIANTS = {
    clean: { wifi: "wifi", data: "signal_cellular_alt" },
    bars: { wifi: "signal_wifi_4_bar", data: "signal_cellular_4_bar" },
    network: { wifi: "network_wifi", data: "network_cell" },
    android: { wifi: "android_wifi_4_bar", data: "android_cell_4_bar" },
    tether: { wifi: "wifi_tethering", data: "4g_mobiledata" }
  };

  function getStoredNetworkIconStyle() {
    const rawData = localStorage.getItem("tiktokMockupData");
    if (!rawData) return DEFAULT_NETWORK_ICON_STYLE;
    try {
      const data = JSON.parse(rawData);
      const saved = data && data.statusBarIcons ? data.statusBarIcons.networkIconStyle : null;
      return NETWORK_ICON_VARIANTS[saved] ? saved : DEFAULT_NETWORK_ICON_STYLE;
    } catch (err) {
      return DEFAULT_NETWORK_ICON_STYLE;
    }
  }

  function applyNetworkIconStyle(style) {
    const variant = NETWORK_ICON_VARIANTS[style] || NETWORK_ICON_VARIANTS[DEFAULT_NETWORK_ICON_STYLE];
    const wifiEl = document.getElementById("sb-icon-wifi");
    const dataEl = document.getElementById("sb-icon-data");
    if (wifiEl) wifiEl.textContent = variant.wifi;
    if (dataEl) dataEl.textContent = variant.data;
    const select = document.getElementById("network-icon-style");
    if (select) select.value = NETWORK_ICON_VARIANTS[style] ? style : DEFAULT_NETWORK_ICON_STYLE;

    document.querySelectorAll('.sb-grid .sb-opt-label').forEach(label => {
      const chk = label.querySelector('input');
      const span = label.querySelector('.icon-emoji');
      if (!chk || !span || chk.name !== 'networkType') return;

      const sourceId = chk.value === "wifi" ? "sb-icon-wifi" : chk.value === "data" ? "sb-icon-data" : "";
      const source = sourceId ? document.getElementById(sourceId) : null;
      if (!source) return;

      const clone = source.cloneNode(true);
      clone.style.display = "block";
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      span.style.display = "flex";
      span.style.alignItems = "center";
      span.style.justifyContent = "center";
      span.style.height = "24px";
      span.innerHTML = "";
      span.appendChild(clone);
    });
  }

  applyNetworkIconStyle(getStoredNetworkIconStyle());

  // Populate menu icons with SVGs from the phone frame
  const emojiSpans = document.querySelectorAll('.sb-grid .sb-opt-label .icon-emoji');
  emojiSpans.forEach(span => {
    const label = span.parentElement;
    const chk = label.querySelector('input');
    if (!chk) return;
    
    let iconName = "";
    if (chk.id && chk.id.startsWith('chk-')) iconName = chk.id.replace('chk-', '');
    else if (chk.name === 'networkType' || chk.name === 'batteryType') iconName = chk.value;
    
    if (iconName) {
      let svgObj = null;
      if (iconName === 'redclock') {
         span.innerHTML = '<div style="width:16px; height:16px; border-radius:50%; background:#ef4444; border:1px solid #dc2626;"></div>';
         return;
      } else if (iconName === 'normal') {
         svgObj = document.getElementById('sb-icon-battery');
      } else if (iconName === 'text') {
         svgObj = document.getElementById('sb-icon-battery-text');
      } else if (iconName === 'none') {
         span.innerHTML = '<div style="width:16px; height:16px; display:flex; align-items:center; justify-content:center; color:#dc2626; font-weight:bold; font-size:16px;">&times;</div>';
         return;
      } else {
         svgObj = document.getElementById('sb-icon-' + iconName);
      }
      
      if (svgObj) {
         const clone = svgObj.cloneNode(true);
         clone.style.display = 'block';
         clone.removeAttribute('id');
         // Prevent duplicate IDs by removing IDs from all children
         const elementsWithId = clone.querySelectorAll('[id]');
         elementsWithId.forEach(el => el.removeAttribute('id'));
         span.style.display = 'flex';
         span.style.alignItems = 'center';
         span.style.justifyContent = 'center';
         span.style.height = '24px';
         clone.style.transform = 'scale(1.2)';
         span.innerHTML = '';
         span.appendChild(clone);
      }
    }
  });

  const phoneWrap = document.querySelector(".phone-wrap");
  const showAnalyticsBtn = document.getElementById("showAnalyticsBtn");
  const CANVAS_ZOOM_STORAGE_KEY = "tiktokMockupCanvasZoomV2";
  const MIN_CANVAS_ZOOM = 0.70;
  const MAX_CANVAS_ZOOM = 1.20;
  const CANVAS_ZOOM_STEP = 0.05;
  const canvasZoomRange = document.getElementById("canvasZoomRange");
  const canvasZoomLabel = document.getElementById("canvasZoomLabel");
  const canvasZoomOutBtn = document.getElementById("canvasZoomOut");
  const canvasZoomInBtn = document.getElementById("canvasZoomIn");
  const DATA_PRESETS_STORAGE_KEY = "tiktokMockupDataPresetsV1";
  const NAVBAR_ICON_STORAGE_KEY = "tiktokMockupNavbarIconVisibleV1";
  let canvasZoom = 0.85;
  try {
    const savedZoom = parseFloat(localStorage.getItem(CANVAS_ZOOM_STORAGE_KEY));
    if (Number.isFinite(savedZoom)) {
      canvasZoom = Math.min(MAX_CANVAS_ZOOM, Math.max(MIN_CANVAS_ZOOM, savedZoom));
    }
  } catch (err) {}

  function syncCanvasZoomUI() {
    if (canvasZoomRange) canvasZoomRange.value = String(canvasZoom);
    if (canvasZoomLabel) canvasZoomLabel.textContent = `${Math.round(canvasZoom * 100)}%`;
  }

  function setCanvasZoom(value, shouldSave = true) {
    const next = Math.min(MAX_CANVAS_ZOOM, Math.max(MIN_CANVAS_ZOOM, Number(value) || 0.85));
    canvasZoom = next;
    syncCanvasZoomUI();
    if (shouldSave) {
      localStorage.setItem(CANVAS_ZOOM_STORAGE_KEY, String(canvasZoom));
    }
    scalePhone();
  }

  if (canvasZoomRange) {
    canvasZoomRange.addEventListener("input", (event) => setCanvasZoom(event.target.value));
  }
  if (canvasZoomOutBtn) {
    canvasZoomOutBtn.addEventListener("click", () => setCanvasZoom(canvasZoom - CANVAS_ZOOM_STEP));
  }
  if (canvasZoomInBtn) {
    canvasZoomInBtn.addEventListener("click", () => setCanvasZoom(canvasZoom + CANVAS_ZOOM_STEP));
  }
  syncCanvasZoomUI();

  function getStoredNavbarIconVisibility() {
    try {
      const raw = localStorage.getItem(NAVBAR_ICON_STORAGE_KEY);
      if (raw === null) return true;
      return raw !== "0";
    } catch (err) {
      return true;
    }
  }

  function applyNavbarIconVisibility(isVisible, shouldSave = true) {
    const visible = !!isVisible;
    document.body.classList.toggle("hide-navbar-icons", !visible);
    document.querySelectorAll("[data-navbar-icon-toggle]").forEach(btn => {
      btn.textContent = visible ? "Hide Navbar Icon" : "Show Navbar Icon";
      btn.setAttribute("aria-pressed", visible ? "true" : "false");
    });
    if (shouldSave) {
      localStorage.setItem(NAVBAR_ICON_STORAGE_KEY, visible ? "1" : "0");
    }
  }

  function initNavbarIconToggle() {
    const btn = document.getElementById("navbarIconBtn");
    applyNavbarIconVisibility(getStoredNavbarIconVisibility(), false);
    if (!btn || window.__tiktokNavbarIconToggleInitialized) return;
    window.__tiktokNavbarIconToggleInitialized = true;
    btn.addEventListener("click", () => {
      const hidden = document.body.classList.contains("hide-navbar-icons");
      applyNavbarIconVisibility(hidden, true);
    });
  }
  initNavbarIconToggle();
  
  let isRotated = false;
  const rotateBtn = document.getElementById("rotateBtn");
  if(rotateBtn) {
    rotateBtn.addEventListener("click", () => {
      isRotated = !isRotated;
      if (isRotated) {
        phoneWrap.classList.add("is-rotated");
        rotateBtn.textContent = "Kembalikan";
      } else {
        phoneWrap.classList.remove("is-rotated");
        rotateBtn.textContent = "Miringkan";
      }
      scalePhone();
    });
  }

  function scalePhone() {
    if (isRotated) {
      const phRotated = 932 + 22 + 600; // 300px horizontal margin each side
      const pwRotated = 430 + 22 + 260; // 130px vertical margin each side
      const fitScale = Math.min(window.innerWidth / phRotated, window.innerHeight / pwRotated, 2.0);
      const scale = Math.min(fitScale * canvasZoom, 2.0);
      phoneWrap.style.transform = `translate(-50%, -50%) rotate(-90deg) scale(${scale})`;
    } else {
      const pwNormal = 430 + 22 + 400; 
      const phNormal = 932 + 22 + 100;
      const fitScale = Math.min(window.innerWidth / pwNormal, window.innerHeight / phNormal, 0.9);
      const scale = Math.min(fitScale * canvasZoom, 1.2);
      phoneWrap.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }
  }
  scalePhone();
  window.addEventListener("resize", scalePhone);

  function initToolsPanelDrag() {
    if (window.__tiktokToolsPanelDragInitialized) return;
    const panel = document.querySelector(".tools-panel");
    const handle = document.querySelector(".tools-panel-grip");
    if (!panel || !handle) return;

    window.__tiktokToolsPanelDragInitialized = true;
    const storageKey = "tiktokMockupToolsPanelPos";
    let dragState = null;

    function clampPos(x, y) {
      const margin = 8;
      const maxX = Math.max(margin, window.innerWidth - panel.offsetWidth - margin);
      const maxY = Math.max(margin, window.innerHeight - panel.offsetHeight - margin);
      return {
        x: Math.min(Math.max(x, margin), maxX),
        y: Math.min(Math.max(y, margin), maxY)
      };
    }

    function setPanelPos(x, y, shouldSave) {
      const pos = clampPos(x, y);
      panel.style.left = `${pos.x}px`;
      panel.style.top = `${pos.y}px`;
      panel.style.right = "auto";
      panel.classList.toggle("open-menu-right", pos.x < 430);
      if (shouldSave) {
        localStorage.setItem(storageKey, JSON.stringify(pos));
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        setPanelPos(saved.x, saved.y, false);
      }
    } catch (err) {}

    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const rect = panel.getBoundingClientRect();
      dragState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        panelX: rect.left,
        panelY: rect.top
      };
      panel.classList.add("is-dragging");
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.right = "auto";
      try { handle.setPointerCapture(event.pointerId); } catch (err) {}
      event.preventDefault();
    });

    window.addEventListener("pointermove", (event) => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      setPanelPos(
        dragState.panelX + event.clientX - dragState.startX,
        dragState.panelY + event.clientY - dragState.startY,
        false
      );
    });

    window.addEventListener("pointerup", (event) => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const rect = panel.getBoundingClientRect();
      dragState = null;
      panel.classList.remove("is-dragging");
      setPanelPos(rect.left, rect.top, true);
    });

    window.addEventListener("resize", () => {
      const rect = panel.getBoundingClientRect();
      setPanelPos(rect.left, rect.top, true);
    });
  }

  initToolsPanelDrag();

  function readDataPresets() {
    try {
      const presets = JSON.parse(localStorage.getItem(DATA_PRESETS_STORAGE_KEY) || "[]");
      return Array.isArray(presets) ? presets.filter(preset => preset && preset.data) : [];
    } catch (err) {
      return [];
    }
  }

  function formatPresetMeta(preset) {
    const rawDate = preset && (preset.updatedAt || preset.createdAt);
    if (!rawDate) return "Klik untuk pakai";
    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return "Klik untuk pakai";
    return `Updated ${date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}`;
  }

  function initDataPresetMenu() {
    const btn = document.getElementById("presetMenuBtn");
    const menu = document.getElementById("presetMenu");
    if (!btn || !menu) return;

    function renderPresetMenu() {
      const presets = readDataPresets();
      menu.replaceChildren();

      const title = document.createElement("div");
      title.className = "preset-menu-title";
      title.textContent = "Preset Data";
      menu.appendChild(title);

      if (!presets.length) {
        const empty = document.createElement("div");
        empty.className = "preset-menu-empty";
        empty.textContent = "Belum ada preset. Bikin dari Input Data > Save Preset.";
        menu.appendChild(empty);
        return;
      }

      presets.forEach(preset => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "preset-menu-item";

        const name = document.createElement("span");
        name.textContent = String(preset.name || "Preset tanpa nama").trim() || "Preset tanpa nama";

        const meta = document.createElement("small");
        meta.textContent = formatPresetMeta(preset);

        item.append(name, meta);
        item.addEventListener("click", () => {
          try {
            localStorage.setItem("tiktokMockupData", JSON.stringify(preset.data));
            menu.classList.remove("show");
            btn.textContent = "Preset Dipakai";
            refreshInputDataFromStorage();
            if (typeof updateTikTokFeedMetrics === "function") updateTikTokFeedMetrics();
            setTimeout(() => window.location.reload(), 120);
          } catch (err) {
            alert("Preset gagal dipakai. Data preset rusak atau storage browser diblokir.");
          }
        });

        menu.appendChild(item);
      });
    }

    btn.addEventListener("click", event => {
      event.stopPropagation();
      const wasOpen = menu.classList.contains("show");
      document.getElementById("frameMenu")?.classList.remove("show");
      document.getElementById("sbMenu")?.classList.remove("show");
      renderPresetMenu();
      menu.classList.toggle("show", !wasOpen);
    });

    menu.addEventListener("click", event => event.stopPropagation());

    document.addEventListener("click", event => {
      if (!menu.contains(event.target) && event.target !== btn) {
        menu.classList.remove("show");
      }
    });
  }

  initDataPresetMenu();

  let fadeTimeout;
  function resetFade() {
    document.querySelectorAll('.input-data-btn, .rotate-btn').forEach(btn => {
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
    });
    clearTimeout(fadeTimeout);
    fadeTimeout = setTimeout(() => {
      if (isRotated) {
        document.querySelectorAll('.input-data-btn, .rotate-btn').forEach(btn => {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
        });
      }
    }, 2500);
  }
  document.addEventListener("mousemove", resetFade);
  resetFade();
  
  const dotToggleBtn = document.getElementById("dotToggleBtn");
  if(dotToggleBtn) {
    dotToggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("hide-dots");
      const isHidden = document.body.classList.contains("hide-dots");
      
      // Force update dots array
      if (typeof dots !== 'undefined' && dots) {
        dots.forEach(dot => {
          if (dot) dot.style.display = isHidden ? "none" : "";
        });
      }
      
      // Force update retCDot
      const retCDot = document.getElementById("retCDot");
      if (retCDot) {
        retCDot.style.display = isHidden ? "none" : "";
      }
    });
  }

  // Resize logic is now inline in HTML
  document.addEventListener("click", (e) => {
    const frameMenu = document.getElementById("frameMenu");
    const resizeBtn = document.getElementById("resizeBtn");
    if (frameMenu && resizeBtn) {
      if (!frameMenu.contains(e.target) && e.target !== resizeBtn) {
        frameMenu.classList.remove("show");
      }
    }
  });

  function updateStatusBarTime() {
    const rawData = localStorage.getItem("tiktokMockupData");
    let format = 'WIB';
    if(rawData) {
      try {
        const data = JSON.parse(rawData);
        if (data && data.statusBarIcons && data.statusBarIcons.timeFormat) {
          format = data.statusBarIcons.timeFormat;
        }
      } catch(e){}
    }
    const tz = format === 'US' ? 'America/New_York' : 'Asia/Jakarta';
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: format === 'US' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: format === 'US'
    });
    
    let timeStr = formatter.format(new Date());
    // Remove AM/PM because iOS status bar usually hides it or user didn't ask for it
    timeStr = timeStr.replace(/\s*(AM|PM)\s*/i, '');
    
    document.querySelectorAll('.sb-time, .launcher-clock').forEach(el => el.textContent = timeStr);
  }
  updateStatusBarTime();
  setInterval(updateStatusBarTime, 10000);
  window.updateStatusBarTime = updateStatusBarTime;

  let inputData = null;
  const DEFAULT_FEED_TEXT = {
    location: "Los Angeles",
    username: "elf07",
    postAge: "1d ago",
    searchText: "",
    description: "KONTOL",
    viewsSuffix: "views",
    privacyText: "Privacy settings"
  };

  function refreshInputDataFromStorage() {
    const rawData = localStorage.getItem("tiktokMockupData");
    if (!rawData) {
      inputData = null;
      return inputData;
    }

    try {
      inputData = JSON.parse(rawData);
    } catch(e) {
      inputData = null;
    }

    return inputData;
  }

  refreshInputDataFromStorage();

  function getTikTokFeedText() {
    const feedText = {
      ...DEFAULT_FEED_TEXT,
      ...(inputData && inputData.feedText ? inputData.feedText : {})
    };
    if (!String(feedText.description || "").trim()) {
      feedText.description = DEFAULT_FEED_TEXT.description;
    }
    return feedText;
  }

  function saveTikTokFeedTextPatch(patch) {
    const data = refreshInputDataFromStorage() || {};
    data.feedText = {
      ...DEFAULT_FEED_TEXT,
      ...(data.feedText || {}),
      ...patch
    };
    try {
      localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    } catch (err) {}
    inputData = data;
  }

  const DEFAULT_SB_ICONS = {
    vpn: false, location: false, lock: false, dnd: false,
    cloud: false, message: false, messenger: false, twitter: false,
    ig: false, wa: false, tiktok: false, tele: false, yt: false, gmail: false, phone: false, cart: false, music: false, hotspot: false, screenrec: false,
    alarm: false, bluetooth: false, headphones: false, volte: false,
    networkType: "wifi",
    networkIconStyle: DEFAULT_NETWORK_ICON_STYLE,
    batteryPct: 100,
    batteryType: "normal",
    signalBars: 4,
    timeFormat: "WIB",
    signal: true, battery: true
  };
  
  const sIcons = (inputData && inputData.statusBarIcons) ? inputData.statusBarIcons : DEFAULT_SB_ICONS;
  if (sIcons.batteryPct === undefined) sIcons.batteryPct = 100;
  if (sIcons.batteryType === undefined) sIcons.batteryType = "normal";
  if (sIcons.signalBars === undefined) sIcons.signalBars = 4;
  if (sIcons.networkIconStyle === undefined) sIcons.networkIconStyle = DEFAULT_NETWORK_ICON_STYLE;
  
  const sIconsOrder = (inputData && inputData.statusBarIconsOrder) ? inputData.statusBarIconsOrder : [];
  
  // Set initial UI checkboxes
  const iconIds = ["vpn", "location", "lock", "dnd", "cloud", "message", "messenger", "twitter", "ig", "wa", "tiktok", "tele", "yt", "gmail", "phone", "cart", "music", "hotspot", "screenrec", "alarm", "bluetooth", "headphones", "volte", "signal"];
  iconIds.forEach(id => {
    const el = document.getElementById("sb-icon-" + id);
    const chk = document.getElementById("chk-" + id);
    const isVisible = !!sIcons[id];
    if (el) el.style.display = isVisible ? "block" : "none";
    if (chk) chk.checked = isVisible;
  });

  // Red clock init
  const chkRedClock = document.getElementById("chk-redclock");
  if (chkRedClock) chkRedClock.checked = !!sIcons.redclock;
  const timeEl = document.getElementById("sb-time-display");
  if (timeEl) {
    if (!!sIcons.redclock) {
      timeEl.classList.add("is-recording");
      timeEl.style.backgroundColor = '#ff3b30';
      timeEl.style.color = '#fff';
      timeEl.style.padding = '2px 10px';
      timeEl.style.borderRadius = '12px';
    } else {
      timeEl.classList.remove("is-recording");
      timeEl.style.backgroundColor = 'transparent';
      timeEl.style.color = '#333';
      timeEl.style.padding = '0';
      timeEl.style.borderRadius = '0';
    }
  }

  // Apply initial ordering
  const leftIconIds = ["vpn", "location", "lock", "dnd", "cloud", "message", "messenger", "twitter", "ig", "wa", "tiktok", "tele", "yt", "gmail", "phone", "cart", "music", "screenrec"];
  sIconsOrder.forEach((iconId, idx) => {
    const el = document.getElementById("sb-icon-" + iconId);
    if (el && sIcons[iconId] && leftIconIds.includes(iconId)) {
      el.style.order = idx + 1;
    }
  });

  // Battery is special
  const batChk = document.getElementById("chk-battery");
  if (batChk) batChk.checked = !!sIcons.battery;
  const elN = document.getElementById("sb-icon-battery");
  const elT = document.getElementById("sb-icon-battery-text");
  if (elN) elN.style.display = (sIcons.batteryType === 'normal' && sIcons.battery) ? "block" : "none";
  if (elT) elT.style.display = (sIcons.batteryType === 'text' && sIcons.battery) ? "block" : "none";
  const batRadios = document.getElementsByName("batteryType");
  if (batRadios) {
    batRadios.forEach(r => {
      if (r.value === sIcons.batteryType) r.checked = true;
    });
  }

  // Set initial network
  const netTypes = ["wifi", "data", "none"];
  netTypes.forEach(type => {
    const el = document.getElementById("sb-icon-" + type);
    if (el) el.style.display = (sIcons.networkType === type) ? "block" : "none";
  });
  const netRadios = document.getElementsByName("networkType");
  if (netRadios) {
    netRadios.forEach(r => {
      if (r.value === sIcons.networkType) r.checked = true;
    });
  }

  // Set initial time format
  const tfRadios = document.getElementsByName("timeFormat");
  if (tfRadios) {
    tfRadios.forEach(r => {
      if (r.value === (sIcons.timeFormat || 'WIB')) r.checked = true;
    });
  }

  // Set initial signal slider
  const sigSlider = document.getElementById("signal-slider");
  const sigTxt = document.getElementById("signal-val-txt");
  if (sigSlider && sigTxt) {
    sigSlider.value = sIcons.signalBars;
    sigTxt.innerText = sIcons.signalBars + " Bar";
  }

  function applySignalLevel(val) {
    const bars = parseInt(val, 10);
    for (let i = 1; i <= 4; i++) {
      const bar = document.getElementById("signal-bar-" + i);
      if (bar) bar.setAttribute("fill", i <= bars ? "#333" : "#e0e0e0");
    }
  }
  applySignalLevel(sIcons.signalBars);

  // Set initial battery slider
  const batSlider = document.getElementById("battery-slider");
  const batTxt = document.getElementById("battery-pct-txt");
  if (batSlider && batTxt) {
    batSlider.value = sIcons.batteryPct;
    batTxt.innerText = sIcons.batteryPct + "%";
  }
  
  function applyBatteryLevel(val) {
    const pct = Math.max(0, Math.min(100, parseInt(val, 10) || 0));
    const rectNormal = document.getElementById("battery-level");
    if (rectNormal) {
      const maxW = 14;
      rectNormal.setAttribute("width", (maxW * (pct / 100)).toFixed(2));
      rectNormal.setAttribute("fill", pct <= 20 ? "#ff3b30" : "#333");
    }
    const rectText = document.getElementById("battery-level-text");
    const txtVal = document.getElementById("battery-text-val");
    if (rectText && txtVal) {
      const maxW = 25;
      rectText.setAttribute("width", (maxW * (pct / 100)).toFixed(2));
      rectText.setAttribute("fill", pct <= 20 ? "#ff3b30" : "#e0e0e0");
      txtVal.textContent = pct;
    }
  }
  applyBatteryLevel(sIcons.batteryPct);
  applyNetworkIconStyle(sIcons.networkIconStyle);

  const sourceStatusBar = document.querySelector(".phone > .status-bar");
  const statusMirrorEls = [
    document.getElementById("homeStatusMirror"),
    document.getElementById("feedStatusMirror")
  ].filter(Boolean);

  function syncMirroredStatusBars() {
    if (!sourceStatusBar || !statusMirrorEls.length) return;

    statusMirrorEls.forEach(mirror => {
      const clone = sourceStatusBar.cloneNode(true);
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      mirror.replaceChildren(clone);
    });
  }

  window.syncMirroredStatusBars = syncMirroredStatusBars;

  syncMirroredStatusBars();

  // Global functions for inline HTML onchange
  window.toggleSBIcon = function(id, isChecked) {
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    if (!data.statusBarIconsOrder) data.statusBarIconsOrder = [];
    
    data.statusBarIcons[id] = isChecked;

    const leftIconIds = ["vpn", "location", "lock", "dnd", "cloud", "message", "messenger", "twitter", "ig", "wa", "tiktok", "tele", "yt", "gmail", "phone", "cart", "music", "screenrec"];

    if (isChecked) {
      if (leftIconIds.includes(id) && !data.statusBarIconsOrder.includes(id)) {
        data.statusBarIconsOrder.push(id);
      }
    } else {
      data.statusBarIconsOrder = data.statusBarIconsOrder.filter(item => item !== id);
    }

    if (id === 'battery') {
      const type = data.statusBarIcons.batteryType || 'normal';
      const eN = document.getElementById("sb-icon-battery");
      const eT = document.getElementById("sb-icon-battery-text");
      if(eN) eN.style.display = (type === 'normal' && isChecked) ? "block" : "none";
      if(eT) eT.style.display = (type === 'text' && isChecked) ? "block" : "none";
    } else {
      const el = document.getElementById("sb-icon-" + id);
      if (el) el.style.display = isChecked ? "block" : "none";
    }
    
    // Apply new ordering ONLY for left icons
    data.statusBarIconsOrder.forEach((iconId, idx) => {
      const iconEl = document.getElementById("sb-icon-" + iconId);
      if (iconEl && data.statusBarIcons[iconId] && leftIconIds.includes(iconId)) {
        iconEl.style.order = idx + 1;
      }
    });
    
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };
  
  window.toggleRedClock = function(isChecked) {
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = {};
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) data = {};
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.redclock = isChecked;
    
    const timeEl = document.getElementById("sb-time-display");
    if (timeEl) {
      if (isChecked) {
        timeEl.classList.add("is-recording");
        timeEl.style.backgroundColor = '#ff3b30';
        timeEl.style.color = '#fff';
        timeEl.style.padding = '2px 10px';
        timeEl.style.borderRadius = '12px';
      } else {
        timeEl.classList.remove("is-recording");
        timeEl.style.backgroundColor = 'transparent';
        timeEl.style.color = '#333';
        timeEl.style.padding = '0';
        timeEl.style.borderRadius = '0';
      }
    }
    
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };

  window.toggleBatteryType = function(value) {
    const isChecked = document.getElementById("chk-battery") ? document.getElementById("chk-battery").checked : true;
    const eN = document.getElementById("sb-icon-battery");
    const eT = document.getElementById("sb-icon-battery-text");
    if(eN) eN.style.display = (value === 'normal' && isChecked) ? "block" : "none";
    if(eT) eT.style.display = (value === 'text' && isChecked) ? "block" : "none";
    
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.batteryType = value;
    applyBatteryLevel(data.statusBarIcons.batteryPct || 100);
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };

  window.toggleNetwork = function(value) {
    const types = ["wifi", "data"];
    types.forEach(type => {
      const el = document.getElementById("sb-icon-" + type);
      if (el) el.style.display = (type === value) ? "block" : "none";
    });
    
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.networkType = value;
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };

  window.toggleNetworkIconStyle = function(style) {
    const normalized = NETWORK_ICON_VARIANTS[style] ? style : DEFAULT_NETWORK_ICON_STYLE;
    applyNetworkIconStyle(normalized);

    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.networkIconStyle = normalized;
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };

  window.updateBattery = function(val) {
    const batTxt = document.getElementById("battery-pct-txt");
    if (batTxt) batTxt.innerText = val + "%";
    
    applyBatteryLevel(val);
    
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.batteryPct = parseInt(val, 10);
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };

  window.updateSignal = function(val) {
    const txt = document.getElementById("signal-val-txt");
    if (txt) txt.innerText = val + " Bar";
    
    applySignalLevel(val);
    
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.signalBars = parseInt(val, 10);
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    syncMirroredStatusBars();
  };

  window.toggleTimeFormat = function(format) {
    const rawData = localStorage.getItem("tiktokMockupData");
    let data = null;
    try { data = JSON.parse(rawData); } catch(e){}
    if (!data) return;
    if (!data.statusBarIcons) data.statusBarIcons = DEFAULT_SB_ICONS;
    data.statusBarIcons.timeFormat = format;
    localStorage.setItem("tiktokMockupData", JSON.stringify(data));
    updateStatusBarTime();
    syncMirroredStatusBars();
  };

  function updateAvgWatchText() {
    const retAvgWatch = document.getElementById("retAvgWatch");
    if (!retAvgWatch || !inputData || !inputData.metrics || !inputData.metrics.watchTime) return;
    
    const wtStr = inputData.metrics.watchTime.val;
    const wtNum = parseFloat(wtStr.replace(/[^\d.]/g, ''));
    if (!isNaN(wtNum) && TOTAL_SEC > 0) {
      const pct = (wtNum / TOTAL_SEC) * 100;
      const formattedPct = pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1);
      retAvgWatch.innerHTML = `On average, viewers watched <span class="pct-strong">${formattedPct}%</span> of your video.`;
    }
  }

  function formatYLabel(val) {
    if(val >= 1000) {
      let k = val / 1000;
      k = Math.round(k * 10) / 10;
      return (k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + "K";
    }
    return Math.round(val); 
  }

  const CHART_WIDTH = 320;
  const AXIS_LEFT = 10;
  const AXIS_RIGHT = 280;
  const PLOT_LEFT = AXIS_LEFT + 2.5;
  const PLOT_RIGHT = AXIS_RIGHT - 2.5;
  const PLOT_TOP = 15;
  const AXIS_BOTTOM = 165;
  const PLOT_BOTTOM = AXIS_BOTTOM;
  const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;
  let CX = Array.from({ length: 7 }, (_, i) => PLOT_LEFT + ((PLOT_RIGHT - PLOT_LEFT) / 6) * i);
  const FILL_BOT = AXIS_BOTTOM;

  function clampPlotY(y) {
    return Math.min(PLOT_BOTTOM, Math.max(PLOT_TOP, y));
  }
  
  let datasets = {
    views: { ylabels: ["5.3K", "3.5K", "1.8K"], ys: [165, 180, 172, 163, 165, 165, 15], raw: [0, 0, 0, 0, 0, 0, 5300] },
    playtime: { ylabels: ["3.6h", "2.4h", "1.2h"], ys: [92, 115, 140, 108, 68, 128, 42], raw: [1.8, 1.3, 0.7, 1.5, 2.4, 1.0, 3.0] },
    watchtime: { ylabels: ["4.0s", "2.5s", "1.0s"], ys: [102, 148, 162, 88, 132, 118, 72], raw: [2.0, 0.9, 0.3, 2.4, 1.2, 1.6, 2.8] },
    fullvideo: { ylabels: ["3.0%", "2.0%", "1.0%"], ys: [175, 160, 168, 145, 122, 140, 88], raw: [0.2, 0.5, 0.3, 0.9, 1.4, 1.0, 2.1] },
    followers: { ylabels: ["6", "4", "2"], ys: [138, 162, 102, 175, 148, 155, 48], raw: [2, 0, 4, 0, 1, 1, 5] },
  };

  if(inputData && inputData.metrics) {
    const dataLen = inputData.metrics.views ? inputData.metrics.views.chart.length : 7;
    if (dataLen > 0) {
      const span = PLOT_RIGHT - PLOT_LEFT;
      const stepX = dataLen > 1 ? span / (dataLen - 1) : 0;
      CX = Array.from({ length: dataLen }, (_, i) => PLOT_LEFT + (stepX * i));
    }

    Object.keys(inputData.metrics).forEach(key => {
      const arr = inputData.metrics[key].chart;
      const min = Math.min(...arr);
      const max = Math.max(...arr) || 1; 
      
      const range = max * 1.15;
      const step = range / 3;
      
      let ylabels;
      if (key === "fullVideo") {
         ylabels = [(step*3).toFixed(1)+"%", (step*2).toFixed(1)+"%", step.toFixed(1)+"%"];
      } else if (key === "playTime") {
         ylabels = [(step*3).toFixed(1)+"h", (step*2).toFixed(1)+"h", step.toFixed(1)+"h"];
      } else if (key === "watchTime") {
         ylabels = [(step*3).toFixed(1)+"s", (step*2).toFixed(1)+"s", step.toFixed(1)+"s"];
      } else if (key === "followers") {
         ylabels = [Math.round(step*3), Math.round(step*2), Math.round(step)];
      } else {
         ylabels = [formatYLabel(step*3), formatYLabel(step*2), formatYLabel(step)];
      }

      const ys = arr.map(val => {
        const pct = val / range;
        return clampPlotY(PLOT_BOTTOM - (pct * PLOT_HEIGHT));
      });

      let dsKey = key.toLowerCase();
      datasets[dsKey] = { ylabels, ys, raw: arr.slice() };
      
      const valEl = document.getElementById(`v-${dsKey}`);
      if(valEl) valEl.textContent = inputData.metrics[key].val;
    });

    if(inputData.videoInfo) {
      const vidDateEl = document.querySelector(".vid-date");
      if (vidDateEl) {
        const vi = inputData.videoInfo;
        let [h, m] = (vi.time || '14:10').split(':');
        h = parseInt(h, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        vidDateEl.textContent = `Posted on ${vi.month} ${vi.date}, ${vi.year}, ${h}:${m} ${ampm}`;
        
        if (vi.dur) {
          const durEl = document.getElementById("txt-vt-dur");
          if (durEl) durEl.textContent = vi.dur;
        }
      }
    }

    if(inputData.engagement) {
      document.getElementById("txt-eng-views").textContent = inputData.engagement.views;
      document.getElementById("txt-eng-likes").textContent = inputData.engagement.likes;
      document.getElementById("txt-eng-comments").textContent = inputData.engagement.comments;
      document.getElementById("txt-eng-shares").textContent = inputData.engagement.shares;
      document.getElementById("txt-eng-saves").textContent = inputData.engagement.saves;
    }

    if(inputData.dates && inputData.dates.length > 0) {
      const xCont = document.getElementById("chart-dates");
      if(xCont) {
        const first = inputData.dates[0];
        const last = inputData.dates[inputData.dates.length - 1];
        xCont.innerHTML = `<span>${first}</span><span>${last}</span>`;
      }
    }

    if(inputData.trafficSources) {
      const tsList = document.getElementById("traffic-sources-list");
      if(tsList) {
        const ts = inputData.trafficSources;
        const items = [
          { label: "For You", val: parseFloat(ts.forYou) || 0 },
          { label: "Personal profile", val: parseFloat(ts.profile) || 0 },
          { label: "Other", val: parseFloat(ts.other) || 0 },
          { label: "Following", val: parseFloat(ts.following) || 0 },
          { label: "Search", val: parseFloat(ts.search) || 0 },
          { label: "Direct messages", val: parseFloat(ts.directMessages) || 0 },
          { label: "Sound", val: parseFloat(ts.sound) || 0 }
        ];
        items.sort((a, b) => b.val - a.val);
        let html = "";
        items.forEach(item => {
          html += `<div class="bi"><div class="bi-row"><span class="bi-lbl">${item.label}</span><span class="bi-val">${item.val.toFixed(1)}%</span></div><div class="bi-track"><div class="bi-fill" style="width:${item.val}%"></div></div></div>`;
        });
        tsList.innerHTML = html;
      }
    }

    if(inputData.searchQueries) {
      const sqList = document.getElementById("search-queries-list");
      const sqMsg = document.getElementById("sq-low-traffic-msg");
      if(sqList) {
        if (inputData.searchQueriesLowTraffic) {
          sqList.style.display = "none";
          if (sqMsg) sqMsg.style.display = "block";
        } else {
          sqList.style.display = "flex";
          if (sqMsg) sqMsg.style.display = "none";
          let html = "";
          inputData.searchQueries.forEach(sq => {
            if (sq.q && sq.q.trim() !== "") {
              const p = parseFloat(sq.p) || 0;
              html += `<div class="bi"><div class="bi-row"><span class="bi-lbl">${sq.q}</span><span class="bi-val">${p.toFixed(1)}%</span></div><div class="bi-track"><div class="bi-fill" style="width:${p}%"></div></div></div>`;
            }
          });
          sqList.innerHTML = html;
        }
      }
    }

    const otherPostsThumbs = document.getElementById("otherPostsThumbs");
    if (otherPostsThumbs) {
      const otherPosts = Array.isArray(inputData && inputData.otherPosts)
        ? inputData.otherPosts
        : [];
      otherPostsThumbs.replaceChildren();

      for (let i = 0; i < 3; i++) {
        const thumb = document.createElement("span");
        thumb.className = "other-post-thumb";

        const src = typeof otherPosts[i] === "string" ? otherPosts[i].trim() : "";
        if (src) {
          const img = document.createElement("img");
          img.src = src;
          img.alt = `Other post ${i + 1}`;
          thumb.appendChild(img);
        } else {
          thumb.classList.add("is-empty");
        }

        otherPostsThumbs.appendChild(thumb);
      }
    }
  }

  const svg      = document.getElementById("mainChart");

  const today = new Date();
  const UPDATED_MODE_KEY = "tiktokMockupKeyMetricsUpdateModeV1";

  function getStoredUpdatedMode() {
    if (inputData && inputData.keyMetricsUpdateMode) {
      return inputData.keyMetricsUpdateMode === "realtime" ? "realtime" : "date";
    }
    try {
      const raw = localStorage.getItem(UPDATED_MODE_KEY);
      return raw === "realtime" ? "realtime" : "date";
    } catch (err) {
      return "date";
    }
  }

  function formatUpdatedOnText() {
    return `Updated on ${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}.`;
  }

  function applyUpdatedMode(mode, shouldSave = true) {
    const safeMode = mode === "realtime" ? "realtime" : "date";
    const updatedDateEl = document.getElementById("updated-mode-text");
    if (updatedDateEl) {
      updatedDateEl.textContent = safeMode === "realtime" ? "Updated in real time." : formatUpdatedOnText();
    }
    if (shouldSave) {
      localStorage.setItem(UPDATED_MODE_KEY, safeMode);
    }
  }

  applyUpdatedMode(getStoredUpdatedMode(), false);

  const cgFill   = document.getElementById("cgFill");
  const cgLine   = document.getElementById("cgLine");
  const cgDotsGroup = document.getElementById("cgDots");
  let dots       = [];
  const cgYH     = document.getElementById("cg-yh");
  const cgYM     = document.getElementById("cg-ym");
  const cgYL     = document.getElementById("cg-yl");

    let currentMetricKey = "views";

    function renderChart(key) {
      currentMetricKey = key;
      const dsKey = key.toLowerCase();
    const ds = datasets[dsKey] || datasets.views;
    const { ylabels, ys } = ds;
    const pts = CX.map((x, i) => ({ x, y: clampPlotY(typeof ys[i] === "number" ? ys[i] : PLOT_BOTTOM) }));

    const ptStr = pts.map(p => `${p.x},${p.y}`).join(" ");
    cgLine.setAttribute("points", ptStr);

    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) d += ` L ${pts[i].x},${pts[i].y}`;
    d += ` L ${pts[pts.length - 1].x},${FILL_BOT} L ${pts[0].x},${FILL_BOT} Z`;
    cgFill.setAttribute("d", d);

    if (cgDotsGroup) {
      cgDotsGroup.innerHTML = "";
      dots = [];
      pts.forEach((p, i) => {
        const hit = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        hit.setAttribute("class", "cg-hit");
        hit.setAttribute("cx", p.x);
        hit.setAttribute("cy", p.y);
        hit.setAttribute("r", "12");
        hit.setAttribute("fill", "transparent");
        hit.setAttribute("stroke", "transparent");
        hit.style.cursor = "pointer";
        hit.style.pointerEvents = "all";
        hit.addEventListener("pointerdown", (event) => {
          event.stopPropagation();
          showChartPoint(i, true);
        });
        hit.addEventListener("click", (event) => {
          event.stopPropagation();
          showChartPoint(i, true);
        });
        cgDotsGroup.appendChild(hit);

        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("class", "cg-dot");
        dot.setAttribute("id", `d${i}`);
        dot.setAttribute("cx", p.x);
        dot.setAttribute("cy", p.y);
        dot.setAttribute("r", "1.8");
        dot.setAttribute("fill", "#ffffff");
        dot.setAttribute("stroke", "#0075DC");
        dot.setAttribute("stroke-width", "1.2");
        dot.style.pointerEvents = "none";
        dot.style.display = document.body.classList.contains("hide-dots") ? "none" : "block";
        cgDotsGroup.appendChild(dot);
        dots.push(dot);
      });
    }

    if(cgYH) cgYH.textContent = ylabels[0];
    if(cgYM) cgYM.textContent = ylabels[1];
    if(cgYL) cgYL.textContent = ylabels[2];
  }

  renderChart("views");

    const cells = document.querySelectorAll(".mc");
    cells.forEach(cell => {
      cell.addEventListener("click", () => {
        cells.forEach(c => c.classList.remove("active"));
        cell.classList.add("active");
        selectedChartIdx = null;
        renderChart(cell.dataset.metric);
        // Hide tooltip when switching tabs
        document.getElementById("mc-vline").style.display = "none";
        document.getElementById("mc-tooltip").style.display = "none";
        dots.forEach(dot => {
          if (dot) dot.setAttribute("r", "1.8");
          if (dot) dot.setAttribute("stroke-width", "1.2");
        });
      });
    });

    // Main Chart Interactivity
    const mainChart = document.getElementById("mainChart");
    const mcVline = document.getElementById("mc-vline");
    const mcTooltip = document.getElementById("mc-tooltip");
    const mctDate = document.getElementById("mct-date");
    const mctVal = document.getElementById("mct-val");
    let selectedChartIdx = null;

    if (mainChart) {
      const getNearestChartIndex = (clientX) => {
        const rect = mainChart.getBoundingClientRect();
        const chartX = ((clientX - rect.left) / rect.width) * 320;
        let nearestIdx = 0;
        let minDist = Infinity;
        CX.forEach((cx, i) => {
          const dist = Math.abs(cx - chartX);
          if (dist < minDist) {
            minDist = dist;
            nearestIdx = i;
          }
        });
        return nearestIdx;
      };

      const formatChartValue = (dsKey, rawVal) => {
        if (dsKey === "fullvideo") return rawVal.toFixed(1) + "%";
        if (dsKey === "playtime") return rawVal.toFixed(1) + "h";
        if (dsKey === "watchtime") return rawVal.toFixed(1) + "s";
        if (dsKey === "followers") return rawVal;
        return formatYLabel(rawVal);
      };

      const applyChartDotState = (activeIdx) => {
        const hideInactiveDots = document.body.classList.contains("hide-dots");
        dots.forEach((dot, i) => {
          if (!dot) return;
          const active = activeIdx !== null && i === activeIdx;
          dot.style.display = hideInactiveDots && !active ? "none" : "block";
          dot.setAttribute("r", active ? "4.8" : "1.8");
          dot.setAttribute("stroke-width", active ? "2" : "1.2");
        });
      };

      const showChartPoint = (idx, persist = false) => {
        if (!dots.length) return;
        const safeIdx = Math.max(0, Math.min(dots.length - 1, idx));
        if (persist) selectedChartIdx = safeIdx;

        const dsKey = currentMetricKey.toLowerCase();
        const cx = CX[safeIdx];
        const rect = mainChart.getBoundingClientRect();
        const ds = datasets[dsKey] || datasets.views;
        const rawVal = Array.isArray(ds.raw) && ds.raw[safeIdx] !== undefined ? ds.raw[safeIdx] : 0;
        const formattedVal = formatChartValue(dsKey, rawVal);

        mcVline.setAttribute("x1", cx);
        mcVline.setAttribute("x2", cx);
        mcVline.style.display = "block";

        applyChartDotState(safeIdx);

        mctDate.textContent = inputData && inputData.dates && inputData.dates[safeIdx] ? inputData.dates[safeIdx] : "Day " + (safeIdx + 1);
        mctVal.textContent = formattedVal;

        const tooltipX = (cx / 320) * rect.width;
        mcTooltip.style.left = tooltipX + "px";
        mcTooltip.style.display = "block";
      };

      const clearChartPoint = () => {
        if (selectedChartIdx !== null) {
          showChartPoint(selectedChartIdx, true);
          return;
        }
        mcVline.style.display = "none";
        mcTooltip.style.display = "none";
        applyChartDotState(null);
      };

      mainChart.addEventListener("pointermove", (e) => {
        const idx = getNearestChartIndex(e.clientX);
        showChartPoint(idx, false);
      });

      mainChart.addEventListener("pointerleave", () => {
        clearChartPoint();
      });

      mainChart.addEventListener("click", (e) => {
        const idx = getNearestChartIndex(e.clientX);
        showChartPoint(idx, true);
      });
    }

  const RETENTION_PRESETS = [
    [100, 42, 16, 8, 5.5, 4.3, 3.7, 3.3, 3.1, 3],
    [100, 36, 12, 6.5, 4.5, 3.7, 3.2, 2.9, 2.7, 2.6],
    [100, 48, 19, 9.5, 6.2, 4.8, 4, 3.5, 3.2, 3],
    [100, 32, 10, 5.5, 3.8, 3.2, 2.8, 2.5, 2.3, 2.2],
    [100, 55, 22, 11, 7.2, 5.5, 4.5, 3.9, 3.5, 3.2],
    [100, 40, 14, 7, 4.8, 3.9, 3.4, 3, 2.8, 2.6],
    [100, 28, 8.5, 4.8, 3.4, 2.9, 2.5, 2.2, 2, 1.9],
    [100, 44, 17, 8.5, 5.4, 4.2, 3.5, 3, 2.7, 2.5],
    [100, 34, 11, 6, 4, 3.3, 2.9, 2.5, 2.3, 2.1],
    [100, 46, 13, 6.8, 4.6, 3.8, 3.2, 2.8, 2.5, 2.3]
  ];

  let RET_DATA = RETENTION_PRESETS[0].slice();
  if (inputData && Number.isInteger(inputData.retentionPreset) && RETENTION_PRESETS[inputData.retentionPreset]) {
    RET_DATA = RETENTION_PRESETS[inputData.retentionPreset].slice();
  }

  let TOTAL_SEC   = 22;
  const CURVE_X0    = 8;
  const CURVE_X1    = 258;
  const CURVE_RANGE = CURVE_X1 - CURVE_X0;  
  
  let playTimer = null;
  let isPlaying = false;
  
  // Need to update the watch text now that we've set the default TOTAL_SEC
  updateAvgWatchText();
  
  // Video upload logic
  const retPlayer = document.getElementById('retPlayer');
  const retInput = document.getElementById('retInput');
  const retVid = document.getElementById('retVid');
  const retPlaceholder = document.getElementById('retPlaceholder');
  const retOverlays = document.getElementById('retOverlays');
  const retTimeTotal = document.getElementById('retTimeTotal');
  const videoInputBtn = document.getElementById('videoInputBtn');
  const RET_VIDEO_DB_NAME = "tiktokMockupMedia";
  const RET_VIDEO_STORE_NAME = "media";
  const RET_VIDEO_KEY = "retentionVideo";
  let retVideoObjectUrl = null;
  let storedRetVideoRecord = null;
  let tiktokFeedObjectUrl = null;
  let pendingTikTokOpenAfterInput = false;
  const deviceHome = document.getElementById("deviceHome");
  const homeTikTokBtn = document.getElementById("homeTikTokBtn");
  const homeStudioBtn = document.getElementById("homeStudioBtn");
  const tiktokFeedScreen = document.getElementById("tiktokFeedScreen");
  const ttFeedBackBtn = document.getElementById("ttFeedBackBtn");
  const ttFeedVideo = document.getElementById("ttFeedVideo");
  const ttVideoStage = document.getElementById("ttVideoStage");
  const ttInputVideoBtn = document.getElementById("ttInputVideoBtn");
  const hdrBackBtn = document.querySelector(".hdr-back");
  let currentDeviceMode = "home";

  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB is unavailable"));
        return;
      }

      const request = indexedDB.open(RET_VIDEO_DB_NAME, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(RET_VIDEO_STORE_NAME)) {
          db.createObjectStore(RET_VIDEO_STORE_NAME);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open media database"));
    });
  }

  function readStoredRetVideo() {
    return openMediaDb().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(RET_VIDEO_STORE_NAME, "readonly");
      const request = tx.objectStore(RET_VIDEO_STORE_NAME).get(RET_VIDEO_KEY);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read saved video"));
      tx.oncomplete = () => db.close();
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error("Could not read saved video"));
      };
    }));
  }

  function saveStoredRetVideo(blob, thumbnailDataUrl = null) {
    return openMediaDb().then(db => new Promise((resolve, reject) => {
      const record = {
        blob,
        thumbnailDataUrl,
        name: blob.name || "retention-video",
        type: blob.type || "video/mp4",
        updatedAt: Date.now()
      };
      const tx = db.transaction(RET_VIDEO_STORE_NAME, "readwrite");
      const request = tx.objectStore(RET_VIDEO_STORE_NAME).put(record, RET_VIDEO_KEY);

      request.onsuccess = () => resolve(record);
      request.onerror = () => reject(request.error || new Error("Could not save video"));
      tx.oncomplete = () => db.close();
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error("Could not save video"));
      };
    }));
  }

  function captureFirstVideoFrame(videoUrl) {
    return new Promise((resolve, reject) => {
      const probeVideo = document.createElement("video");
      let done = false;
      let timeoutId = null;

      const cleanup = () => {
        clearTimeout(timeoutId);
        probeVideo.removeEventListener("loadeddata", drawFrame);
        probeVideo.removeEventListener("seeked", drawFrame);
        probeVideo.removeEventListener("error", handleError);
        probeVideo.removeAttribute("src");
        probeVideo.load();
      };

      const finish = (value, isError = false) => {
        if (done) return;
        done = true;
        cleanup();
        isError ? reject(value) : resolve(value);
      };

      function drawFrame() {
        if (!probeVideo.videoWidth || !probeVideo.videoHeight) return;

        const canvas = document.createElement("canvas");
        canvas.width = probeVideo.videoWidth;
        canvas.height = probeVideo.videoHeight;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          finish(new Error("Canvas context unavailable"), true);
          return;
        }

        ctx.drawImage(probeVideo, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL("image/jpeg", 0.92));
      }

      function handleError() {
        finish(new Error("Video frame could not be decoded"), true);
      }

      probeVideo.addEventListener("loadeddata", drawFrame);
      probeVideo.addEventListener("seeked", drawFrame);
      probeVideo.addEventListener("error", handleError);
      probeVideo.addEventListener("loadedmetadata", () => {
        if (probeVideo.readyState >= 2) {
          drawFrame();
        } else {
          try {
            probeVideo.currentTime = 0;
          } catch (err) {
            // Some mobile decoders reject explicit seeking to the first frame.
          }
        }
      }, { once: true });

      timeoutId = setTimeout(() => {
        finish(new Error("Timed out while reading first video frame"), true);
      }, 5000);

      probeVideo.muted = true;
      probeVideo.playsInline = true;
      probeVideo.preload = "auto";
      probeVideo.src = videoUrl;
      probeVideo.load();
    });
  }

  function applyVideoFrameThumbnail(dataUrl) {
    const mainThumb = document.getElementById("vidThumb");
    const mainThumbImg = document.getElementById("thumbImg");

    if (mainThumb && mainThumbImg) {
      mainThumbImg.src = dataUrl;
      mainThumb.classList.add("has-image");
    }

    if (retVid) {
      retVid.poster = dataUrl;
    }
  }

  function applyRetVideoBlob(blob, options = {}) {
    const { thumbnailDataUrl = null, autoplay = false, persist = false } = options;
    storedRetVideoRecord = {
      blob,
      thumbnailDataUrl,
      name: blob.name || "retention-video",
      type: blob.type || "video/mp4",
      updatedAt: Date.now()
    };

    if (retVideoObjectUrl) {
      URL.revokeObjectURL(retVideoObjectUrl);
    }

    const url = URL.createObjectURL(blob);
    retVideoObjectUrl = url;

    if (thumbnailDataUrl) {
      applyVideoFrameThumbnail(thumbnailDataUrl);
    }

    if (persist) {
      saveStoredRetVideo(blob, thumbnailDataUrl).catch(err => {
        console.warn("Could not save video for reload", err);
      });
    }

    captureFirstVideoFrame(url)
      .then((dataUrl) => {
        if (retVideoObjectUrl !== url) return;
        applyVideoFrameThumbnail(dataUrl);
        storedRetVideoRecord = { ...storedRetVideoRecord, thumbnailDataUrl: dataUrl };

        if (persist) {
          saveStoredRetVideo(blob, dataUrl).catch(err => {
            console.warn("Could not save video thumbnail for reload", err);
          });
        }
      })
      .catch((err) => {
        if (!thumbnailDataUrl) {
          console.warn("Could not generate thumbnail from video", err);
        }
      });

    retVid.onloadedmetadata = () => {
      if (Number.isFinite(retVid.duration) && retVid.duration > 0) {
        TOTAL_SEC = retVid.duration;
      }

      const m = Math.floor(TOTAL_SEC / 60);
      const s = Math.floor(TOTAL_SEC % 60);
      retTimeTotal.textContent = `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
      updateAvgWatchText();
      updateScrubberUI(0, true);

      if (autoplay) {
        startPlay();
      } else {
        stopPlay();
      }
    };

    retVid.src = url;
    retVid.style.display = 'block';
    retPlaceholder.style.display = 'none';
    retOverlays.style.display = 'flex';
    retPlayer.classList.add('has-image');
    retVid.load();
  }

  function handleSelectedRetVideo(file) {
    if (!file) return;
    applyRetVideoBlob(file, { autoplay: true, persist: true });
  }

  function loadStoredRetVideo() {
    readStoredRetVideo()
      .then(record => {
        if (!record || !(record.blob instanceof Blob)) return;
        storedRetVideoRecord = record;
        applyRetVideoBlob(record.blob, {
          thumbnailDataUrl: record.thumbnailDataUrl || null,
          autoplay: false,
          persist: !record.thumbnailDataUrl
        });
      })
      .catch(err => {
        console.warn("Could not load saved video", err);
      });
  }

  function setDeviceMode(mode) {
    syncMirroredStatusBars();
    currentDeviceMode = mode;
    const isHome = mode === "home";
    const isTikTok = mode === "tiktok";
    if (deviceHome) deviceHome.classList.toggle("is-active", isHome);
    if (tiktokFeedScreen) {
      tiktokFeedScreen.classList.toggle("is-active", isTikTok);
      tiktokFeedScreen.setAttribute("aria-hidden", isTikTok ? "false" : "true");
    }
    if (phoneWrap) phoneWrap.classList.toggle("device-launcher-open", mode !== "studio");
    if (showAnalyticsBtn) showAnalyticsBtn.textContent = mode === "studio" ? "Ke menu" : "Analytic";

    if (!isTikTok && ttFeedVideo) {
      ttFeedVideo.pause();
    }
  }

  function showTikTokNoVideo() {
    if (ttVideoStage) ttVideoStage.classList.remove("has-video");
    if (tiktokFeedObjectUrl) {
      URL.revokeObjectURL(tiktokFeedObjectUrl);
      tiktokFeedObjectUrl = null;
    }
    if (ttFeedVideo) {
      ttFeedVideo.pause();
      ttFeedVideo.removeAttribute("src");
      ttFeedVideo.load();
    }
  }

  function updateTikTokFeedMetrics() {
    refreshInputDataFromStorage();
    const engagement = inputData && inputData.engagement ? inputData.engagement : {};
    const feedText = getTikTokFeedText();
    const viewsEl = document.getElementById("ttViews");
    const likesEl = document.getElementById("ttLikes");
    const commentsEl = document.getElementById("ttComments");
    const savesEl = document.getElementById("ttSaves");
    const locationEl = document.getElementById("ttLocation");
    const privacyButtonEl = document.getElementById("ttPrivacyButton");
    const bottomInfoEl = document.getElementById("ttBottomInfo");
    const captionEl = document.getElementById("ttCaption");
    const copyEl = document.getElementById("ttVideoCopy");
    const viewsRowEl = document.getElementById("ttViewsRow");

    const setText = (id, value = "") => {
      const el = document.getElementById(id);
      if (!el) return "";
      const text = String(value || "").trim();
      el.textContent = text;
      return text;
    };

    const formatFeedComments = value => {
      const text = String(value || "").trim();
      if (!text) return "";
      const numericText = text.replace(/,/g, "");
      return /^0+(?:\.0+)?$/.test(numericText) ? "Add 1st" : text;
    };

    const views = String(engagement.views || "").trim();
    const feedViews = views.replace(/,/g, "");
    const viewsSuffix = String(feedText.viewsSuffix || "").trim();
    if (viewsEl) viewsEl.textContent = feedViews ? `${feedViews}${viewsSuffix ? ` ${viewsSuffix}` : ""}` : "";
    setText("ttSearchText", feedText.searchText);
    if (likesEl) likesEl.textContent = String(engagement.likes || "").trim();
    if (commentsEl) commentsEl.textContent = formatFeedComments(engagement.comments);
    if (savesEl) savesEl.textContent = String(engagement.saves || "").trim();

    const locationText = setText("ttLocationText", feedText.location);
    if (locationEl) locationEl.classList.toggle("is-empty", !locationText);
    const privacyText = setText("ttPrivacyText", feedText.privacyText);
    if (privacyButtonEl) privacyButtonEl.classList.toggle("is-empty", !privacyText);

    const hasCopy = ["ttHookText", "ttBrandText"].some(id => setText(id) !== "");
    const hasCaption = [
      locationText,
      setText("ttUsername", feedText.username),
      setText("ttPostAge", feedText.postAge),
      setText("ttCaptionText", feedText.description),
      setText("ttQueryText")
    ].some(value => String(value || "").trim() !== "");

    if (copyEl) copyEl.classList.toggle("is-empty", !hasCopy);
    if (captionEl) captionEl.classList.toggle("is-empty", !hasCaption);
    if (viewsRowEl) viewsRowEl.classList.toggle("is-empty", !views);
    if (bottomInfoEl) bottomInfoEl.classList.toggle("is-empty", !views && !privacyText);
  }

  function initTikTokFeedOverlayDrag() {
    if (window.__tiktokFeedOverlayDragInitialized) return;
    const screen = document.getElementById("tiktokFeedScreen");
    const actions = document.querySelector(".tt-right-actions");
    const likesButton = document.getElementById("ttLikes")?.closest("button");
    const avatar = document.querySelector(".tt-avatar");
    if (!screen || !actions || !likesButton || !avatar) return;

    window.__tiktokFeedOverlayDragInitialized = true;
    const storageKey = "tiktokMockupFeedOverlayLayoutV1";
    let layout = { actionsShiftY: 0, avatarShiftY: 0 };
    let dragState = null;
    let avatarDragState = null;

    function clampLayout(next) {
      const screenHeight = screen.getBoundingClientRect().height || window.innerHeight || 0;
      const minActionsShift = -Math.max(420, Math.round(screenHeight * 0.65));
      const maxActionsShift = Math.max(180, Math.round(screenHeight * 0.25));
      const minAvatarShift = -120;
      const maxAvatarShift = 120;
      return {
        actionsShiftY: Math.min(Math.max(next.actionsShiftY, minActionsShift), maxActionsShift),
        avatarShiftY: Math.min(Math.max(next.avatarShiftY, minAvatarShift), maxAvatarShift)
      };
    }

    function applyLayout(shouldSave) {
      layout = clampLayout(layout);
      actions.style.setProperty("--tt-actions-shift-y", `${layout.actionsShiftY}px`);
      avatar.style.setProperty("--tt-avatar-shift-y", `${layout.avatarShiftY}px`);
      if (shouldSave) {
        localStorage.setItem(storageKey, JSON.stringify(layout));
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && Number.isFinite(saved.actionsShiftY) && Number.isFinite(saved.avatarShiftY)) {
        layout = { actionsShiftY: saved.actionsShiftY, avatarShiftY: saved.avatarShiftY };
      } else if (saved && Number.isFinite(saved.actionsBottom) && Number.isFinite(saved.avatarShiftY)) {
        const currentBottom = 150;
        layout = { actionsShiftY: currentBottom - saved.actionsBottom, avatarShiftY: saved.avatarShiftY };
      }
    } catch (err) {}

    applyLayout(false);

    likesButton.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      dragState = {
        pointerId: event.pointerId,
        startY: event.clientY,
        startShiftY: layout.actionsShiftY
      };
      try { likesButton.setPointerCapture(event.pointerId); } catch (err) {}
      event.preventDefault();
    });

    avatar.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      avatarDragState = {
        pointerId: event.pointerId,
        startY: event.clientY,
        startShiftY: layout.avatarShiftY
      };
      try { avatar.setPointerCapture(event.pointerId); } catch (err) {}
      event.preventDefault();
    });

    window.addEventListener("pointermove", (event) => {
      if (dragState && event.pointerId === dragState.pointerId) {
        layout.actionsShiftY = dragState.startShiftY + (event.clientY - dragState.startY);
        applyLayout(false);
      }
      if (avatarDragState && event.pointerId === avatarDragState.pointerId) {
        layout.avatarShiftY = avatarDragState.startShiftY + (event.clientY - avatarDragState.startY);
        applyLayout(false);
      }
    });

    const finishDrag = event => {
      let changed = false;
      if (dragState && event.pointerId === dragState.pointerId) {
        dragState = null;
        changed = true;
      }
      if (avatarDragState && event.pointerId === avatarDragState.pointerId) {
        avatarDragState = null;
        changed = true;
      }
      if (changed) applyLayout(true);
    };

    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);
    window.addEventListener("resize", () => applyLayout(false));
  }

  initTikTokFeedOverlayDrag();

  document.querySelectorAll("[data-feed-field]").forEach(el => {
    el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "false");
    const stopFeedEditEvent = event => event.stopPropagation();
    const getEditableValue = () => (el.id === "ttCaptionText" ? el.innerText : el.textContent);
    el.addEventListener("pointerdown", event => event.stopPropagation());
    el.addEventListener("mousedown", stopFeedEditEvent);
    el.addEventListener("click", stopFeedEditEvent);
    el.addEventListener("blur", () => {
      const field = el.dataset.feedField;
      if (!field) return;
      saveTikTokFeedTextPatch({ [field]: getEditableValue().trim() });
      updateTikTokFeedMetrics();
    });
    el.addEventListener("keydown", event => {
      if (el.id === "ttCaptionText" && event.key === "Enter") {
        event.preventDefault();
        document.execCommand("insertLineBreak");
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        el.blur();
      }
    });
  });

  function initTikTokCaptionResize() {
    if (window.__tiktokCaptionResizeInitialized) return;
    const caption = document.getElementById("ttCaption");
    const handle = document.getElementById("ttCaptionResize");
    const screen = document.getElementById("tiktokFeedScreen");
    if (!caption || !handle) return;

    window.__tiktokCaptionResizeInitialized = true;
    const storageKey = "tiktokMockupFeedCaptionWidthV2";
    const minWidth = 1000;
    let dragState = null;

    function getMaxWidth() {
      const screenRect = screen ? screen.getBoundingClientRect() : null;
      const screenWidth = screenRect && screenRect.width ? screenRect.width : (window.innerWidth || 0);
      return Math.max(minWidth, Math.min(1000, screenWidth - 200));
    }

    function applyWidth(width, shouldSave) {
      const nextWidth = Math.min(Math.max(width, minWidth), getMaxWidth());
      caption.style.setProperty("--tt-caption-width", `${nextWidth}px`);
      if (shouldSave) {
        localStorage.setItem(storageKey, String(nextWidth));
      }
    }

    const savedWidth = parseFloat(localStorage.getItem(storageKey));
    if (Number.isFinite(savedWidth)) {
      applyWidth(savedWidth, false);
    } else {
      applyWidth(caption.getBoundingClientRect().width, false);
    }

    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const rect = caption.getBoundingClientRect();
      dragState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startWidth: rect.width
      };
      caption.classList.add("is-resizing");
      try { handle.setPointerCapture(event.pointerId); } catch (err) {}
      event.preventDefault();
    });

    window.addEventListener("pointermove", (event) => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      applyWidth(dragState.startWidth + (event.clientX - dragState.startX), false);
    });

    const finishResize = event => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      dragState = null;
      caption.classList.remove("is-resizing");
      applyWidth(caption.getBoundingClientRect().width, true);
    };

    window.addEventListener("pointerup", finishResize);
    window.addEventListener("pointercancel", finishResize);
    window.addEventListener("resize", () => applyWidth(caption.getBoundingClientRect().width, false));
  }

  initTikTokCaptionResize();

  function applyTikTokFeedVideo(blob, autoplay = true) {
    if (!ttFeedVideo || !ttVideoStage || !(blob instanceof Blob)) {
      showTikTokNoVideo();
      return;
    }

    if (tiktokFeedObjectUrl) URL.revokeObjectURL(tiktokFeedObjectUrl);
    tiktokFeedObjectUrl = URL.createObjectURL(blob);
    ttFeedVideo.src = tiktokFeedObjectUrl;
    ttFeedVideo.muted = true;
    ttVideoStage.classList.add("has-video");
    ttFeedVideo.load();

    if (autoplay) {
      ttFeedVideo.play().catch(err => {
        console.warn("TikTok preview autoplay blocked", err);
      });
    }
  }

  function showTikTokFeed(record = null) {
    updateTikTokFeedMetrics();
    setDeviceMode("tiktok");

    if (record && record.blob instanceof Blob) {
      applyTikTokFeedVideo(record.blob, true);
    } else {
      showTikTokNoVideo();
    }
  }

  function openTikTokFromLauncher() {
    if (storedRetVideoRecord && storedRetVideoRecord.blob instanceof Blob) {
      showTikTokFeed(storedRetVideoRecord);
      return;
    }

    showTikTokFeed(null);
    readStoredRetVideo()
      .then(record => {
        if (!record || !(record.blob instanceof Blob)) return;
        storedRetVideoRecord = record;
        applyTikTokFeedVideo(record.blob, true);
      })
      .catch(err => {
        console.warn("Could not open TikTok video", err);
      });
  }

  if (homeTikTokBtn) {
    homeTikTokBtn.addEventListener("click", openTikTokFromLauncher);
  }

  if (homeStudioBtn) {
    homeStudioBtn.addEventListener("click", () => setDeviceMode("studio"));
  }

  if (showAnalyticsBtn) {
    showAnalyticsBtn.addEventListener("click", () => {
      setDeviceMode(currentDeviceMode === "studio" ? "home" : "studio");
    });
  }

  if (ttFeedBackBtn) {
    ttFeedBackBtn.addEventListener("click", () => setDeviceMode("home"));
  }

  if (hdrBackBtn) {
    hdrBackBtn.addEventListener("click", () => setDeviceMode("home"));
  }

  if (ttInputVideoBtn) {
    ttInputVideoBtn.addEventListener("click", () => {
      pendingTikTokOpenAfterInput = true;
      retInput.click();
    });
  }

  if (ttVideoStage) {
    ttVideoStage.addEventListener("click", (e) => {
      if (!ttVideoStage.classList.contains("has-video") || e.target.closest("button")) return;
      if (ttFeedVideo.paused) {
        ttFeedVideo.play().catch(err => console.warn("TikTok preview play blocked", err));
      } else {
        ttFeedVideo.pause();
      }
    });
  }

  setDeviceMode("home");

  retPlayer.addEventListener('click', (e) => {
    // Prevent triggering upload if clicking play button or scrubber
    if (!e.target.closest('#playBtn') && !e.target.closest('.rp-scrub-area')) {
      if (retVid && retVid.src && retVid.src !== "" && !retVid.src.endsWith(window.location.href)) {
        isPlaying ? stopPlay() : startPlay();
      } else {
        retInput.click();
      }
    }
  });

  retInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      handleSelectedRetVideo(file);
      if (pendingTikTokOpenAfterInput) {
        showTikTokFeed({ blob: file });
      }
      retInput.value = "";
    }
    pendingTikTokOpenAfterInput = false;
  });

  if (videoInputBtn) {
    videoInputBtn.addEventListener("click", (e) => {
      e.preventDefault();
      retInput.click();
    });
  }

  const scrubWrap   = document.getElementById("scrubWrap");
  const scrubTrack  = document.getElementById("scrubTrack");
  const scrubFill   = document.getElementById("scrubFill");
  const scrubThumb  = document.getElementById("scrubThumb");
  const retTimeLabel= document.getElementById("retTimeLabel");
  const retCLine    = document.getElementById("retCLine");
  const retCDot     = document.getElementById("retCDot");
  const retCurve    = document.getElementById("retCurve");
  const retFillSVG  = document.getElementById("retFill");

  function drawRetentionCurve() {
    const numPoints = RET_DATA.length;
    if (numPoints < 2) return;

    const stepX = CURVE_RANGE / (numPoints - 1);
    const clampY = y => Math.max(15, Math.min(70, y));
    const points = RET_DATA.map((val, i) => ({
      x: CURVE_X0 + (i * stepX),
      y: clampY(70 - ((Math.max(0, Math.min(100, val)) / 100) * 55))
    }));

    let d = `M ${points[0].x},${points[0].y} `;
    const cornerRoundness = 0.16;

    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const point = points[i];
      const next = points[i + 1];
      const inX = point.x - ((point.x - prev.x) * cornerRoundness);
      const inY = point.y - ((point.y - prev.y) * cornerRoundness);
      const outX = point.x + ((next.x - point.x) * cornerRoundness);
      const outY = point.y + ((next.y - point.y) * cornerRoundness);

      d += `L ${inX},${inY} Q ${point.x},${point.y} ${outX},${outY} `;
    }

    const last = points[points.length - 1];
    d += `L ${last.x},${last.y} `;
    
    if(retCurve) {
      retCurve.setAttribute("d", d);
      retCurve.setAttribute("stroke-linejoin", "round");
      retCurve.setAttribute("stroke-linecap", "round");
    }
    if(retFillSVG) {
      const dFill = d + `L ${CURVE_X1},70 L ${CURVE_X0},70 Z`;
      retFillSVG.setAttribute("d", dFill);
    }
  }
  drawRetentionCurve();

  let scrubPct  = 0;
  let isDrag    = false;

  function retentionAtTime(sec) {
    if (!RET_DATA.length) return 0;
    if (RET_DATA.length === 1 || TOTAL_SEC <= 0) return RET_DATA[0];

    const pctSec = Math.max(0, Math.min(1, sec / TOTAL_SEC));
    const idxExact = pctSec * (RET_DATA.length - 1);
    const i = Math.floor(idxExact);
    if(i >= RET_DATA.length - 1) return RET_DATA[RET_DATA.length - 1];
    
    const t = idxExact - i;
    const value = RET_DATA[i] + ((RET_DATA[i + 1] - RET_DATA[i]) * t);
    return Math.max(0, Math.min(100, value));
  }

  function updateScrubberUI(pct, skipSync = false, snappedSecond = null) {
    pct = Math.max(0, Math.min(1, pct));
    scrubPct = pct;

    const w = scrubTrack.offsetWidth || 1;
    const px = pct * w;
    scrubFill.style.width = px + "px";
    scrubThumb.style.transform = `translate(${px}px, -50%)`;

    const rawSec = pct * TOTAL_SEC;
    const sec = Number.isFinite(snappedSecond)
      ? Math.max(0, Math.min(TOTAL_SEC, snappedSecond))
      : rawSec;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const retPct = retentionAtTime(sec);
    const retTimeText = `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    retTimeLabel.innerHTML = `<span class="ret-time">${retTimeText}</span> (<span class="ret-pct">${Math.round(retPct)}%</span>)`;

    // Sync video frame!
    if (!skipSync && retVid && retVid.readyState >= 1) {
      try {
        retVid.currentTime = sec;
      } catch (err) {
        // Silently ignore seek errors if decoder is busy
      }
    }

    const chartY = 70 - ((retPct / 100) * 55);
    const chartPct = Number.isFinite(snappedSecond) && TOTAL_SEC > 0
      ? sec / TOTAL_SEC
      : pct;
    const chartX = CURVE_X0 + (chartPct * CURVE_RANGE);

    try {
      retCLine.setAttribute("x1", chartX);
      retCLine.setAttribute("x2", chartX);
      retCDot.setAttribute("cx", chartX);
      retCDot.setAttribute("cy", chartY);
    } catch (e) { }
  }

  updateScrubberUI(0);

  function pctFromEvent(e) {
    const rect = scrubTrack.getBoundingClientRect();
    const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    return (clientX - rect.left) / rect.width;
  }

  scrubWrap.addEventListener("pointerdown", e => {
    isDrag = true;
    scrubWrap.setPointerCapture(e.pointerId);
    stopPlay();
    updateScrubberUI(pctFromEvent(e));
  });
  scrubWrap.addEventListener("pointermove", e => {
    if (isDrag) updateScrubberUI(pctFromEvent(e));
  });
  scrubWrap.addEventListener("pointerup", e => {
    if (isDrag) {
      isDrag = false;
      scrubWrap.releasePointerCapture(e.pointerId);
    }
  });
  scrubWrap.addEventListener("pointercancel", e => { isDrag = false; });

  const playBtn   = document.getElementById("playBtn");
  const icoPlay   = playBtn ? playBtn.querySelector(".ico-play") : null;
  const icoPause  = playBtn ? playBtn.querySelector(".ico-pause") : null;

  retVid.addEventListener('timeupdate', () => {
    if (!isPlaying) return;
    if (TOTAL_SEC > 0) {
      const flooredSec = Math.floor(retVid.currentTime);
      scrubPct = flooredSec / TOTAL_SEC;
      if (scrubPct >= 1) { scrubPct = 1; stopPlay(); }
      updateScrubberUI(scrubPct, true, flooredSec);
    }
  });

  function startPlay() {
    isPlaying = true;
    retVid.muted = false; retVid.volume = 1; retVid.play().catch(e => { console.error('Play blocked', e); });
    if (scrubPct >= 1) scrubPct = 0;
    if (icoPlay) icoPlay.style.display  = "none";
    if (icoPause) icoPause.style.display = "none";
    if (playBtn) playBtn.style.opacity  = "0";
    
    if (retOverlays) retOverlays.style.opacity = "0";
  }

  function stopPlay() {
    isPlaying = false;
    retVid.pause();
    if (icoPlay) icoPlay.style.display  = "";
    if (icoPause) icoPause.style.display = "none";
    if (playBtn) playBtn.style.opacity  = "1";
    
    if (retOverlays) retOverlays.style.opacity = "1";
  }

  if (playBtn) {
    playBtn.addEventListener("click", e => {
      e.stopPropagation();
      isPlaying ? stopPlay() : startPlay();
    });
  }

  const vidThumb    = document.getElementById("vidThumb");
  const thumbInput  = document.getElementById("thumbInput");
  const thumbImg    = document.getElementById("thumbImg");

  if (vidThumb && thumbInput && thumbImg) {
    vidThumb.addEventListener("click", () => thumbInput.click());
    thumbInput.addEventListener("change", () => {
      const file = thumbInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        thumbImg.src = e.target.result;
        vidThumb.classList.add("has-image");
      };
      reader.readAsDataURL(file);
    });
  }

  function autoShrinkMetricVals() {
    document.querySelectorAll(".mc-val").forEach(el => {
      el.style.fontSize = "20px"; 
      let size = 20;
      while (el.scrollWidth > el.clientWidth && size > 11) {
        size -= 0.5;
        el.style.fontSize = `${size}px`;
      }
    });
  }
  autoShrinkMetricVals();
  document.querySelectorAll(".mc").forEach(mc => {
    mc.addEventListener("click", () => setTimeout(autoShrinkMetricVals, 50));
  });

  // Auto-play when scrolled into view
  const retObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && retVid && retVid.readyState >= 1 && !isPlaying) {
        startPlay();
      }
    });
  }, { threshold: 0.5 });
  
  if (retPlayer) retObserver.observe(retPlayer);
  loadStoredRetVideo();

});


// Ice Physics Scrollbar
const scrollBox = document.querySelector('.page-scroll');
const iceTrack = document.getElementById('iceScrollTrack');
const iceThumb = document.getElementById('iceScrollThumb');

if (scrollBox && iceTrack && iceThumb) {
  let isDragging = false;
  let startY = 0;
  let currentThumbY = 0;
  let lastThumbY = 0;
  let velocity = 0;
  let animationFrameId = null;

  function updateScroll() {
    const trackH = iceTrack.offsetHeight;
    const thumbH = iceThumb.offsetHeight;
    const maxThumbY = trackH - thumbH;
    const maxScroll = scrollBox.scrollHeight - scrollBox.clientHeight;
    
    if (maxThumbY <= 0 || maxScroll <= 0) return;
    const ratio = currentThumbY / maxThumbY;
    scrollBox.scrollTop = ratio * maxScroll;
  }

  function applyPhysics() {
    if (isDragging) return;
    
    // Slippery ice friction (momentum decays slowly)
    velocity *= 0.95; 
    
    if (Math.abs(velocity) > 0.1) {
      currentThumbY += velocity;
      
      const maxThumbY = iceTrack.offsetHeight - iceThumb.offsetHeight;
      if (currentThumbY < 0) {
        currentThumbY = 0;
        velocity *= -0.5; // slight bounce off top wall
      } else if (currentThumbY > maxThumbY) {
        currentThumbY = maxThumbY;
        velocity *= -0.5; // slight bounce off bottom wall
      }
      
      iceThumb.style.transform = `translateY(${currentThumbY}px)`;
      updateScroll();
      
      animationFrameId = requestAnimationFrame(applyPhysics);
    }
  }

  iceThumb.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startY = e.clientY - currentThumbY;
    velocity = 0;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    iceThumb.setPointerCapture(e.pointerId);
  });

  iceThumb.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const newY = e.clientY - startY;
    
    const maxThumbY = iceTrack.offsetHeight - iceThumb.offsetHeight;
    lastThumbY = currentThumbY;
    currentThumbY = Math.max(0, Math.min(newY, maxThumbY));
    
    // Track momentum
    velocity = currentThumbY - lastThumbY;
    
    iceThumb.style.transform = `translateY(${currentThumbY}px)`;
    updateScroll();
  });

  iceThumb.addEventListener('pointerup', (e) => {
    isDragging = false;
    iceThumb.releasePointerCapture(e.pointerId);
    // Let go! Kick off the momentum loop
    animationFrameId = requestAnimationFrame(applyPhysics);
  });

  // Sync scrollbar if scrolled normally (mouse wheel)
  scrollBox.addEventListener('scroll', () => {
    if (isDragging || Math.abs(velocity) > 0.1) return;
    const maxScroll = scrollBox.scrollHeight - scrollBox.clientHeight;
    if (maxScroll <= 0) return;
    
    const ratio = scrollBox.scrollTop / maxScroll;
    const maxThumbY = iceTrack.offsetHeight - iceThumb.offsetHeight;
    currentThumbY = ratio * maxThumbY;
    iceThumb.style.transform = `translateY(${currentThumbY}px)`;
  });
}
