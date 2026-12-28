"use strict";
// These models only emit Rust snippets. They never evaluate user code.
function labView(id) {
  const [page, puzzle] = id.split("/");
  const labs = [
    ["memory", "Memory", "ownership", memoryLab],
    ["borrow", "Borrow checker", "borrowing", borrowLab],
    ["utf8", "UTF-8", "strings", stringLab],
    ["vectors", "Vectors", "vectors", vectorLab],
  ];
  const [key, title, topic, init] = labs.find((l) => l[0] === page) || labs[0];
  main.innerHTML = `<div class="wrap inner">
 <div class="intro row">${item(3, 72)}<div><div class="meta">Interactive experiments</div><h1>Playground</h1></div></div>
 <p class="summary">Change the inputs to see a local model update. Open the generated code in Rust Playground to run it.</p>
 <div class="row labnav">${labs.map(([url, title]) => `<a href="#playground/${url}" class="pill" ${key === url ? 'aria-current="page"' : ""}>${title}</a>`).join("")}</div>
 <section class="playpen"><div class="workbench"></div><div class="board"></div>
 <div class="workbench outcome" aria-live="polite"></div>
 <div class="row lablog"><pre tabindex="0"></pre><a class="row" target="_blank" rel="noopener noreferrer">Run in Rust Playground ${icon("ArrowUpRight", 16)}</a></div></section>
 <div class="tail row apart"><a href="#lesson/${topic}">${icon("BookOpen")} Related lesson</a><a href="#home">Explore concepts ${icon("ArrowRight")}</a></div></div>`;
  if (key === "borrow") borrowLab($(".playpen"), puzzle);
  else init();
}
function labResult(title, detail, code) {
  $(".outcome").innerHTML = `<h2>${esc(title)}</h2><p class="labnote">${esc(detail)}</p>`;
  const source =
    "fn main() {\n" +
    code
      .split("\n")
      .map((l) => "    " + l)
      .join("\n") +
    "\n}";
  $(".lablog pre").innerHTML = source.split("\n").map(codeHTML).join("\n");
  $(".lablog a").href = playgroundUrl(source);
}
function memoryLab() {
  const modes = [
    {
      label: "Move",
      line: "let mut y = x;",
      title: "y owns the original buffer",
      text: "The String moved. Its text stayed in heap A. Reading or editing x now would use a moved value.",
    },
    {
      label: "Clone",
      line: "let mut y = x.clone();",
      title: "Each owner has its own text",
      text: "The two buffers start with identical bytes. Change one to see the other stay the same.",
    },
    {
      label: "Shared borrow",
      line: "let y = &x;",
      title: "y has read access to x",
      text: "The final print uses y. Changing x before that print would overlap the shared borrow.",
    },
    {
      label: "Exclusive borrow",
      line: "let y = &mut x;",
      title: "Only y can edit for now",
      text: "The final print keeps the exclusive borrow active. Edit through y to update x’s buffer.",
    },
    {
      label: "Copy",
      line: "let mut y = x;",
      title: "Two independent integers",
      text: "i32 implements Copy. Both values live directly in their bindings. There is no text buffer to manage.",
    },
  ];
  let op = 0,
    via = "";
  const wb = $(".workbench");
  wb.innerHTML = `<h2>What happens to x?</h2><p class="labnote">Choose an assignment, then try one edit before the final print of y.</p>
 <div class="row labtools modes">${modes.map(({ label }, i) => `<button data-mode="${i}" class="secondary">${label}</button>`).join("")}</div><div class="row labtools edits"><button class="secondary" data-via="x">Edit x</button><button class="secondary" data-via="y">Edit y</button><button class="subtle" data-via="">${icon("RotateCcw", 16)} Reset edit</button></div>`;
  wb.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mode !== undefined) {
      op = Number(b.dataset.mode);
      via = "";
    } else via = b.dataset.via;
    draw();
  };
  function draw() {
    const mode = modes[op],
      num = op === 4,
      clone = op === 1,
      moved = op === 0,
      ref = op === 2 || op === 3;
    const allowed = !via || num || clone || (via === "y" && (moved || op === 3));
    const edited = allowed ? via : "";
    const x = edited === "x" || (op === 3 && edited === "y"),
      y = edited === "y";
    $$(".modes button").forEach((b, i) => b.setAttribute("aria-pressed", i === op));
    $$(".edits button").forEach((b) =>
      b.setAttribute("aria-pressed", !!via && b.dataset.via === via),
    );
    const assignment = `let mut x = ${num ? "10i32" : 'String::from("Rust")'};\n${mode.line}`;
    const mutation = num ? via + " += 1;" : via + ".make_ascii_uppercase();";
    const code = [assignment, via ? mutation : "", 'println!("{y}");'].filter(Boolean).join("\n");
    const blocks = num
      ? `${x ? "+" : ""}x · i32:${x ? 11 : 10} | ${y ? "+" : ""}y · i32:${y ? 11 : 10}`
      : moved
        ? `~x:moved | y · String:owner > ${y ? "+" : ""}heap A:${y ? "RUST" : "Rust"}`
        : `${ref ? (op === 2 ? "y · &String:shared > " : "y · &mut String:exclusive > ") : ""}x · String:owner > ${x ? "+" : ""}heap A:${x ? "RUST" : "Rust"}${clone ? " / y · String:owner > " + (y ? "+" : "") + "heap B:" + (y ? "RUST" : "Rust") : ""}`;
    $(".board").innerHTML =
      `<div class="meta">${allowed ? "Memory model" : "Before the rejected edit"}</div>${graph(blocks)}`;
    const reason = moved
      ? "The assignment moved x into y. Edit y instead."
      : op === 2 && via === "y"
        ? "A shared reference cannot make its target uppercase. Switch to Exclusive borrow."
        : "The last line still reads y. Editing x directly first would conflict with that live borrow. Move the print before the edit.";
    labResult(
      !via
        ? mode.title
        : allowed
          ? "Allowed · prints " + (num ? (y ? 11 : 10) : y ? "RUST" : "Rust")
          : "Compiler rejects this edit",
      !allowed ? reason : mode.text,
      code,
    );
  }
  draw();
}
function rustString(s) {
  return (
    '"' +
    Array.from(s, (c) =>
      c === '"'
        ? '\\"'
        : c === "\\"
          ? "\\\\"
          : c.codePointAt(0) < 32
            ? "\\u{" + c.codePointAt(0).toString(16) + "}"
            : c,
    ).join("") +
    '"'
  );
}
function stringLab() {
  const wb = $(".workbench");
  wb.innerHTML = `<h2>Where can you slice?</h2><p class="labnote">Type up to 12 Unicode scalars. Select a character below or move the byte boundaries.</p>
 <div class="row utf labtools"><label class="field">${icon("PencilLine", 17)}<input aria-label="Text to slice" value="A🚀B"></label>
 <label>Start <input type="range" min="0" value="1" id="begin"></label>
 <label>End <input type="range" min="0" value="5" id="end"></label>
 <button class="subtle">${icon("RotateCcw", 16)} Reset</button></div>`;
  const text = $(".utf input"),
    start = $("#begin"),
    end = $("#end"),
    encoder = new TextEncoder();
  function draw(restart = false) {
    const s = [...text.value].slice(0, 12).join("");
    if (s !== text.value) text.value = s;
    const bytes = encoder.encode(s),
      boundaries = [0];
    for (const c of s) boundaries.push(boundaries.at(-1) + encoder.encode(c).length);
    start.max = end.max = bytes.length;
    if (restart) {
      start.value = 0;
      end.value = bytes.length;
    }
    const a = +start.value,
      b = +end.value,
      valid = a <= b && boundaries.includes(a) && boundaries.includes(b);
    const picked = valid
      ? new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes.slice(a, b))
      : "";
    $(".board").innerHTML =
      `<div class="row nodes chars">${[...s].map((ch, i) => `<button class="mini" data-index="${i}" title="Bytes ${boundaries[i]}..${boundaries[i + 1]}">${esc(ch === " " ? "␣" : ch)}</button>`).join("")}</div>
 <div class="nodes">${Array.from(bytes, (n, i) => `<div class="byte ${a <= i && i < b ? (valid ? "selected" : "invalid") : ""}"><small>${i}</small>${n.toString(16).padStart(2, "0").toUpperCase()}</div>`).join("")}</div>
 <div class="meta">${bytes.length} bytes · ${boundaries.length - 1} scalars · ${a}..${b}</div>`;
    $(".board").onclick = (e) => {
      const i = e.target.dataset.index;
      if (i === undefined) return;
      start.value = boundaries[i];
      end.value = boundaries[+i + 1];
      draw();
      $(`[data-index="${i}"]`)?.focus({ preventScroll: true });
    };
    labResult(
      `s.get(${a}..${b}) → ${valid ? "Some(" + JSON.stringify(picked) + ")" : "None"}`,
      valid
        ? `Both ends are UTF-8 boundaries. This slice borrows ${b - a} bytes. The index above each hex value marks its byte position.`
        : a > b
          ? "Start must come before or equal the end."
          : "A boundary cuts through a Unicode scalar. Direct indexing would panic here, while get returns None.",
      `let s = ${rustString(s)};\nprintln!("{:?}", s.get(${a}..${b}));`,
    );
  }
  wb.oninput = (e) => {
    if (!e.isComposing) draw(e.target === text);
  };
  text.oncompositionend = () => draw(true);
  $(".utf button").onclick = () => {
    text.value = "A🚀B";
    start.max = end.max = 6;
    start.value = 1;
    end.value = 5;
    draw();
  };
  draw();
}
function vectorLab() {
  const wb = $(".workbench");
  wb.innerHTML = `<h2>Pack a vector</h2><p class="labnote">Add or remove items. The diagram shows eight positions for this experiment. The actual capacity may be larger.</p>
 <div class="row labtools"><button class="secondary" data-op="push">${icon("Plus", 16)} Push</button><button class="secondary" data-op="pop">${icon("Minus", 16)} Pop</button>
 <button class="secondary" data-op="clear">Clear</button><button class="subtle" data-op="reset">${icon("RotateCcw", 16)} Reset</button></div>`;
  let values = [1, 2],
    count = 2;
  function draw(action = "") {
    let before = [...values],
      line = "",
      answer = "Two occupied slots",
      note = "Push appends a value. Pop removes the last element and returns it in an Option.";
    if (action === "push") {
      values.push(++count);
      line = "bag.push(" + count + ");";
      answer = "Added " + count + " at index " + (values.length - 1);
      note =
        values.length === 8
          ? "All eight illustrated positions are full. A real vector can grow beyond this demo."
          : "There is still reserved space for another push.";
    }
    if (action === "pop") {
      let last = values.pop();
      line = 'println!("{:?}", bag.pop());';
      answer = last === undefined ? "None" : "Some(" + last + ")";
      note =
        last === undefined
          ? "The vector is empty. Pop has nothing to give back."
          : "The removed position is now available for another push. The capacity stays the same.";
    }
    if (action === "clear") {
      values = [];
      line = "bag.clear();";
      answer = "Length is zero";
      note = "Clearing drops all elements and retains the allocation.";
    }
    $('[data-op="push"]').disabled = values.length >= 8;
    $(".board").innerHTML =
      `<div class="meta">Length ${values.length} · capacity ≥ 8</div><div class="nodes">${Array.from({ length: 8 }, (_, i) => `<div class="slot ${i < values.length ? "filled" : ""}"><small>${i}</small><b>${values[i] ?? "·"}</b></div>`).join("")}</div>`;
    labResult(
      answer,
      note,
      [
        "let mut bag: Vec<i32> = Vec::with_capacity(8);",
        before.length ? "bag.extend([" + before.join(", ") + "]);" : "",
        line,
        'println!("{bag:?}");',
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  wb.onclick = (e) => {
    const action = e.target.closest("button")?.dataset.op;
    if (!action) return;
    if (action === "reset") {
      values = [1, 2];
      count = 2;
    }
    draw(action);
  };
  draw();
}
