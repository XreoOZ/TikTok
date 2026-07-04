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
      const phRotated = 932 + 22 + 400; // 200px horizontal margin each side
      const pwRotated = 430 + 22 + 100; // 50px vertical margin each side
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
      { label: "Indonesia", pct: 87.3 },
      { label: "Australia", pct: 1.7 },
      { label: "United States", pct: 1.5, arrow: true },
      { label: "Brazil", pct: 0.5 },
      { label: "Japan", pct: 0.3 },
      { label: "South Africa", pct: 0.2 },
      { label: "China", pct: 0.1 },
      { label: "Israel", pct: 0.1 },
      { label: "Singapore", pct: 0.1 },
      { label: "Taiwan", pct: 0.1 },
      { label: "Other", pct: 8.1, arrow: true }
    ]
  };

  const storedData = JSON.parse(localStorage.getItem("tiktokMockupData"));
  const data = (storedData && storedData.viewers) ? storedData.viewers : DEFAULT_VIEWERS;

  // 1. Total
  document.getElementById("vTotal").textContent = data.total;
  document.getElementById("vDiffVal").textContent = data.diff;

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
  const sortedLocs = [...data.locations].sort((a,b) => b.pct - a.pct);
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
