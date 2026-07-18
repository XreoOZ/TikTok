document.addEventListener("DOMContentLoaded", () => {
  const phoneWrap = document.querySelector(".phone-wrap");
  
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
      const scale = Math.min(window.innerWidth / phRotated, window.innerHeight / pwRotated, 2.0);
      phoneWrap.style.transform = `translate(-50%, -50%) rotate(-90deg) scale(${scale})`;
    } else {
      const pwNormal = 430 + 22 + 400; 
      const phNormal = 932 + 22 + 100;
      const scale = Math.min(window.innerWidth / pwNormal, window.innerHeight / phNormal, 0.9);
      phoneWrap.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }
  }
  scalePhone();
  window.addEventListener("resize", scalePhone);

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

  function updateStatusBarTime() {
    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    h = h % 12 || 12;
    m = m < 10 ? '0' + m : m;
    const timeStr = `${h}:${m}`;
    document.querySelectorAll('.sb-time').forEach(el => el.textContent = timeStr);
  }
  updateStatusBarTime();
  setInterval(updateStatusBarTime, 10000);

  const rawData = localStorage.getItem("tiktokMockupData");
  let inputData = null;
  if(rawData) {
    try { inputData = JSON.parse(rawData); } catch(e){}
  }

  function updateAvgWatchText() {
    const retAvgWatch = document.getElementById("retAvgWatch");
    if (!retAvgWatch || !inputData || !inputData.metrics || !inputData.metrics.watchTime) return;
    
    const wtStr = inputData.metrics.watchTime.val;
    const wtNum = parseFloat(wtStr.replace(/[^\d.]/g, ''));
    if (!isNaN(wtNum) && TOTAL_SEC > 0) {
      const pct = (wtNum / TOTAL_SEC) * 100;
      const formattedPct = pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1);
      retAvgWatch.innerHTML = `On average, viewers watched ${formattedPct}% of your<br>video.`;
    }
  }

  function formatYLabel(val) {
    if(val >= 1000) {
      let k = val / 1000;
      return (k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + "K";
    }
    return Math.round(val); 
  }

  let CX = [10, 57, 104, 151, 198, 245, 292];
  const FILL_BOT = 165; 
  
  let datasets = {
    views: { ylabels: ["5.3K", "3.5K", "1.8K"], ys: [165, 180, 172, 163, 165, 165, 15] },
    playtime: { ylabels: ["3.6h", "2.4h", "1.2h"], ys: [92, 115, 140, 108, 68, 128, 42] },
    watchtime: { ylabels: ["4.0s", "2.5s", "1.0s"], ys: [102, 148, 162, 88, 132, 118, 72] },
    fullvideo: { ylabels: ["3.0%", "2.0%", "1.0%"], ys: [175, 160, 168, 145, 122, 140, 88] },
    followers: { ylabels: ["6", "4", "2"], ys: [138, 162, 102, 175, 148, 155, 48] },
  };

  if(inputData && inputData.metrics) {
    const dataLen = inputData.metrics.views ? inputData.metrics.views.chart.length : 7;
    if (dataLen > 0) {
      const span = 282; // 292 - 10
      const stepX = dataLen > 1 ? span / (dataLen - 1) : 0;
      CX = Array.from({ length: dataLen }, (_, i) => 10 + (stepX * i));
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
        return 165 - (pct * 150);
      });

      let dsKey = key.toLowerCase();
      datasets[dsKey] = { ylabels, ys };
      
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
  }

  const svg      = document.getElementById("mainChart");

  const today = new Date();
  const updatedDateEl = document.querySelector(".card-sub");
  if (updatedDateEl) {
    updatedDateEl.textContent = `Updated on ${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}.`;
  }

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
    const pts = CX.map((x, i) => ({ x, y: ys[i] }));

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
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("class", "cg-dot");
        dot.setAttribute("id", `d${i}`);
        dot.setAttribute("cx", p.x);
        dot.setAttribute("cy", p.y);
        dot.setAttribute("r", "1.8");
        dot.setAttribute("fill", "#ffffff");
        dot.setAttribute("stroke", "#0075DC");
        dot.setAttribute("stroke-width", "1.2");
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
        renderChart(cell.dataset.metric);
        // Hide tooltip when switching tabs
        document.getElementById("mc-vline").style.display = "none";
        document.getElementById("mc-tooltip").style.display = "none";
        dots.forEach(dot => {
          if (dot) dot.setAttribute("r", "1.8");
        });
      });
    });

    // Main Chart Interactivity
    const mainChart = document.getElementById("mainChart");
    const mcVline = document.getElementById("mc-vline");
    const mcTooltip = document.getElementById("mc-tooltip");
    const mctDate = document.getElementById("mct-date");
    const mctVal = document.getElementById("mct-val");

    if (mainChart) {
      mainChart.addEventListener("click", (e) => {
        const rect = mainChart.getBoundingClientRect();
        // Calculate X coordinate relative to the viewBox width (320)
        const clickX = ((e.clientX - rect.left) / rect.width) * 320;
        
        // Find nearest CX
        let nearestIdx = 0;
        let minDist = Infinity;
        CX.forEach((cx, i) => {
          const dist = Math.abs(cx - clickX);
          if (dist < minDist) {
            minDist = dist;
            nearestIdx = i;
          }
        });

        // Get the current dataset
        const dsKey = currentMetricKey.toLowerCase();
        const ds = datasets[dsKey] || datasets.views;
        
        // Update SVG line
        const cx = CX[nearestIdx];
        mcVline.setAttribute("x1", cx);
        mcVline.setAttribute("x2", cx);
        mcVline.style.display = "block";

        // Update UI dots
        dots.forEach((dot, i) => {
          if (dot) {
            dot.setAttribute("r", i === nearestIdx ? "3.5" : "1.8");
          }
        });

        // Format raw value
        let rawVal = currentData.metrics[dsKey] && currentData.metrics[dsKey].chart ? currentData.metrics[dsKey].chart[nearestIdx] : 0;
        let formattedVal = "";
        if (dsKey === "fullvideo") {
          formattedVal = rawVal.toFixed(1) + "%";
        } else if (dsKey === "playtime") {
          formattedVal = rawVal.toFixed(1) + "h";
        } else if (dsKey === "watchtime") {
          formattedVal = rawVal.toFixed(1) + "s";
        } else if (dsKey === "followers") {
          formattedVal = rawVal;
        } else {
          formattedVal = formatYLabel(rawVal);
        }

        // Update Tooltip
        mctDate.textContent = currentData.dates ? currentData.dates[nearestIdx] : "Day " + (nearestIdx + 1);
        mctVal.textContent = formattedVal;
        
        // Position tooltip
        // clickX is in SVG coords (320), we need CSS pixels relative to the chart-box
        const tooltipX = (cx / 320) * rect.width;
        mcTooltip.style.left = tooltipX + "px";
        mcTooltip.style.display = "block";
      });
    }

  let RET_DATA = [100, 72, 44, 38, 33, 28, 26, 25, 23, 22, 21, 20];
  if(inputData && inputData.retention) {
    RET_DATA = inputData.retention;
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
      const url = URL.createObjectURL(file);
      retVid.src = url;
      retVid.style.display = 'block';
      retPlaceholder.style.display = 'none';
      retOverlays.style.display = 'flex';
      retPlayer.classList.add('has-image');
      
      retVid.onloadedmetadata = () => {
        TOTAL_SEC = retVid.duration;
        const m = Math.floor(TOTAL_SEC / 60);
        const s = Math.floor(TOTAL_SEC % 60);
        retTimeTotal.textContent = `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
        updateAvgWatchText();
        updateScrubberUI(0, true);
        startPlay(); // Auto-play right after uploading!
      };
    }
  });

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
    const stepX = CURVE_RANGE / (numPoints - 1);
    
    let prevX = CURVE_X0;
    let prevY = 70 - ((RET_DATA[0] / 100) * 55);
    let d = `M ${prevX},${prevY} `;

    for(let i=1; i<numPoints; i++) {
      const x = CURVE_X0 + i * stepX;
      const pct = RET_DATA[i] / 100;
      // 0% axis is at y=70, 100% axis is at y=15. Total range = 55.
      const y = 70 - (pct * 55);
      
      // Control points for "rigid but a little bit smooth" bezier curve
      const cpX1 = prevX + (x - prevX) * 0.10;
      const cpY1 = prevY; 
      const cpX2 = x - (x - prevX) * 0.10;
      const cpY2 = y;
      
      d += `C ${cpX1},${cpY1} ${cpX2},${cpY2} ${x},${y} `;
      
      prevX = x;
      prevY = y;
    }
    
    if(retCurve) {
      retCurve.setAttribute("d", d);
      retCurve.setAttribute("stroke-linejoin", "round");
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
    const pctSec = sec / TOTAL_SEC; 
    const idxExact = pctSec * (RET_DATA.length - 1);
    const i = Math.floor(idxExact);
    if(i >= RET_DATA.length - 1) return RET_DATA[RET_DATA.length - 1];
    
    const remainder = idxExact - i;
    return RET_DATA[i] + remainder * (RET_DATA[i+1] - RET_DATA[i]);
  }

  function updateScrubberUI(pct, skipSync = false) {
    pct = Math.max(0, Math.min(1, pct));
    scrubPct = pct;

    const w = scrubTrack.offsetWidth || 1;
    const px = pct * w;
    scrubFill.style.width = px + "px";
    scrubThumb.style.transform = `translate(${px}px, -50%)`;

    const sec = pct * TOTAL_SEC;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const retPct = retentionAtTime(sec);
    retTimeLabel.textContent = `00:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")} (${Math.round(retPct)}%)`;

    // Sync video frame!
    if (!skipSync && retVid && retVid.readyState >= 1) {
      try {
        retVid.currentTime = sec;
      } catch (err) {
        // Silently ignore seek errors if decoder is busy
      }
    }

    const chartY = 70 - ((retPct / 100) * 55);
    const chartX = CURVE_X0 + (pct * CURVE_RANGE);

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
  const icoPlay   = playBtn.querySelector(".ico-play");
  const icoPause  = playBtn.querySelector(".ico-pause");

  retVid.addEventListener('timeupdate', () => {
    if (!isPlaying) return;
    if (TOTAL_SEC > 0) {
      const flooredSec = Math.floor(retVid.currentTime);
      scrubPct = flooredSec / TOTAL_SEC;
      if (scrubPct >= 1) { scrubPct = 1; stopPlay(); }
      updateScrubberUI(scrubPct, true);
    }
  });

  function startPlay() {
    isPlaying = true;
    retVid.muted = false; retVid.volume = 1; retVid.play().catch(e => { console.error('Play blocked', e); });
    if (scrubPct >= 1) scrubPct = 0;
    icoPlay.style.display  = "none";
    icoPause.style.display = "none";
    playBtn.style.opacity  = "0";
    
    if (retOverlays) retOverlays.style.opacity = "0";
  }

  function stopPlay() {
    isPlaying = false;
    retVid.pause();
    icoPlay.style.display  = "";
    icoPause.style.display = "none";
    playBtn.style.opacity  = "1";
    
    if (retOverlays) retOverlays.style.opacity = "1";
  }

  playBtn.addEventListener("click", e => {
    e.stopPropagation();
    isPlaying ? stopPlay() : startPlay();
  });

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
