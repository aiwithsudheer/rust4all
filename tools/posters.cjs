// Export our typeset charts from the same local fonts, terms and artwork as the site.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      deviceScaleFactor: 2,
      viewport: { width: 1400, height: 1750 },
    });
    await p.goto(pathToFileURL(process.cwd() + "/site/index.html").href + "#cheat-sheet");
    await p.evaluate(() => {
      document.body.innerHTML = `<div class="mast"><div class="brand">${item(19, 70)}Rust4All</div>
 <h1>Rust in<br><em>translation.</em></h1></div>
 <div class="deck">Eight Rust terms and the ideas you may already know</div>
 <div class="rows">${terms
   .map(
     ([word, similar, desc], i) => `<div class="term">${item([12, 0, 7, 9, 1, 13, 14, 8][i], 83)}
 <div><div class="pair"><code>${esc(word)}</code><span>≈</span>${esc(similar)}</div><p>${esc(desc)}</p></div></div>`,
   )
   .join("")}</div>
 <div class="end"><strong>By Sudheer T (AI With Sudheer) <img src="assets/linkedin.svg" style="height:1.2em;vertical-align:-0.2em" alt=""></strong><span>≈ &nbsp; A helpful analogy</span></div>`;
    });
    await p.addStyleTag({
      content: `
 body{background:#fff9ec}
 .mast{height:440px;background:linear-gradient(90deg,#fff9ec 0%,#fff9ec 36%,transparent 55%),url(assets/valley.webp) center center/cover; padding:48px 78px}
 .brand{font-size:44px;gap:16px}h1{font-size:108px;line-height:1.025;margin-top:36px}
 em{font-style:normal;color:#e04b1f}
 .deck{padding:26px 78px;font-weight:750;font-size:37px;letter-spacing:-.025em;background:#1b2836;color:white}
 .rows{margin:0 75px}
 .term{display:flex;align-items:center;gap:44px;height:138px}
 .term+.term{border-top:2px solid #e6dac6}
 .pair{display:flex;gap:24px;align-items:center;font:800 39px var(--title);letter-spacing:-.035em}
 .pair span{color:#83929e}
 .pair code{font-size:40px;color:#c64016}
 .term p{font-size:29px;color:#394858;letter-spacing:-.015em;margin-top:4px}
 .end{display:flex;border-top:2px solid #e6dac6;justify-content:space-between;font-size:27px;margin:0 75px;padding-top:20px}
 `,
    });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
    await p.screenshot({ path: "site/assets/rust-in-translation.png" });
    await p.setViewportSize({ width: 1200, height: 630 });
    await p.evaluate(
      () =>
        (document.body.innerHTML = `<div class="mast"><div class="brand">${item(19, 68)}Rust4All</div><h1>Learn Rust,<br><em>visually.</em></h1><p>20 interactive lessons</p><p style="font-size:24px;margin-top:22px">By Sudheer T (AI With Sudheer) <img src="assets/linkedin.svg" style="height:1.2em;vertical-align:-0.2em" alt=""></p></div>`),
    );
    await p.addStyleTag({
      content:
        ".mast{height:630px;padding:82px 65px;background:linear-gradient(90deg,#fff9ec 0%,#fff9ec 34%,transparent 54%),url(assets/valley.webp) 96% center/cover} h1{font-size:96px;line-height:1.06;margin:60px 0 28px}p{font-size:36px;font-weight:600}",
    });
    await p.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
    await p.screenshot({ path: "site/assets/share.png" });
  } finally {
    await browser.close();
  }
})();
