document.addEventListener("DOMContentLoaded", () => {
  function parseK(str) {
    if (typeof str !== "string") return str;
    let s = str.trim().toUpperCase();
    if (s.endsWith("K")) return parseFloat(s) * 1000;
    if (s.endsWith("M")) return parseFloat(s) * 1000000;
    return parseFloat(s);
  }

  // Track manual input changes
  document.addEventListener("input", (e) => {
    if (e.target && e.target.tagName === "INPUT") {
      e.target.isDirty = true;
    }
  });

  const DEFAULT_DATA = {
    engagement: {
      views: "2,245",
      likes: "59",
      comments: "0",
      shares: "0",
      saves: "4"
    },
    dates: ["Jul 14", "Jul 15", "Jul 16", "Jul 17"],
    metrics: {
      views: { val: "2.2K", chart: [1200, 200, 800, 45] },
      playTime: { val: "1h:25m:56s", chart: [2500, 500, 1500, 656] },
      watchTime: { val: "5.7s", chart: [6.0, 5.0, 6.5, 5.3] },
      fullVideo: { val: "16.8%", chart: [20, 12, 19, 16.2] },
      followers: { val: "1", chart: [1, 0, 0, 0] }
    },
    retention: [100, 85, 75, 65, 55, 45, 38, 30, 25, 20, 18, 16.8],
    trafficSources: {
      forYou: "94.2", profile: "3.1", following: "1.2", search: "1.0", other: "0.5", sound: "0.0"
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
    statusBarIcons: {
      // Left side
      vpn: false, location: false, lock: false, dnd: false,
      cloud: false, message: false, messenger: false, twitter: false,
      // Right side
      alarm: false, bluetooth: false,
      networkType: "wifi", // "wifi", "4g", "5g", "lte", "none"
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

  // Auto-calculation disabled per user request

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

  
  // btnAuto removed per user request
  document.getElementById("btn-reset").addEventListener("click", () => {
    if(confirm("Reset all data to default?")) {
      localStorage.removeItem("tiktokMockupData");
      location.reload();
    }
  });
  
  
  // Removed Auto-distribution as per user request to allow manual input in peace.
});