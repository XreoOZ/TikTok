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

  function syncMirrorsIfPresent() {
    if (typeof window.syncMirroredStatusBars === "function") {
      window.syncMirroredStatusBars();
    }
  }

  const NAVBAR_ICON_STORAGE_KEY = "tiktokMockupNavbarIconVisibleV1";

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
  const CANVAS_ZOOM_STORAGE_KEY = "tiktokMockupCanvasZoomV2";
  const MIN_CANVAS_ZOOM = 0.70;
  const MAX_CANVAS_ZOOM = 1.20;
  const CANVAS_ZOOM_STEP = 0.05;
  const canvasZoomRange = document.getElementById("canvasZoomRange");
  const canvasZoomLabel = document.getElementById("canvasZoomLabel");
  const canvasZoomOutBtn = document.getElementById("canvasZoomOut");
  const canvasZoomInBtn = document.getElementById("canvasZoomIn");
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
    
    document.querySelectorAll('.sb-time').forEach(el => el.textContent = timeStr);
  }
  updateStatusBarTime();
  setInterval(updateStatusBarTime, 10000);
  window.updateStatusBarTime = updateStatusBarTime;

  const DEFAULT_VIEWERS = {
    total: "18.2K",
    diff: "+1.6K",
    types: {
      newPct: 79,
      retPct: 21,
      nonPct: 100,
      folPct: 0
    },
    gender: {
      male: 72,
      female: 28,
      other: 0
    },
    age: [
      { label: "18 - 24", pct: 42 },
      { label: "25 - 34", pct: 45 },
      { label: "35 - 44", pct: 7 },
      { label: "45 - 54", pct: 3 },
      { label: "55+", pct: 3 }
    ],
    locations: [
      { label: "United States", pct: 82.0 },
      { label: "United Kingdom", pct: 9.4 },
      { label: "Canada", pct: 4.2 },
      { label: "Australia", pct: 3.1 },
      { label: "Germany", pct: 1.3 }
    ]
  };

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
  const rawDataForInit = localStorage.getItem("tiktokMockupData");
  let storedData = null;
  if(rawDataForInit) {
    try { storedData = JSON.parse(rawDataForInit); } catch(e){}
  }
  const data = (storedData && storedData.viewers) ? storedData.viewers : DEFAULT_VIEWERS;
  
  const sIcons = (storedData && storedData.statusBarIcons) ? storedData.statusBarIcons : DEFAULT_SB_ICONS;
  if (sIcons.batteryPct === undefined) sIcons.batteryPct = 100;
  if (sIcons.batteryType === undefined) sIcons.batteryType = "normal";
  if (sIcons.signalBars === undefined) sIcons.signalBars = 4;
  if (sIcons.networkIconStyle === undefined) sIcons.networkIconStyle = DEFAULT_NETWORK_ICON_STYLE;
  
  const sIconsOrder = (storedData && storedData.statusBarIconsOrder) ? storedData.statusBarIconsOrder : [];
  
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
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
    syncMirrorsIfPresent();
  };
  
  // Drag to scroll for tabs-bar
  const tabsBar = document.querySelector('.tabs-bar');
  if (tabsBar) {
    let isDown = false;
    let startX;
    let scrollLeft;
    tabsBar.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - tabsBar.offsetLeft;
      scrollLeft = tabsBar.scrollLeft;
    });
    tabsBar.addEventListener('mouseleave', () => { isDown = false; });
    tabsBar.addEventListener('mouseup', () => { isDown = false; });
    tabsBar.addEventListener('mousemove', (e) => {
      if(!isDown) return;
      e.preventDefault();
      const x = e.pageX - tabsBar.offsetLeft;
      const walk = (x - startX) * 2;
      tabsBar.scrollLeft = scrollLeft - walk;
    });
  }

  // 1. Total
  document.getElementById("vTotal").textContent = data.total;
  document.getElementById("vDiffVal").textContent = data.diff;
  if (data.hideDiff) {
    document.getElementById("vDiff").style.display = "none";
  } else {
    document.getElementById("vDiff").style.display = "flex";
  }

  // Processing state toggle
  const vTotalNormal = document.getElementById("vTotalNormal");
  const vTotalProcessing = document.getElementById("vTotalProcessing");
  const vTypesNormalTop = document.getElementById("vTypesNormalTop");
  const vTypesProcessingTop = document.getElementById("vTypesProcessingTop");
  const vTypesNormalBtm = document.getElementById("vTypesNormalBtm");
  const vTypesProcessingBtm = document.getElementById("vTypesProcessingBtm");

  if (data.processing) {
    if(vTotalNormal) vTotalNormal.style.display = "none";
    if(vTotalProcessing) vTotalProcessing.style.display = "block";
    if(vTypesNormalTop) vTypesNormalTop.style.display = "none";
    if(vTypesProcessingTop) vTypesProcessingTop.style.display = "block";
    // Non-followers / Followers remains active
  } else {
    if(vTotalNormal) vTotalNormal.style.display = "block";
    if(vTotalProcessing) vTotalProcessing.style.display = "none";
    if(vTypesNormalTop) vTypesNormalTop.style.display = "block";
    if(vTypesProcessingTop) vTypesProcessingTop.style.display = "none";
  }

  // 2. Types
  document.getElementById("vtNewPct").textContent = data.types.newPct + "%";
  document.getElementById("vtRetPct").textContent = data.types.retPct + "%";
  
  const totalTypes = data.types.newPct + data.types.retPct || 1;
  document.getElementById("vtNewBar").style.width = ((data.types.newPct / totalTypes) * 100) + "%";
  document.getElementById("vtRetBar").style.width = ((data.types.retPct / totalTypes) * 100) + "%";
  
  document.getElementById("vtNonPct").textContent = data.types.nonPct + "%";
  document.getElementById("vtFolPct").textContent = data.types.folPct + "%";
  
  const totalFol = data.types.nonPct + data.types.folPct || 1;
  document.getElementById("vtNonBar").style.width = ((data.types.nonPct / totalFol) * 100) + "%";
  document.getElementById("vtFolBar").style.width = ((data.types.folPct / totalFol) * 100) + "%";

  // 3. Gender
  document.getElementById("vGenderMale").innerHTML = data.gender.male + "%";
  document.getElementById("vGenderFemale").innerHTML = data.gender.female + "%";
  document.getElementById("vGenderOther").innerHTML = data.gender.other + '%<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';

  // Update SVG donut stroke-dashoffset
  // Circumference = pi * r = 3.14159 * 80 = 251.3
  // 100% = 0 offset, 0% = 251.3 offset
  const malePct = data.gender.male / 100;
  const donutMale = document.getElementById("donutMale");
  if (donutMale) {
    const offset = 251.3 - (251.3 * malePct);
    donutMale.setAttribute("stroke-dashoffset", offset);
  }
  const donutSplit = document.getElementById("donutSplit");
  if (donutSplit) {
    // If it's exactly 100% or 0%, hide the split line by moving it off path
    if (malePct === 1 || malePct === 0) {
      donutSplit.setAttribute("stroke-dashoffset", "251.3");
    } else {
      donutSplit.setAttribute("stroke-dashoffset", -(251.3 * malePct));
    }
  }

  // 4. Age
  const ageList = document.getElementById("vAgeList");
  ageList.innerHTML = "";
  data.age.forEach(item => {
    ageList.innerHTML += `
      <div class="bi">
        <div class="bi-row"><span class="bi-lbl">${item.label}</span><span class="bi-val">${item.pct}%</span></div>
        <div class="bi-track"><div class="bi-fill" style="width:${item.pct}%"></div></div>
      </div>
    `;
  });

  // 5. Locations
  const locList = document.getElementById("vLocList");
  locList.innerHTML = "";
  const sortedLocs = [...data.locations].filter(item => item.label && item.label.trim() !== "").sort((a,b) => b.pct - a.pct);
  sortedLocs.forEach(item => {
    let rightTxt = item.pct + "%";
    if (item.arrow || item.label === "United States") {
      rightTxt += '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>';
    }
    locList.innerHTML += `
      <div class="bi">
        <div class="bi-row" style="display:flex; align-items:center;"><span class="bi-lbl">${item.label}</span><span class="bi-val" style="display:flex; align-items:center; gap:1px;">${rightTxt}</span></div>
        <div class="bi-track"><div class="bi-fill" style="width:${item.pct}%"></div></div>
      </div>
    `;
  });

});
