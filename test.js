const puppeteer = require('puppeteer');

(async () => {
  console.log("🚀 Memulai Pengujian Otomatis pada Tiktok Mockup...");
  
  const browser = await puppeteer.launch({
    headless: true, // Run headless for testing
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    
    // Test 1: Load Input Page & Seed Data
    console.log("======================================");
    console.log("🧪 TEST 1: Memeriksa Sistem Input Data");
    await page.goto('file:///d:/XAMPP/htdocs/Tiktok/input.html', { waitUntil: 'networkidle2' });
    
    // Simulate user clicking "Save & Apply to Mockup" to ensure local storage is populated
    await page.click('#btn-save');
    await new Promise(r => setTimeout(r, 500)); // wait for save
    console.log("✅ Data berhasil di-seed dan disimpan ke LocalStorage.");
    
    // Test 2: Load Mockup Page
    console.log("======================================");
    console.log("🧪 TEST 2: Memeriksa Render Halaman Utama (index.html)");
    await page.goto('file:///d:/XAMPP/htdocs/Tiktok/index.html', { waitUntil: 'networkidle2' });
    
    // Extract data from the DOM
    const views = await page.$eval('.stats-grid .stat-item:nth-child(1) .stat-val', el => el.innerText);
    const playTime = await page.$eval('.stats-grid .stat-item:nth-child(2) .stat-val', el => el.innerText);
    const watchTime = await page.$eval('.stats-grid .stat-item:nth-child(3) .stat-val', el => el.innerText);
    const fullVideo = await page.$eval('.stats-grid .stat-item:nth-child(4) .stat-val', el => el.innerText);
    
    console.log("📊 Data yang dirender di layar:");
    console.log(`   - Video Views: ${views}`);
    console.log(`   - Total Play Time: ${playTime}`);
    console.log(`   - Average Watch Time: ${watchTime}`);
    console.log(`   - Watched Full Video: ${fullVideo}`);
    
    // Assertions
    let passed = true;
    if (views !== '2.2K') { console.error(`❌ GAGAL: Video views salah. Diharapkan 2.2K, tampil ${views}`); passed = false; }
    if (playTime !== '1h:25m:56s') { console.error(`❌ GAGAL: Play time salah. Diharapkan 1h:25m:56s, tampil ${playTime}`); passed = false; }
    if (fullVideo !== '16.5%') { console.error(`❌ GAGAL: Watched Full Video salah. Diharapkan 16.5%, tampil ${fullVideo}`); passed = false; }
    
    if (passed) {
      console.log("✅ SEMUA TEST PASSED! Aplikasi merender data mockup dengan sempurna.");
    } else {
      console.log("⚠️ ADA TEST YANG GAGAL. Mohon periksa kembali logika rendering data.");
    }

  } catch (error) {
    console.error("❌ Terjadi Error saat menjalankan testing:", error);
  } finally {
    await browser.close();
    console.log("======================================");
    console.log("🛑 Pengujian Selesai.");
  }
})();
