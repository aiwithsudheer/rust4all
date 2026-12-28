"use strict";
const $ = (sel, scope = document) => scope.querySelector(sel);
const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
function icon(name, size = 19) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}
function item(i, size = 54) {
  return `<img alt="" class="item" src="assets/${i}.webp" width="${size}" height="${size}">`;
}
function btn(name, label, action, attr = "") {
  return `<button class="tiny" title="${label}" aria-label="${label}" data-act="${action}" ${attr}>${icon(name)}</button>`;
}
const link = (l) => "#lesson/" + l.id;
const main = $("main"),
  modal = $("dialog"),
  head = $("header");
const nav = [
  ["home", "Learn", "BookOpen"],
  ["playground", "Playground", "SquareTerminal"],
  ["cheat-sheet", "Cheat sheet", "ScrollText"],
  ["resources", "Resources", "LibraryBig"],
];
const groups = ["All concepts", "Basics", "Memory", "Types & traits", "Collections", "Advanced"];
let pathway = "",
  positions = {},
  saved = [],
  completed = [],
  theme = "light",
  resume = "",
  localOK = true;
try {
  const state = JSON.parse(localStorage.getItem("atlas-v1") || "{}");
  pathway = state.pathway || "";
  const valid = (id) => lessons.some((l) => l.id === id);
  saved = (state.saved || []).filter(valid);
  completed = (state.completed || []).filter(valid);
  resume = valid(state.resume) ? state.resume : "";
  if (state.positions && typeof state.positions === "object") positions = state.positions;
  if (state.theme === "dark") theme = "dark";
} catch {
  localOK = false;
}
function save() {
  try {
    localStorage.setItem(
      "atlas-v1",
      JSON.stringify({ pathway, saved, completed, resume, theme, positions }),
    );
  } catch {
    localOK = false;
  }
}
document.documentElement.dataset.theme = theme;
let group = groups[0],
  active,
  step = 0,
  timer,
  toastTimer,
  scrollYHome = 0,
  route = "",
  lastRoute = "";
