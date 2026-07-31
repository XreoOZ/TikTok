const puppeteer = require("puppeteer");

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized"],
  });

  const page = await browser.newPage();
  await page.goto("file:///D:/XAMPP/htdocs/Tiktok/input.html");
  await page.waitForSelector("#vl-n1");

  async function fill(selector, value) {
    const el = await page.$(selector);
    if (!el) return;
    await el.click({ clickCount: 3 });
    await el.press("Backspace");
    if (value !== "") await el.type(String(value));
  }

  const locations = [
    ["United Kingdom", "76"],
    ["United States", "10"],
    ["Canada", "5"],
    ["Australia", "5"],
    ["Germany", "4"],
    ["", ""],
  ];

  for (let i = 0; i < locations.length; i++) {
    await fill(`#vl-n${i + 1}`, locations[i][0]);
    await fill(`#vl-p${i + 1}`, locations[i][1]);
  }

  await page.click("#btn-save");
  await page.waitForTimeout?.(800);
  await page.goto("file:///D:/XAMPP/htdocs/Tiktok/index.html");
})();
