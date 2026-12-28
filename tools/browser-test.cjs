const browsers = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const csp = fs.readFileSync("netlify.toml", "utf8").match(/Content-Security-Policy = "(.*)"/)[1];
const server = require("node:http").createServer((req, res) => {
  const file = path.resolve("site", "." + (req.url === "/" ? "/index.html" : req.url));
  if (
    !file.startsWith(path.resolve("site") + path.sep) ||
    !fs.existsSync(file) ||
    !fs.statSync(file).isFile()
  )
    return res.writeHead(404).end();
  const mime = {
    ".js": "text/javascript",
    ".html": "text/html",
    ".css": "text/css",
    ".webp": "image/webp",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
  };
  res.writeHead(200, {
    "Content-Type": mime[path.extname(file)] || "text/plain",
    "Content-Security-Policy": csp,
  });
  fs.createReadStream(file).pipe(res);
});
async function run() {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const root = "http://127.0.0.1:" + server.address().port + "/";
  const engine = process.argv[2] || "chromium";
  const b = await browsers[engine].launch(engine === "chromium" ? { channel: "chrome" } : {}),
    errors = [];
  try {
    const p = await b.newPage({ reducedMotion: "reduce", hasTouch: engine === "webkit" });
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
    await p.goto(root);
    await p.evaluate(() => document.fonts.ready);
    const click = (s) => p.locator(s).first().click();
    const a11y = async () => {
      const violations = await p.evaluate(async () =>
        (await axe.run()).violations.map((v) => v.id + " " + v.nodes[0].target.join(" ")),
      );
      if (violations.length) errors.push(p.url() + " " + violations.join(","));
    };
    assert.match(await p.title(), /Rust4All/);
    assert.equal(
      await p.locator("footer .contribute .secondary").getAttribute("href"),
      "https://github.com/aiwithsudheer/rust4all",
    );
    assert.equal(
      await p.locator("footer .contribute a").last().getAttribute("href"),
      "https://github.com/aiwithsudheer/rust4all/issues/new",
    );
    assert.equal(await p.locator(".authorLink").count(), 2);
    for (const byline of await p.locator(".authorLink").all()) {
      assert.equal(await byline.getAttribute("href"), "https://www.linkedin.com/in/aiwithsudheer/");
      assert.equal((await byline.textContent()).trim(), "Sudheer T (AI With Sudheer)");
      assert(await byline.locator("img").evaluate((img) => img.naturalWidth > 0));
    }
    assert.equal(await p.locator(".card").count(), 20);
    await a11y();
    for (const [slug, count] of [
      ["start", 10],
      ["switch", 10],
      ["memory", 8],
      ["", 20],
    ]) {
      await click(".pathsTitle button");
      await click('dialog [data-act="path:' + slug + '"]');
      assert.equal(await p.locator(".card").count(), count);
    }
    await click('[href="#playground/borrow"]');
    await p.waitForSelector(".conflict");
    await a11y();
    await click(".swap");
    await p.waitForSelector(".passes");
    await click('[data-option="y"]');
    await p.waitForSelector(".conflict");
    await click('[data-option="unique"]');
    await p.waitForSelector(".passes");
    await p.goto(root + "#playground/borrow/0000");
    await p.waitForSelector(".guessBtns");
    await a11y();
    await click('[data-option="no"]');
    assert.match(await p.locator(".verdict").innerText(), /You got it/);
    await click('[data-option="quiz"]');
    await p.waitForSelector(".guessBtns");
    await click("nav a");
    await p.waitForSelector(".hero");
    await click('[data-act="group:Memory"]');
    assert.equal(await p.locator(".card").count(), 4);
    await click(".card .tiny");
    await click(".saved");
    assert.equal(await p.locator(".card").count(), 1);
    await click(".card");
    await p.waitForSelector(".stage");
    await click("#next");
    await click('[data-act="back"]');
    await click("#play");
    await click("#play");
    await a11y();
    await p.keyboard.press("/");
    await p.fill("input", "&mut");
    await p.keyboard.press("Enter");
    await p.waitForSelector(".stage");
    assert.equal(await p.locator("dialog:visible").count(), 0);
    await click('[data-act="theme"]');
    await p.reload();
    assert.equal(await p.locator("html").getAttribute("data-theme"), "dark");
    await a11y();
    await click('[data-act="theme"]');
    const ids = await p.evaluate(() => lessons.map((l) => l.id));
    for (const id of ids) {
      await p.goto(root + "#lesson/" + id);
      await p.waitForFunction((id) => active?.id === id, id);
      await p.evaluate(() => {
        for (let i = 0; i < active.steps.length; i++) {
          $(".dots button:nth-child(" + (i + 1) + ")").click();
          if (
            !$(".graph").innerText ||
            !$(".hot") ||
            !$(".explain").innerText ||
            /undefined|NaN/.test($(".graph").innerText)
          )
            throw Error(active.id);
        }
        $(".answers button:nth-child(" + (((active.answer + 1) % 3) + 1) + ")").click();
        if (!$(".feedback.wrong")) throw Error("wrong answer");
        $(".answers button:nth-child(" + (active.answer + 1) + ")").click();
        if (!$(".feedback.right")) throw Error("completion");
      });
    }
    await p.goto(root);
    await p.reload();
    assert.equal(await p.evaluate(() => completed.length), 20);
    await click(".progress");
    await click('[data-act="reset"]');
    await click('[data-act="confirm"]');
    assert.equal(await p.evaluate(() => completed.length), 0);
    await click('[href="#playground"]');
    await p.waitForSelector(".modes");
    await a11y();
    for (let i = 0; i < 5; i++)
      for (const v of ["x", "y", ""]) {
        await click('[data-mode="' + i + '"]');
        await click('[data-via="' + v + '"]');
        assert.equal(
          (await p.locator(".outcome h2").innerText()).includes("rejects"),
          !!v && (([0, 2, 3].includes(i) && v === "x") || (i === 2 && v === "y")),
        );
      }
    await click('[href="#playground/utf8"]');
    await p.waitForSelector("#begin");
    await a11y();
    assert.match(await p.locator(".outcome").innerText(), /Some\("🚀"\)/);
    await p.locator("#end").press("ArrowLeft");
    assert.match(await p.locator(".outcome").innerText(), /None/);
    await p.fill(".utf input", "🚀中");
    await click('[data-index="1"]');
    assert.match(await p.locator(".outcome").innerText(), /4\.\.7/);
    await click('[href="#playground/vectors"]');
    await click('[data-op="clear"]');
    await click('[data-op="pop"]');
    assert.equal(await p.locator(".outcome h2").innerText(), "None");
    for (let i = 0; i < 8; i++) await click('[data-op="push"]');
    assert(await p.isDisabled('[data-op="push"]'));
    await click('[href="#cheat-sheet"]');
    await p.waitForSelector(".terms");
    await a11y();
    await click('[data-act="preview"]');
    await p.waitForSelector(".poster");
    await p.keyboard.press("Escape");
    await click('[href="#resources"]');
    await p.waitForSelector(".cards");
    await a11y();
    const sizes = [
      [320, 568],
      [360, 740],
      [390, 844],
      [430, 932],
      [568, 320],
      [676, 375],
      [740, 360],
      [768, 1024],
      [820, 1180],
      [921, 540],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
      [2560, 1080],
      [3840, 2160],
    ];
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      const overflow = await p.evaluate((ids) => {
        let failures = [];
        for (const route of [
          "home",
          "resources",
          "cheat-sheet",
          "playground",
          "playground/utf8",
          "playground/borrow",
          "playground/borrow/0101",
          "playground/vectors",
          ...ids.map((id) => "lesson/" + id),
        ]) {
          const [page, id] = route.split("/");
          if (page === "lesson") lessonView(lessons.find((l) => l.id === id));
          else if (page === "playground") labView(page === "playground" ? route.slice(11) : id);
          else if (page === "resources") resources();
          else if (page === "cheat-sheet") sheet();
          else home();
          if (document.documentElement.scrollWidth > innerWidth + 1) failures.push(route);
          for (const node of document.querySelectorAll(
            ".playpen,.stage,.tracer,.card,.hero,.miniGrid,.memoryPicture,.config,.traceRow,.board,.borrowGrid,.intro,.labtools,.actions,.explain,.controls,.answer,.graph,.nodes,.terms a,.switches,.tune",
          )) {
            if (node.scrollWidth > node.clientWidth + 2)
              failures.push(
                route + ": " + node.className + " " + (node.scrollWidth - node.clientWidth),
              );
          }
        }
        return failures;
      }, ids);
      if (overflow.length) errors.push("overflow " + width + " " + overflow);
    }
    await p.setViewportSize({ width: 375, height: 810 });
    await click(".burger");
    await click("nav a");
    await p.waitForSelector(".hero");
    await click(".primary");
    await p.waitForSelector(".stage");
    console.log(
      engine +
        " · 20 lessons, progress, all lab modes, " +
        sizes.length +
        " viewports, navigation, saved items, search, theme and accessibility checked.",
    );
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
run()
  .finally(() => server.close())
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