function notify(s) {
  clearTimeout(toastTimer);
  $("#toast").textContent = s;
  $("#toast").classList.add("show");
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2600);
}
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notify("Copied to clipboard");
  } catch {
    openModal("Copy this text", `<textarea readonly rows="8">${esc(s)}</textarea>`);
    $("textarea", modal).select();
  }
}
function openModal(title, body) {
  if (timer) stop();
  modal.innerHTML = `<div class="row apart"><h2 id="modalHeading">${title}</h2>${btn("X", "Close", "close")}</div>${body}`;
  modal.setAttribute("aria-labelledby", "modalHeading");
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close();
  }
};
function header() {
  const current = route === "lesson" ? "home" : route;
  head.innerHTML = `<div class="wrap row">
 <a class="brand" href="#home">${item(19, 43)}Rust4All</a>
 <nav id="nav" aria-label="Main">${nav.map(([url, title, sym]) => `<a href="#${url}" ${url === current ? 'aria-current="page"' : ""}>${icon(sym, 18)}${title}</a>`).join("")}</nav>
 <div class="tools row"><button class="search" aria-label="Search lessons" data-act="search">${icon("Search", 18)}<span>Search</span><kbd>/</kbd></button>
 ${btn(theme === "dark" ? "Sun" : "Moon", "Switch to " + (theme === "light" ? "dark" : "light") + " mode", "theme")}
 <button class="tiny burger" aria-label="Menu" aria-expanded="false" aria-controls="nav" data-act="menu">${icon("Menu", 24)}</button></div></div>`;
}
function progress() {
  return `<button class="progress" data-act="progress" title="View local progress"><span class="progressbar"><i style="width:${(completed.length / lessons.length) * 100}%"></i></span><strong>${completed.length} / ${lessons.length}</strong> completed</button>`;
}
function bookmark(l) {
  const on = saved.includes(l.id);
  return btn(
    "Bookmark",
    (on ? "Unsave " : "Save ") + l.title,
    "bookmark:" + l.id,
    `aria-pressed="${on}"`,
  );
}
function home() {
  const order = pathLessons();
  const next =
    order.find((l) => l.id === resume && !completed.includes(l.id)) ||
    order.find((l) => !completed.includes(l.id)) ||
    order[0];
  main.innerHTML = `<section class="hero"><div class="wrap">
 <div class="pitch"><h1>Learn Rust,<br><em>visually.</em></h1>
 <p>Step through code, watch memory change, and test your Rust skills with quick challenges.</p>
 <div class="row actions"><a class="primary" href="${link(next)}">${order.every((l) => completed.includes(l.id)) ? "Review lessons" : resume || pathway ? "Continue learning" : "Start learning"} ${icon("ArrowRight", 21)}</a>
 <a class="secondary" href="#playground/borrow">${icon("Play", 17)} Try live demo</a></div>
 <div class="byline">By <a class="authorLink" href="https://www.linkedin.com/in/aiwithsudheer/" target="_blank" rel="noopener noreferrer" aria-label="Sudheer T (AI With Sudheer) on LinkedIn"><b>Sudheer T</b> (AI With Sudheer) <img src="assets/linkedin.svg" width="17" height="17" alt="" /></a></div></div>
 </div></section>
 <section class="wrap library" aria-label="Concept library">
 <div class="row apart"><div class="row pathsTitle"><h2>Explore concepts</h2><button data-act="paths">${icon("Route", 17)} Learning paths ${icon("ChevronDown", 15)}</button></div>${progress()}</div>
 <div id="trip"></div><div class="row filterbar"><div class="filters row">${groups
   .filter((g, i) => i === 0 || order.some((l) => l.group === g))
   .map(
     (g) =>
       `<button class="pill" aria-pressed="${group === g}" data-act="group:${g}">${g}</button>`,
   )
   .join("")}</div>
 <button class="saved pill" aria-pressed="${group === "Saved"}" data-act="group:Saved">${icon("Bookmark", 16)} Saved${saved.length ? " (" + saved.length + ")" : ""}</button></div>
 <div class="cards" id="cards"></div>
 </section>
 <section class="wrap"><div class="callout row">${item(16, 70)}<div><h3>Ready to experiment?</h3><p>Try a move, borrow a value or split a string in the visual playground.</p></div><a class="secondary" href="#playground">Open playground ${icon("ArrowRight")}</a></div></section>`;
  drawGrid();
}
function drawGrid() {
  renderPath();
  const list = (group === "Saved" ? lessons : pathLessons()).filter(
    (l) =>
      group === "All concepts" || l.group === group || (group === "Saved" && saved.includes(l.id)),
  );
  $("#cards").innerHTML =
    list
      .map((l) => {
        const done = completed.includes(l.id);
        return `<article class="card${done ? " done" : ""}"><div class="row apart">${item(lessons.indexOf(l), 59)}${bookmark(l)}</div>
 <h3><a href="${link(l)}">${l.title}</a></h3><p>${l.intro}</p>
 <div class="row cardfoot">${done ? `<span class="completed">${icon("CircleCheck", 16)} Completed</span>` : `<span class="tag group${groups.indexOf(l.group)}">${l.group}</span>`}<span>${icon("Clock", 15)} ${l.minutes} min</span>${icon("ArrowRight", 18)}</div></article>`;
      })
      .join("") ||
    `<div class="empty">${item(14, 64)}<h3>No saved lessons yet</h3><p>Use the bookmark on a concept to keep it here.</p><button class="secondary" data-act="group:All concepts">All concepts</button></div>`;
}
function entries(list) {
  return list
    .map(
      (l) =>
        `<a class="entry row" href="${link(l)}">${item(lessons.indexOf(l), 32)}<span>${l.title}<small>${l.group} · ${l.minutes} min</small></span>${icon(completed.includes(l.id) ? "CircleCheck" : "ChevronRight")}</a>`,
    )
    .join("");
}
function search() {
  openModal(
    "Find a concept",
    `<label class="field row">${icon("Search")}<input autocomplete="off" type="search" aria-label="Search by topic or Rust syntax" placeholder="Search topics or syntax, e.g. &mut"></label><div class="entries"></div>`,
  );
  const input = $("input", modal);
  input.focus();
  const update = () => {
    const q = input.value.toLowerCase().trim(),
      terms = q.split(/\s+/);
    const list = lessons
      .filter((l) =>
        terms.every((t) =>
          [l.title, l.group, l.intro, l.analogy, l.code, ...l.steps.map((s) => s.text)]
            .join(" ")
            .toLowerCase()
            .includes(t),
        ),
      )
      .sort(
        (a, b) =>
          Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q)),
      );
    $(".entries", modal).innerHTML =
      entries(list) || "<p>No matches. Try “move”, “enum” or “Vec”.</p>";
  };
  input.oninput = update;
  update();
  input.onkeydown = (e) => {
    if (e.key === "Enter") $(".entry", modal)?.click();
  };
}
function showProgress() {
  const pending = lessons.filter((l) => !completed.includes(l.id));
  openModal(
    "Your progress",
    `<div class="row progressInfo">${item(1)}<div><b>${completed.length} of ${lessons.length} concepts complete</b><p>${localOK ? "Saved in this browser on this device." : "Storage unavailable. Progress lasts for this tab."}</p></div></div>
 <p>${pending.length ? "Answer a lesson’s challenge correctly to complete it." : "You finished every challenge! Revisit any concept below to practice."}</p><div class="entries">${entries([...pending, ...lessons.filter((l) => completed.includes(l.id))])}</div><button class="subtle" data-act="reset">Reset lesson progress</button>`,
  );
}
function codeHTML(code) {
  const token =
    /(\/\/.*|"(?:\\.|[^"\\])*"|\b(?:let|use|const|fn|impl|struct|enum|match|for|move|in|if|else|return|break|loop|mut|trait|dyn|pub|as|self|where|type)\b|\b(?:[A-Z]\w*|[uif]\d+|usize|str)\b|\b\w+!|\b\d[\w]*|\b\w+(?=\())/g;
  return code
    .split(token)
    .map((s, i) => {
      if (i % 2 === 0) return esc(s);
      let kind = s.startsWith("//")
        ? "comment"
        : s.startsWith('"')
          ? "string"
          : /^\d/.test(s)
            ? "num"
            : /^([A-Z]|[uif]\d|usize|str)/.test(s)
              ? "type"
              : s.endsWith("!") || code.includes(s + "(")
                ? "call"
                : "keyword";
      return `<span class="${kind}">${esc(s)}</span>`;
    })
    .join("");
}
function playgroundUrl(code) {
  return (
    "https://play.rust-lang.org/?version=stable&mode=debug&edition=2024&code=" +
    encodeURIComponent(code)
  );
}
function lessonView(l) {
  active = l;
  step = l.steps[positions[l.id]] && !completed.includes(l.id) ? positions[l.id] : 0;
  resume = l.id;
  save();
  const idx = lessons.indexOf(l),
    order = pathLessons().includes(l) ? pathLessons() : lessons,
    following = order[order.indexOf(l) + 1];
  main.innerHTML = `<div class="wrap inner lesson">
 <div class="row apart crumbs"><a href="#home">${icon("ArrowLeft", 17)} All concepts</a><div class="row">${bookmark(l)}${btn("Share2", "Share lesson", "share")}</div></div>
 <div class="row intro">${item(idx, 78)}<div><div class="row meta">${l.group} <span>·</span> ${l.minutes} min ${completed.includes(l.id) ? "· Completed" : ""}</div><h1>${l.title}</h1></div></div>
 <div class="lessonDesc"><p class="summary">${l.intro}</p><button class="guideLink" data-act="guide">${icon("BookOpen", 15)} Read the syntax</button></div>
 <div class="stage">
 <div class="editor">
 <div class="editorbar row"><span class="row">${icon("FileCode2", 17)} main.rs</span>${btn("Copy", "Copy Rust code", "copy")}<a title="Run in the Rust Playground (opens a new tab)" target="_blank" rel="noopener noreferrer" href="${playgroundUrl(l.code)}">${icon("Play", 14)} Run ${icon("ArrowUpRight", 14)}</a></div>
 <div class="codebox" tabindex="0" aria-label="Rust example, select highlighted lines to jump to a step">${l.code
   .split("\n")
   .map((line, i) => {
     const s = l.steps.findIndex((s) => s.line === i),
       tag = s === -1 ? "div" : "button";
     return `<${tag} class="line" ${s === -1 ? "" : `data-act="step:${s}" title="Jump to step ${s + 1}"`}><span class="gutter">${i + 1}</span><code>${codeHTML(line)}</code></${tag}>`;
   })
   .join("")}</div><div class="terminal"></div>
 </div>
 <div class="tracer"><div class="row apart tracebar"><span class="row">${icon("Layers", 17)} Visual trace</span><div class="row">${btn("RotateCcw", "Restart trace", "replay")}<button id="play" class="mini" data-act="play"></button></div></div>
 <code class="mobile-line"></code><div class="graph"></div><div class="explain" aria-live="polite"></div>
 <div class="controls row">${btn("ChevronLeft", "Previous step", "back")}<div class="row dots">${l.steps.map((s, i) => `<button aria-label="Step ${i + 1}" data-act="step:${i}"></button>`).join("")}</div>
 <button class="primary" id="next" data-act="next"></button></div></div></div>
 <div id="handsOn"></div><div class="row compare">${icon("Lightbulb", 23)}<p>${esc(l.analogy)}</p></div>
 <section class="challenge" tabindex="-1"><div class="meta">Quick challenge</div><h2>What happens if you change this?</h2>
 <div class="diff"><code>− ${esc(l.change[0])}</code><code>+ ${esc(l.change[1])}</code></div>
 <div class="answers">${l.choices.map((c, i) => `<button class="secondary" data-act="answer:${i}"><span>${"ABC"[i]}</span>${esc(c)}</button>`).join("")}</div>
 <div id="result" role="status"></div></section>
 <div class="row apart tail"><a href="${l.url}" target="_blank" rel="noopener">Read in The Rust Book ${icon("ArrowUpRight", 17)}</a>
 <a class="secondary" href="${following ? link(following) : "#home"}">${following ? "Next · " + following.title : "Explore concepts"} ${icon("ArrowRight", 17)}</a></div>
 </div>`;
  renderStep();
  mountExperiment(l.id);
}
function graph(data) {
  return data
    .split(" / ")
    .map(
      (row) =>
        `<div class="nodes">${row
          .split(/( > | \| )/)
          .map((node) => {
            if (node === " > ") return icon("ArrowRight", 19);
            if (node === " | ") return "";
            const tone = { "+": "good", "~": "fade", "!": "bad" }[node[0]] || "";
            const value = node.slice(tone ? 1 : 0),
              colon = value.indexOf(":");
            return `<div class="node ${tone}"><small>${esc(value.slice(0, colon))}</small><b>${esc(value.slice(colon + 1))}</b></div>`;
          })
          .join("")}</div>`,
    )
    .join("");
}
function stop() {
  clearInterval(timer);
  timer = null;
  if ($("#play")) $("#play").innerHTML = icon("Play", 14) + " Play";
}
function renderStep() {
  positions[active.id] = step;
  save();
  const { line, title, text } = active.steps[step],
    last = step === active.steps.length - 1;
  if (last) stop();
  $$(".line").forEach((l, i) => l.classList.toggle("hot", i === line));
  const box = $(".codebox"),
    row = $(".hot");
  if (
    row.offsetTop < box.scrollTop ||
    row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight
  )
    box.scrollTop = row.offsetTop - box.clientHeight / 2;
  paintTrace(active, step);
  $(".mobile-line").innerHTML = codeHTML(active.code.split("\n")[line].trim());
  $(".explain").innerHTML =
    `<div class="meta">Step ${step + 1} of ${active.steps.length}</div><h2>${title}</h2><p>${esc(text)}</p>`;
  $$(".dots button").forEach((b, i) => {
    b.setAttribute("aria-current", i === step ? "step" : "false");
    b.classList.toggle("passed", i <= step);
  });
  $('[data-act="back"]').disabled = step === 0;
  $("#play").innerHTML = timer ? icon("Pause", 14) + " Pause" : icon("Play", 14) + " Play";
  $("#next").innerHTML = (last ? "Try it" : "Next step") + icon("ArrowRight", 17);
}
const hints = {
  variables:
    "Look for the first line that writes to an existing variable. Is that binding still mutable?",
  ownership: "Which name owns the text after let y = x? Think about a move versus a clone.",
  borrowing: "Find the last use of y in the changed program. Does it overlap the &mut x line?",
  types: "Look at the two integer suffixes. Are both inputs to + the same type?",
  functions: "Check the final semicolon. What type does the function promise to return?",
  control: "Track n from zero. What is its value on the pass that takes the break branch?",
  copy: "Is a second buffer allocated anywhere in the changed code? The final print still needs x.",
  lifetimes: "The returned borrow follows the first argument. Which scope contains its owner now?",
  strings: "The rocket spans bytes 1 through 4. Is index 2 a boundary between Unicode scalars?",
  enums: "Only one match arm changed. Which ticket goes through that arm?",
  structs: "With self by value, who owns the cabin when the first beds call ends?",
  generics: "rows and span share a single T. Can it be both u8 and u16 in the same call?",
  traits: "The for loop follows array order. Which implementation supplies the first voice now?",
  errors: "The second input is still present. What is the largest number that fits in a u8?",
  vectors: "Compare reading through get with removing through pop. Which operation changes length?",
  maps: "Does get insert a default, or do you need the entry API for that?",
  closures: "Add one to each input before filtering. The condition uses > rather than >=.",
  pointers: "List the names that still hold a strong reference after the temporary is dropped.",
  threads: "The send call takes its argument by value. Which thread owns the text afterward?",
  debug: "dbg! returns what it takes. Did the caller keep the returned Ration?",
};
const errorCodes = {
  variables: "E0384",
  ownership: "E0382",
  borrowing: "E0502",
  types: "E0308",
  functions: "E0308",
  copy: "E0382",
  lifetimes: "E0597",
  structs: "E0382",
  generics: "E0308",
  threads: "E0382",
  debug: "E0382",
};
const experiments = {
  variables: "memory",
  ownership: "memory",
  borrowing: "borrow",
  copy: "memory",
  strings: "utf8",
  vectors: "vectors",
};
function challengeLinks(l) {
  const code = errorCodes[l.id];
  const sandbox = experiments[l.id];
  return `<div class="row tested">
 <a href="${playgroundUrl(l.code.replace(...l.change))}" target="_blank" rel="noopener">Run changed code ${icon("ArrowUpRight", 16)}</a>
 ${code ? `<a href="https://doc.rust-lang.org/error_codes/${code}.html" target="_blank" rel="noopener">Compiler error ${code} ${icon("ArrowUpRight", 16)}</a>` : ""}
 ${sandbox ? `<a href="#playground/${sandbox}">Try the visual playground ${icon("ArrowRight", 16)}</a>` : ""}</div>`;
}
function answer(n) {
  const ok = n === active.answer;
  $$(".answers button").forEach((b, i) => {
    b.classList.toggle("right", ok && i === n);
    b.classList.toggle("wrong", !ok && i === n);
  });
  if (ok && !completed.includes(active.id)) {
    completed.push(active.id);
    save();
    $(".intro .meta").append(" · Completed");
  }
  $("#result").innerHTML =
    `<div class="feedback ${ok ? "right" : "wrong"}">${icon(ok ? "CircleCheck" : "Lightbulb", 22)}<span><strong>${ok ? "Correct!" : "Try again."}</strong> ${ok ? esc(active.why) : esc(hints[active.id])}</span></div>${ok ? challengeLinks(active) : ""}`;
}

