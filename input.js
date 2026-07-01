document.addEventListener("DOMContentLoaded", () => {

  // Track manual input changes
  document.addEventListener("input", (e) => {
    if (e.target && e.target.tagName === "INPUT") {
      e.target.isDirty = true;
    }
  });

  const DEFAULT_DATA = {
    engagement: {
      views: "18K",
      likes: "2,204",
      comments: "2",
      shares: "7",
      saves: "67"
    },
    dates: ["Jun 10", "Jun 11", "Jun 12", "Jun 13", "Jun 14", "Jun 15", "Jun 16"],
    metrics: {
      views: { val: "18.3K", chart: [800, 500, 900, 1200, 1100, 1100, 5362] },
      playTime: { val: "12h:29m", chart: [20, 10, 30, 40, 35, 35, 120] },
      watchTime: { val: "2.8s", chart: [1.0, 0.5, 1.5, 2.0, 1.8, 1.8, 2.8] },
      fullVideo: { val: "1.42%", chart: [0.5, 0.2, 0.8, 1.0, 0.9, 0.9, 1.42] },
      followers: { val: "15", chart: [2, 1, 3, 5, 4, 4, 15] }
    },
    retention: [100, 80, 65, 55, 40, 30, 25, 20, 15, 10, 5, 2],
    trafficSources: {
      forYou: "98.4", following: "0.3", sound: "0.0", profile: "0.7", other: "0.6", search: "0.0"
    },
    viewers: {
      total: "18.2K", diff: "+1.6K",
      types: { newPct: 79, retPct: 21, nonPct: 100, folPct: 0 },
      gender: { male: 72, female: 28, other: 0 },
      age: [42, 45, 7, 3, 3],
      locations: [
        { name: "Indonesia", pct: 87.3 },
        { name: "Australia", pct: 1.7 },
        { name: "United States", pct: 1.5 },
        { name: "Brazil", pct: 0.5 },
        { name: "Japan", pct: 0.3 },
        { name: "South Africa", pct: 0.2 }
      ]
    },
    searchQueries: [
      { q: "Die with zero", p: "50.0" },
      { q: "@diewithzero", p: "37.5" },
      { q: "die with zero", p: "12.5" },
      { q: "", p: "" }
    ]
  };

  const inputData = JSON.parse(localStorage.getItem("tiktokMockupData"));
  let currentData = inputData || DEFAULT_DATA;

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

  if (currentData.trafficSources) {
    document.getElementById("ts-foryou").value = currentData.trafficSources.forYou;
    document.getElementById("ts-following").value = currentData.trafficSources.following;
    document.getElementById("ts-sound").value = currentData.trafficSources.sound;
    document.getElementById("ts-profile").value = currentData.trafficSources.profile;
    document.getElementById("ts-other").value = currentData.trafficSources.other;
    document.getElementById("ts-search").value = currentData.trafficSources.search;
  }
  if (currentData.searchQueries) {
    for (let i = 0; i < 4; i++) {
      if (currentData.searchQueries[i]) {
        document.getElementById(`sq-q${i+1}`).value = currentData.searchQueries[i].q;
        document.getElementById(`sq-p${i+1}`).value = currentData.searchQueries[i].p;
      }
    }
  }

  if (currentData.viewers) {
    const v = currentData.viewers;
    if(document.getElementById("v-tot")) document.getElementById("v-tot").value = v.total || "";
    if(document.getElementById("v-diff")) document.getElementById("v-diff").value = v.diff || "";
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
    if(v.locations) {
      for(let i=0; i<6; i++) {
        let n = document.getElementById(`vl-n${i+1}`);
        let p = document.getElementById(`vl-p${i+1}`);
        if(v.locations[i]) {
          if(n) n.value = v.locations[i].label || "";
          if(p) p.value = v.locations[i].pct || 0;
        } else {
          if(n) n.value = "";
          if(p) p.value = "";
        }
      }
    }
  }

  const numDaysInput = document.getElementById("num-days-input");
  
  function renderDynamicGrids(numDays) {
    // Save current values so they don't get wiped out when changing numbers
    const currentDates = Array.from(document.querySelectorAll(".inp-date")).map(el => el.value);
    const datesGrid = document.getElementById("chart-dates-grid");
    datesGrid.innerHTML = "";
    for(let i=0; i<numDays; i++) {
      let val = currentDates[i] !== undefined ? currentDates[i] : (currentData.dates[i] || "");
      datesGrid.innerHTML += `<div class="input-group"><label>Day ${i+1}</label><input type="text" class="inp-date" value="${val}"></div>`;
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
      
      // Re-attach event listeners if this is the views block
      if (key === 'views' && typeof onChartViewsChange === 'function') {
        chartGrid.querySelectorAll('.inp-chart').forEach(input => {
          input.addEventListener('input', onChartViewsChange);
        });
      }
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

  if (numDaysInput) {
    numDaysInput.value = currentData.dates.length;
    numDaysInput.addEventListener("change", (e) => {
      let val = parseInt(e.target.value) || 7;
      if (val < 2) val = 2;
      renderDynamicGrids(val);
    });
    // Initial render
    renderDynamicGrids(currentData.dates.length);
  }

  const retGrid = document.getElementById("retention-grid");
  currentData.retention.forEach((r, i) => {
    retGrid.innerHTML += `<div class="input-group"><label>Pt ${i+1} (%)</label><input type="number" step="any" class="inp-ret" value="${r}"></div>`;
  });

  // --- Bidirectional Auto Calculator ---
  const watchTimeValInput = document.querySelector('#block-watchTime .m-val');
  const fullVideoValInput = document.querySelector('#block-fullVideo .m-val');
  const viewsValInput = document.querySelector('#block-views .m-val');
  const playTimeValInput = document.querySelector('#block-playTime .m-val');
  const retInputs = document.querySelectorAll('.inp-ret');
  const VID_LEN = 22;

  function parseK(str) {
    str = String(str).toUpperCase().replace(/,/g, '');
    if (str.endsWith('K')) return parseFloat(str) * 1000;
    if (str.endsWith('M')) return parseFloat(str) * 1000000;
    return parseFloat(str) || 0;
  }

  function updatePlayTime(awt) {
    const views = parseK(viewsValInput.value);
    const totalSecs = Math.round(awt * views);
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    playTimeValInput.value = `${h}h:${m}m`;
  }

  function onFullVideoChange() {
    const fullStr = fullVideoValInput.value.replace('%', '');
    const E = Math.max(0, Math.min(100, parseFloat(fullStr) || 0));

    let sum = 0;
    // Organic rigid curve: drops fast to P1, slower to P2, flattens to E
    let P1 = E + 0.35 * (100 - E);
    let P2 = E + 0.10 * (100 - E);

    for(let i=0; i<12; i++) {
      let val;
      if (i === 0) val = 100;
      else if (i <= 2) val = 100 - (100 - P1) * (i / 2);
      else if (i <= 5) val = P1 - (P1 - P2) * ((i - 2) / 3);
      else val = P2 - (P2 - E) * ((i - 5) / 6);
      
      sum += val;
      if (retInputs[i]) retInputs[i].value = val.toFixed(1);
    }

    const avgRetPct = sum / 12;
    const awt = (avgRetPct / 100) * VID_LEN;
    watchTimeValInput.value = awt.toFixed(1) + 's';

    updatePlayTime(awt);
  }

  function onWatchTimeChange() {
    const awtStr = watchTimeValInput.value.replace('s', '');
    const awt = parseFloat(awtStr) || 0;
    updatePlayTime(awt);

    const targetAvgPct = Math.min(100, Math.max(0, (awt / VID_LEN) * 100));
    
    let low = 0, high = 10, bestMid = 0;
    let bestCurve = [];
    
    for(let iter=0; iter<40; iter++) {
      let mid = (low + high) / 2;
      let sum = 0;
      
      let P1 = Math.max(0, 100 - (100 * mid * 0.5));
      let P2 = Math.max(0, P1 - (100 * mid * 0.35));
      let E  = Math.max(0, P2 - (100 * mid * 0.15));
      
      let curve = [];
      for(let i=0; i<12; i++) {
        let val;
        if(i === 0) val = 100;
        else if(i <= 2) val = 100 - (100 - P1) * (i / 2);
        else if(i <= 5) val = P1 - (P1 - P2) * ((i - 2) / 3);
        else val = P2 - (P2 - E) * ((i - 5) / 6);
        
        curve.push(val);
        sum += val;
      }
      
      if(sum > targetAvgPct * 12) {
        low = mid;
      } else {
        high = mid;
      }
      bestCurve = curve;
    }

    let endRet = 0;
    for(let i=0; i<12; i++) {
      let val = bestCurve[i];
      if (targetAvgPct >= 99) val = 100;
      if (i === 11) endRet = val;
      if (retInputs[i]) retInputs[i].value = val.toFixed(1);
    }
    
    fullVideoValInput.value = endRet.toFixed(1) + '%';
  }

  function onViewsChange() {
    const awtStr = watchTimeValInput.value.replace('s', '');
    const awt = parseFloat(awtStr) || 0;
    updatePlayTime(awt);
  }

  function formatK(val) {
    if (val >= 1000000) return (val / 1000000).toFixed(1) + 'M';
    if (val >= 1000) return (val / 1000).toFixed(1) + 'K';
    return val.toString();
  }

  function onChartViewsChange() {
    const chartInputs = document.querySelectorAll('#block-views .inp-chart');
    let sum = 0;
    chartInputs.forEach(el => {
      sum += parseK(el.value);
    });
    viewsValInput.value = formatK(sum);
    onViewsChange();
  }

  if(fullVideoValInput && watchTimeValInput && viewsValInput) {
    fullVideoValInput.addEventListener('input', onFullVideoChange);
    watchTimeValInput.addEventListener('input', onWatchTimeChange);
    viewsValInput.addEventListener('input', onViewsChange);
    
    document.querySelectorAll('#block-views .inp-chart').forEach(input => {
      input.addEventListener('input', onChartViewsChange);
    });
  }

  // Save logic
  document.getElementById("btn-save").addEventListener("click", () => {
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
      dates: Array.from(document.querySelectorAll(".inp-date")).map(el => el.value.trim()).filter(v => v !== ""),
      metrics: {},
      retention: Array.from(document.querySelectorAll(".inp-ret")).map(el => parseFloat(el.value) || 0)
    };

    document.querySelectorAll(".metric-block").forEach(block => {
      const key = block.dataset.key;
      newData.metrics[key] = {
        val: block.querySelector(".m-val").value,
        chart: Array.from(block.querySelectorAll(".inp-chart")).map(el => el.value.trim()).filter(v => v !== "").map(v => parseK(v))
      };
    });

    newData.trafficSources = {
      forYou: document.getElementById("ts-foryou").value,
      following: document.getElementById("ts-following").value,
      sound: document.getElementById("ts-sound").value,
      profile: document.getElementById("ts-profile").value,
      other: document.getElementById("ts-other").value,
      search: document.getElementById("ts-search").value
    };

    newData.searchQueries = [
      { q: document.getElementById("sq-q1").value, p: document.getElementById("sq-p1").value },
      { q: document.getElementById("sq-q2").value, p: document.getElementById("sq-p2").value },
      { q: document.getElementById("sq-q3").value, p: document.getElementById("sq-p3").value },
      { q: document.getElementById("sq-q4").value, p: document.getElementById("sq-p4").value }
    ];

      newData.viewers = {
        total: document.getElementById("v-tot").value,
        diff: document.getElementById("v-diff").value,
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
      
      for(let i=1; i<=6; i++) {
      let n = document.getElementById("vl-n"+i).value;
      let p = parseFloat(document.getElementById("vl-p"+i).value);
      if(n) {
        newData.viewers.locations.push({ label: n, pct: p||0 });
      }
    }
    localStorage.setItem("tiktokMockupData", JSON.stringify(newData));
    
    const btn = document.getElementById("btn-save");
    btn.textContent = "Saved!";
    setTimeout(() => { btn.textContent = "Save & Apply"; }, 1500);
  });

  
  const btnAuto = document.getElementById("btn-auto");
  if(btnAuto) {
    btnAuto.addEventListener("click", () => {
      // Parse Views
      let viewsStr = document.getElementById("eng-views").value.toUpperCase();
      let views = parseFloat(viewsStr) || 0;
      if (viewsStr.includes("K")) views *= 1000;
      if (viewsStr.includes("M")) views *= 1000000;

      // Parse Watch Time
      let wtInput = document.querySelector("#block-watchTime .m-val");
      let wtStr = wtInput ? wtInput.value : "0";
      let watchTime = parseFloat(wtStr) || 0;

      if (views > 0 && watchTime > 0) {
        // Total Play Time
        let playTimeSec = Math.floor(views * watchTime);
        let h = Math.floor(playTimeSec / 3600);
        let m = Math.floor((playTimeSec % 3600) / 60);
        let s = playTimeSec % 60;
        let ptStr = "";
        if (h > 0) ptStr += h + "h:";
        if (m > 0 || h > 0) ptStr += m.toString().padStart(h>0?2:1, "0") + "m:";
        ptStr += s.toString().padStart(2, "0") + "s";
        
        let ptInput = document.querySelector("#block-playTime .m-val");
        if(ptInput) ptInput.value = ptStr.replace(/:$/, '');

        // Total Viewers (approx 99.5% of views)
        let viewers = Math.floor(views * 0.995);
        let vwStr = viewers.toString();
        if (viewers >= 1000000) vwStr = (viewers / 1000000).toFixed(1).replace(/\.0$/, '') + "M";
        else if (viewers >= 1000) vwStr = (viewers / 1000).toFixed(1).replace(/\.0$/, '') + "K";
        
        let vTot = document.getElementById("v-tot");
        if(vTot) vTot.value = vwStr;

        // Auto-update the display value of views block just in case
        let vInput = document.querySelector("#block-views .m-val");
        if(vInput && vInput.value === "") vInput.value = viewsStr;

        
        alert("Auto-calculated Play Time (" + ptStr + ") and Total Viewers (" + vwStr + ") based on " + viewsStr + " views and " + watchTime + "s watch time!");
      } else {
        alert("Please enter valid numbers for Video Views (e.g. 18.3K) and Average Watch Time (e.g. 2.8s) first!");
      }
    });
  }

  document.getElementById("btn-reset").addEventListener("click", () => {
    if(confirm("Reset all data to default?")) {
      localStorage.removeItem("tiktokMockupData");
      location.reload();
    }
  });
  
  
  // Unified Live Auto-Distribution Logic
  document.addEventListener("input", (e) => {
    if (e.target && e.target.tagName === "INPUT") {
      e.target.isDirty = true;
    }
  });

  
  function distributeRandomly(inputs, totalNeeded, isWholeNumber = false) {
    if (inputs.length === 0) return;
    if (totalNeeded <= 0) {
      inputs.forEach(inp => inp.value = 0);
      return;
    }
    let rands = inputs.map(() => Math.random());
    let randSum = rands.reduce((a,b) => a+b, 0);
    let vals = rands.map(r => (r / randSum) * totalNeeded);
    
    vals.sort((a,b) => b - a);

    let rounded;
    if (isWholeNumber) {
      rounded = vals.map(v => Math.round(v));
      let roundSum = rounded.reduce((a,b) => a+b, 0);
      let diff = totalNeeded - roundSum;
      if(inputs.length > 0) {
        rounded[inputs.length - 1] += diff;
        if(rounded[inputs.length-1] < 0) {
            rounded[0] += rounded[inputs.length-1];
            rounded[inputs.length-1] = 0;
        }
      }
    } else {
      rounded = vals.map(v => parseFloat(v.toFixed(1)));
      let roundSum = rounded.reduce((a,b) => a+b, 0);
      let diff = parseFloat((totalNeeded - roundSum).toFixed(1));
      if(inputs.length > 0) {
        rounded[inputs.length - 1] = parseFloat((rounded[inputs.length - 1] + diff).toFixed(1));
        if(rounded[inputs.length-1] < 0) {
            rounded[0] += rounded[inputs.length-1];
            rounded[inputs.length-1] = 0;
        }
      }
    }

    inputs.forEach((inp, idx) => {
      inp.value = rounded[idx];
      inp.isDirty = false; // Auto-generated, so it can be overwritten again
    });
  }

  function smartCalc(groupIds, isWholeNumber = false) {
    let inputs = groupIds.map(id => document.getElementById(id)).filter(el => el);
    let dirtySum = 0;
    let emptyInputs = [];
    inputs.forEach(inp => {
      let val = parseFloat(inp.value.replace(',', '.')) || 0;
      if (inp.isDirty && inp.value.trim() !== "") {
        dirtySum += val;
      } else {
        emptyInputs.push(inp);
      }
    });
    if (dirtySum <= 100 && emptyInputs.length > 0) {
      distributeRandomly(emptyInputs, 100 - dirtySum);
    }
  }

  function autoCalcTraffic() { smartCalc(["ts-foryou", "ts-following", "ts-sound", "ts-profile", "ts-other", "ts-search"], false); }
  function autoCalcAge() { smartCalc(["v-a1", "v-a2", "v-a3", "v-a4", "v-a5"], true); }
  function autoCalcGender() { smartCalc(["v-gm", "v-gf", "v-go"], true); }
  
  function autoCalcLoc() {
    let inputs = [];
    for(let i=1; i<=6; i++) {
      let p = document.getElementById("vl-p"+i);
      let n = document.getElementById("vl-n"+i);
      if(!p || !n) continue;
      if(n.value.trim() !== "") inputs.push(p);
      else p.value = "";
    }
    
    let dirtySum = 0;
    let emptyInputs = [];
    inputs.forEach(inp => {
      let val = parseFloat(inp.value.replace(',', '.')) || 0;
      if (inp.isDirty && inp.value.trim() !== "") {
        dirtySum += val;
      } else {
        emptyInputs.push(inp);
      }
    });
    if (dirtySum <= 100 && emptyInputs.length > 0) {
      distributeRandomly(emptyInputs, 100 - dirtySum);
    }
  }

  // Removed Auto-distribution as per user request to allow manual input in peace.
});