const books = [
  [
    "The Rust Programming Language",
    "https://doc.rust-lang.org/book/",
    "Read the official book from setup to a multithreaded server.",
    8,
  ],
  [
    "Rust By Practice",
    "https://practice-rust.beatai.org/",
    "Fill in missing code and fix compiler errors in your browser.",
    16,
  ],
  [
    "Rustlings",
    "https://rustlings.rust-lang.org/",
    "Solve small exercises locally alongside chapters from the book.",
    5,
  ],
  [
    "Rust By Example",
    "https://doc.rust-lang.org/rust-by-example/",
    "Read annotated programs and run them in the browser.",
    4,
  ],
  [
    "W3Schools Rust Tutorial",
    "https://www.w3schools.com/rust/index.php",
    "Review basic syntax with short examples and quizzes.",
    0,
  ],
  [
    "Standard library",
    "https://doc.rust-lang.org/std/",
    "Look up exact signatures, types and working API examples.",
    15,
  ],
  [
    "Rust Playground",
    "https://play.rust-lang.org/",
    "Edit and run complete Rust programs without installing tools.",
    3,
  ],
  [
    "Rust error codes",
    "https://doc.rust-lang.org/error_codes/error-index.html",
    "Search the compiler’s error codes for worked examples.",
    13,
  ],
  [
    "Comprehensive Rust",
    "https://google.github.io/comprehensive-rust/",
    "Go deeper with Google’s course for experienced programmers.",
    10,
  ],
];
function resources() {
  main.innerHTML = `<div class="wrap inner"><div class="intro row">${item(8, 78)}<div><div class="meta">Further reading</div><h1>Resources</h1></div></div><p class="summary">Sources for this guide and places to practice what you’ve learned.</p>
 <div class="cards">${books.map(([title, url, desc, i]) => `<article class="card"><div class="row apart">${item(i, 46)}${icon("ArrowUpRight")}</div><h2><a href="${url}" rel="noopener" target="_blank">${title}</a></h2><p>${desc}</p></article>`).join("")}</div>
 <section class="callout row">${item(19)}<div><h2>Working locally?</h2><p>Install Rust with rustup. Run <code>cargo new hello</code>, enter the folder with <code>cd hello</code>, then run <code>cargo run</code>.</p></div><a class="secondary" href="https://rustup.rs/" target="_blank" rel="noopener">Get Rust ${icon("ArrowUpRight")}</a></section></div>`;
}
const terms = [
  [
    "trait",
    "Java interface",
    "Defines shared behavior. Methods can be required or have defaults.",
    "traits",
  ],
  ["struct", "Class fields", "Groups data. Methods live in separate impl blocks.", "structs"],
  ["impl", "Method definitions", "Adds methods to a type or implements a trait for it.", "structs"],
  ["enum", "Tagged union", "One variant at a time. Each variant can carry its own data.", "enums"],
  ["Option<T>", "Java Optional<T>", "Some holds a value. None represents absence.", "errors"],
  [
    "Result<T, E>",
    "Success or error",
    "Ok and Err put both outcomes in the return type.",
    "errors",
  ],
  ["Vec<T>", "C++ vector<T>", "A growable sequence of elements of one type.", "vectors"],
  [
    "&str",
    "C++ string_view",
    "Borrows valid UTF-8. Rust checks how long the view can live.",
    "strings",
  ],
];
const more = [
  [
    "&mut T",
    "Exclusive reference",
    "Allows mutation through the reference while excluding conflicting access.",
    "borrowing",
  ],
  [
    "Box<T>",
    "C++ unique_ptr<T>",
    "One owning handle. A nonzero-sized value lives on the heap.",
    "pointers",
  ],
  [
    "match",
    "Pattern switch",
    "Branches can extract values. Every possible case must be covered.",
    "enums",
  ],
  [
    "T: Trait",
    "Generic constraint",
    "Requires a capability that the generic body can rely on.",
    "generics",
  ],
  ["|x| x + 1", "Lambda", "A callable expression that can capture its surroundings.", "closures"],
  [
    "let mut",
    "Reassignable binding",
    "Mutability is opt-in. A second let can shadow a name.",
    "variables",
  ],
  [
    "::new()",
    "Factory method",
    "A common naming convention for construction. No special syntax is required.",
    "structs",
  ],
  [
    "#[derive(Debug)]",
    "Generated debug formatting",
    "Asks the compiler for a Debug implementation to support {:?}.",
    "debug",
  ],
];
function sheet() {
  main.innerHTML = `<div class="wrap inner"><div class="intro row">${item(4, 78)}<div><div class="meta">Cheat sheet</div><h1>Rust in translation</h1></div></div>
 <p class="summary">Familiar ideas from other languages, with the Rust differences that matter.</p>
 <div class="row sheettools"><a download href="assets/rust-in-translation.png" class="primary">${icon("Download")} Download chart</a><button class="secondary" data-act="preview">${icon("Eye")} Preview PNG</button></div>
 <div class="terms">${[...terms, ...more].map(([word, compare, note, id]) => `<a href="#lesson/${id}"><code>${esc(word)}</code><b>≈ &nbsp;${esc(compare)}</b><span>${esc(note)}</span>${icon("ArrowUpRight", 18)}</a>`).join("")}</div></div>`;
}
function navigate() {
  const hadFocus = document.activeElement !== document.body;
  stop();
  modal.close();
  if (route === "home") scrollYHome = window.scrollY;
  lastRoute = route;
  const [, page, id] = location.hash.match(/^#([^/]+)\/?(.*)$/) || [];
  active = null;
  route = page || "home";
  let lesson = lessons.find((l) => l.id === id);
  if (route === "lesson" && lesson) lessonView(lesson);
  else if (route === "resources") resources();
  else if (route === "cheat-sheet") sheet();
  else if (route === "playground") labView(id);
  else {
    route = "home";
    home();
  }
  document.title =
    (active?.title ||
      nav.find((n) => n[0] === route && route !== "home")?.[1] ||
      "Learn Rust visually") + " · Rust4All";
  header();
  if (hadFocus) main.focus({ preventScroll: true });
  window.scrollTo(0, route === "home" && lastRoute === "lesson" ? scrollYHome : 0);
}
function act(raw, el) {
  const [key, arg] = raw.split(":");
  const handle = {
    theme: () => {
      theme = theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      save();
      header();
      $('[data-act="theme"]').focus({ preventScroll: true });
    },
    menu: () => el.setAttribute("aria-expanded", head.classList.toggle("expanded")),
    search,
    close: () => modal.close(),
    paths: choosePath,
    guide: syntaxGuide,
    path: () => setPath(arg),
    progress: showProgress,
    reset: () =>
      openModal(
        "Reset progress?",
        `<p>This clears completed lessons and the resume point on this device. Your saved lessons stay bookmarked.</p><div class="row"><button class="secondary" data-act="close">Cancel</button><button class="primary" data-act="confirm">Reset progress</button></div>`,
      ),
    confirm: () => {
      positions = {};
      completed = [];
      resume = "";
      save();
      const y = window.scrollY;
      navigate();
      window.scrollTo(0, y);
      notify("Lesson progress cleared");
    },
    group: () => {
      group = arg;
      $$(".pill").forEach((b) => b.setAttribute("aria-pressed", b.dataset.act === "group:" + arg));
      drawGrid();
      if (el.closest(".empty")) $(".library").scrollIntoView();
    },
    surprise: () => {
      modal.close();
      let list = pathLessons().filter((l) => !completed.includes(l.id));
      if (!list.length) list = pathLessons();
      location.hash = link(list[Math.floor(Math.random() * list.length)]);
    },
    bookmark: () => {
      const clear = saved.includes(arg);
      saved = clear ? saved.filter((id) => id !== arg) : [...saved, arg];
      save();
      const label = (clear ? "Save " : "Unsave ") + lessons.find((l) => l.id === arg).title;
      el.setAttribute("aria-pressed", !clear);
      el.title = label;
      el.setAttribute("aria-label", label);
      if (route === "home") {
        $(".saved").innerHTML =
          icon("Bookmark", 16) + " Saved" + (saved.length ? " (" + saved.length + ")" : "");
        if (group === "Saved") drawGrid();
      }
      notify(clear ? "Removed from saved" : "Lesson saved");
    },
    share: () =>
      location.protocol === "file:"
        ? openModal(
            "Share lesson",
            `<p>This copy runs from a local file. Once it’s hosted, this button copies a public lesson link.</p><button class="secondary" data-act="copy">Copy Rust code</button>`,
          )
        : copy(location.href),
    copy: () => copy(active.code),
    preview: () =>
      openModal(
        "Comparison chart",
        '<img class="poster" src="assets/rust-in-translation.png" alt="Rust equivalents for eight programming concepts listed in the cheat sheet."><a download class="primary" href="assets/rust-in-translation.png">Download PNG</a>',
      ),
    step: () => {
      stop();
      step = Number(arg);
      renderStep();
    },
    next: () => {
      stop();
      if (step < active.steps.length - 1) {
        step++;
        renderStep();
      } else {
        enterExperiment();
      }
    },
    back: () => {
      stop();
      step = Math.max(0, step - 1);
      renderStep();
    },
    play: () => {
      if (timer) return stop();
      if (step === active.steps.length - 1) step = 0;
      timer = setInterval(() => {
        step++;
        renderStep();
      }, 4500);
      renderStep();
    },
    replay: () => {
      stop();
      step = 0;
      renderStep();
    },
    answer: () => {
      stop();
      answer(Number(arg));
    },
  };
  handle[key]?.();
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]"),
    a = e.target.closest("a");
  if (!e.target.closest(".burger")) {
    head.classList.remove("expanded");
    $(".burger")?.setAttribute("aria-expanded", "false");
  }
  if (a && modal.open) modal.close();
  if (a?.hash === "#home" && route === "home") window.scrollTo(0, 0);
  if (el) act(el.dataset.act, el);
});
$("#local").onclick = showProgress;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    head.classList.remove("expanded");
    $(".burger").setAttribute("aria-expanded", "false");
  }
  if (
    modal.open ||
    e.target.matches("input,textarea,select") ||
    e.target.closest("#handsOn") ||
    e.altKey
  )
    return;
  if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
    e.preventDefault();
    search();
  }
  if (active && ["ArrowRight", "ArrowLeft"].includes(e.key) && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    act(e.key === "ArrowRight" ? "next" : "back");
  }
});
window.addEventListener("hashchange", navigate);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.addEventListener("DOMContentLoaded", navigate);
