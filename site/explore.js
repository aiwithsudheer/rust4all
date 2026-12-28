"use strict";

const paths = [
  [
    "start",
    "First time coding",
    5,
    "Start with a number, change its value and follow it through a small program.",
    "variables types functions control debug structs enums vectors strings errors",
  ],
  [
    "switch",
    "Coming from another language",
    15,
    "Translate familiar classes and interfaces, then explore what makes ownership different.",
    "structs traits generics enums errors ownership copy borrowing lifetimes closures",
  ],
  [
    "memory",
    "Understand memory",
    1,
    "Track one value through moves, borrows, slices and shared ownership.",
    "ownership copy borrowing lifetimes strings vectors pointers threads",
  ],
];
function pathLessons() {
  const p = paths.find((row) => row[0] === pathway);
  return p ? p[4].split(" ").map((id) => lessons.find((l) => l.id === id)) : lessons;
}
function choosePath() {
  openModal(
    "Choose your starting point",
    `<p>Switch paths at any time. Your progress follows you.</p>
 <div class="pathList">${paths.map(([id, title, img, desc, items]) => `<button data-act="path:${id}" class="row" aria-pressed="${id === pathway}">${item(img, 44)}<span><b>${title}</b><small>${items.split(" ").length} lessons</small><span>${desc}</span></span>${icon(pathway === id ? "Check" : "ChevronRight")}</button>`).join("")}</div>
 <div class="row apart pathFooter"><button class="mini" data-act="path:">All 20 lessons</button><button class="mini" data-act="surprise">${icon("Dices", 17)} Surprise me</button></div>`,
  );
}
function setPath(id) {
  pathway = id;
  group = groups[0];
  save();
  modal.close();
  home();
  $(".library").scrollIntoView({ block: "start" });
  $(".pathsTitle button").focus({ preventScroll: true });
}
function renderPath() {
  const p = paths.find((row) => row[0] === pathway);
  const bar = $("#trip");
  if (!p) {
    bar.innerHTML = "";
    return;
  }
  const list = pathLessons(),
    count = list.filter((l) => completed.includes(l.id)).length;
  bar.innerHTML = `<div class="routeBar row">${item(p[2], 38)}<div><b>${p[1]}</b> · ${count}/${list.length} complete<p>${p[3]}</p></div><button class="mini" data-act="path:">All lessons ${icon("X", 15)}</button></div>`;
}
function syntaxGuide() {
  const terms = [
    [
      "fn main() { … }",
      "A program starts here. The braces group the instructions that run together.",
    ],
    ["let x = 10;", "Give the value 10 a name. A semicolon marks the end of this statement."],
    ["let mut x = 10;", "Allow the value held by x to change."],
    [
      "i32 / u32",
      "32-bit integers. The i version accepts negative values. The u version starts at zero.",
    ],
    [
      'println!("{x}");',
      "Display the value of x. The ! marks a macro, which can use special input syntax.",
    ],
    [
      "&x / &mut x",
      "Share read access to x or lend exclusive access to it. Both refer to the original.",
    ],
    ["*y", "Follow a reference. If y points to x, reading *y reads x."],
    [
      "name(...) / item.name()",
      "Call a function or ask a value to run a method. Parentheses contain the inputs.",
    ],
    [
      "fn f(n: i32) -> i32",
      "The type after the colon describes the input. The arrow points to the type the function returns.",
    ],
    [
      "Path::item",
      "Find a named item in a type or module. String::from creates an owned string from text.",
    ],
    ["<T>", "A type parameter. It stands in for a concrete type that will be selected when used."],
    ["Some(v) / None", "An Option carries either a value or an explicit absence."],
    ["Ok(v) / Err(e)", "A Result carries either a success value or an error."],
  ];
  openModal(
    "Read the syntax",
    `<div class="lexicon">${terms.map(([term, def]) => `<div><code>${esc(term)}</code><p>${esc(def)}</p></div>`).join("")}</div>`,
  );
}

// Construct a real, runnable program and a matching diagram from the same four choices.
function borrowModel({ string, mode, early, through }) {
  const share = mode === "shared",
    unique = mode === "unique",
    separate = mode === "separate";
  const before = string ? "Rust" : "10",
    changed = string ? "RUST" : "11";
  const target = through ? "y" : "x";
  const expr = unique ? "&mut x" : share ? "&x" : string ? "x.clone()" : "x";
  const setup = "let mut x = " + (string ? 'String::from("Rust")' : "10i32") + ";";
  const borrow = "let " + (separate && through ? "mut " : "") + "y = " + expr + ";";
  const edit = string
    ? target + ".make_ascii_uppercase();"
    : (through && !separate ? "*" : "") + target + " += 1;";
  const read = 'println!("{y}");',
    last = 'println!("{x}");';
  const lines = [setup, borrow, ...(early ? [read, edit] : [edit, read]), last];
  const code = "fn main() {\n    " + lines.join("\n    ") + "\n}";
  const fail = through ? share : !early && !separate;
  const x = !fail && (!through || unique) ? changed : before;
  const y = !fail && !early && through ? changed : before;
  const end = early && !through ? 2 : 3;
  let description;
  if (fail) {
    if (through)
      description = `A shared reference lets you read through y. Writing through y needs exclusive access. Change the reference to &mut x.`;
    else
      description = `The print on line 4 still needs y. Its ${unique ? "exclusive" : "shared"} borrow covers line 3, so writing directly to x there conflicts. Swap the print and the edit${unique ? " or edit through y" : ""}.`;
  } else if (separate) {
    description = `${string ? "Cloning allocates a second text buffer." : "Copying an i32 creates a second integer."} Changing ${target} leaves ${through ? "x" : "y"} alone.${early && through ? " The first print happens before you edit y." : ""}`;
  } else if (through) {
    description = `You used y’s exclusive access to change x. ${early ? "The first print sees the original value. The borrow ends after the edit." : "Both prints see the updated value. The borrow ends after the first print."}`;
  } else
    description =
      "Line 3 finishes using y. Its borrow ends before the direct edit on line 4. The first print sees the old value and the last print sees the new one.";
  return {
    fail,
    lines,
    description,
    code,
    x,
    y,
    end,
    changed,
    before,
    output: fail ? "" : y + "\n" + x,
  };
}
const modes = ["shared", "unique", "separate"];
function encodePuzzle(s) {
  return [Number(s.string), modes.indexOf(s.mode), Number(s.early), Number(s.through)].join("");
}
function decodePuzzle(text) {
  if (!/^[01][012][01][01]$/.test(text)) return null;
  return {
    string: text[0] === "1",
    mode: modes[text[1]],
    early: text[2] === "1",
    through: text[3] === "1",
  };
}
function borrowLab(root, puzzle) {
  const state = decodePuzzle(puzzle) || decodePuzzle("0000");
  let hidden = !!decodePuzzle(puzzle),
    feedback = "";
  const options = (name, items) =>
    `<div class="switches" role="group" aria-label="${name}">${items.map(([value, label]) => `<button data-option="${value}">${esc(label)}</button>`).join("")}</div>`;
  root.classList.add("borrowBox");
  root.innerHTML = `<div class="borrowHead row apart"><div><div class="meta">Borrow checker</div><h2>Can you make this compile?</h2></div><button class="tiny" aria-label="Reset borrow checker" title="Reset" data-option="reset">${icon("RotateCcw")}</button></div>
 <div class="config row">${options("Value type", [
   ["integer", "i32"],
   ["string", "String"],
 ])}${options("How to create y", [
   ["shared", "&x"],
   ["unique", "&mut x"],
   ["separate", "Copy"],
 ])}${options("Where to write", [
   ["x", "Edit x"],
   ["y", "Edit via y"],
 ])}</div>
 <div class="borrowGrid"><div class="sourceBoard">
 <div class="row apart"><span>Inside main()</span><button class="swap" data-option="swap">${icon("RefreshCw", 15)} Swap lines 3 & 4</button></div>
 <div class="timeline"></div><div class="legend"></div></div>
 <div class="inspector"><div class="memoryPicture"></div><div class="verdict" aria-live="polite"></div></div></div>
 <div class="row apart demoTail"><div class="row puzzleActions"><button class="mini" data-option="quiz">${icon("Dices", 16)} New puzzle</button><button class="mini" data-option="share">${icon("Share2", 15)} Challenge a friend</button></div><a target="_blank" rel="noopener noreferrer">Verify in Rust Playground ${icon("ArrowUpRight", 15)}</a></div>`;
  function paint() {
    const { string, mode, early, through } = state,
      independent = mode === "separate";
    const m = borrowModel(state);
    const { fail, lines, end, x, y, before, changed } = m;
    root.classList.toggle("guessing", hidden);
    $("h2", root).textContent = hidden ? "Will this compile?" : "Can you make this compile?";
    const write = hidden ? -1 : early ? 3 : 2,
      selected = [string ? "string" : "integer", mode, through ? "y" : "x"];
    $('[data-option="separate"]', root).textContent = string ? "Clone" : "Copy";
    $$(".switches button", root).forEach((b) =>
      b.setAttribute("aria-pressed", selected.includes(b.dataset.option)),
    );
    $(".timeline", root).innerHTML = lines
      .map(
        (line, i) =>
          `<div class="traceRow ${i === write ? (fail ? "conflict" : "allowed") : ""} ${!independent && i >= 1 && i <= end ? "spanOn" : ""} ${i === 1 ? "start" : ""} ${i === end ? "finish" : ""}"><span>${i + 1}</span><i></i><code>${codeHTML(line)}</code>${i === write ? icon(fail ? "CircleX" : "CircleCheck", 16) : ""}</div>`,
      )
      .join("");
    $(".legend", root).innerHTML = independent
      ? "Two independent values · no borrow"
      : `<i></i> ${mode === "unique" ? "Exclusive" : "Shared"} borrow · lines 2–${end + 1}`;
    $(".demoTail a", root).href = playgroundUrl(m.code);
    if (hidden) {
      $(".memoryPicture", root).innerHTML = `${item(1, 62)}<b>Predict the compiler’s decision</b>`;
      $(".verdict", root).innerHTML =
        `<div class="row guessBtns"><button class="secondary" data-option="yes">Compiles</button><button class="secondary" data-option="no">Rejected</button></div><p>Trace the blue line from the borrow to the last use. Is the edit allowed?</p>`;
      if (independent)
        $(".verdict p", root).textContent =
          "There are two independent values. Which one does the edit affect?";
      return;
    }
    const val = independent && through && !fail ? changed : before;
    const ended = !independent && !fail && !through;
    const ref = independent
      ? val
      : ended
        ? "Last use"
        : mode === "shared"
          ? "Read"
          : "Read + write";
    $(".memoryPicture", root).innerHTML =
      `<div class="nodes">${cell(independent ? "y · own value" : "y · reference", ref, ended ? "fade" : fail && through ? "bad" : "")}${independent ? '<span class="splitMark">·</span>' : pointer(ended ? "ended" : "points to")}${cell("x · owner", x, fail && !through ? "bad" : x !== before ? "good" : "")}</div>
  <div class="inspectText">${fail ? "Before the conflict · nothing runs" : `Output in order &nbsp; <b>${y}</b> ${icon("ArrowRight", 14)} <b>${x}</b>`}</div>`;
    $(".verdict", root).innerHTML =
      `<div class="row ${fail ? "blocked" : "passes"}">${icon(fail ? "CircleX" : "CircleCheck", 20)}${fail ? "Write blocked on line " + (write + 1) : "This compiles"}</div><p><strong>${feedback}</strong>${m.description}</p>`;
    $(".demoTail a", root).href = playgroundUrl(m.code);
  }
  root.onclick = (e) => {
    const choice = e.target.closest("[data-option]")?.dataset.option;
    if (!choice) return;
    if (active) stop();
    if (choice === "share") {
      const url = location.href.split("#")[0] + "#playground/borrow/" + encodePuzzle(state);
      if (location.protocol === "file:") {
        openModal(
          "Challenge a friend",
          `<p>Share this code and ask whether it compiles. Hosted copies share a puzzle link with the answer hidden.</p><a href="${url}" class="mini">Preview puzzle ${icon("ArrowRight", 15)}</a><pre class="quizSnippet">${esc(borrowModel(state).code)}</pre><button class="primary" id="copyPuzzle">Copy puzzle code</button>`,
        );
        $("#copyPuzzle").onclick = () => {
          modal.close();
          copy(
            "Will this Rust code compile?\n\n" +
              borrowModel(state).code +
              "\n\nRust4All · Sudheer T (AI With Sudheer)\nhttps://www.linkedin.com/in/aiwithsudheer/",
          );
        };
      } else copy(url);
      return;
    }
    feedback = "";
    if (choice === "quiz") {
      const old = encodePuzzle(state);
      const choices = Array.from({ length: 24 }, (_, n) =>
        [n % 2, Math.floor(n / 2) % 3, Math.floor(n / 6) % 2, Math.floor(n / 12)].join(""),
      ).filter((v) => v !== old);
      Object.assign(state, decodePuzzle(choices[Math.floor(Math.random() * choices.length)]));
      hidden = true;
    } else if (choice === "yes" || choice === "no") {
      const correct = (choice === "no") === borrowModel(state).fail;
      feedback = correct ? "You got it! " : "Here’s the rule. ";
      hidden = false;
    } else hidden = false;
    if (choice === "swap") state.early = !state.early;
    if (choice === "reset")
      Object.assign(state, { string: false, mode: "shared", early: false, through: false });
    if (["integer", "string"].includes(choice)) state.string = choice === "string";
    if (["shared", "unique", "separate"].includes(choice)) state.mode = choice;
    if (["x", "y"].includes(choice)) state.through = choice === "y";
    paint();
    if (choice === "yes" || choice === "no") $(".swap", root).focus({ preventScroll: true });
  };
  paint();
}
function enterExperiment() {
  const block = $("#handsOn");
  block.focus({ preventScroll: true });
  block.scrollIntoView({ block: "center" });
}

// The immutable source and the edited value are kept together so learners can
// always run the exact experiment they are looking at.
const dials = {
  variables: [
    "Change the starting score",
    "Initial score",
    0,
    25,
    10,
    "score = 10",
    (n) => [
      `score = ${n}`,
      `i32:${n} > add 5:${n + 5} > +String:"${n + 5}"`,
      `After the addition, shadowing converts ${n + 5} to text. Look for the quotes around the last value.`,
    ],
  ],
  types: [
    "How many berries fit?",
    "Extra berries",
    0,
    125,
    100,
    "100u16",
    (n) => [
      n + "u16",
      `u8:200 > u16:200 + ${n} > +total:${n + 200}`,
      n > 55
        ? "The sum now exceeds the u8 maximum. Widening before adding makes this safe."
        : "This sum also fits in u8. The conversion still makes both operands u16.",
    ],
  ],
  functions: [
    "Call the function",
    "Input price",
    0,
    12,
    6,
    "price = 6",
    (n) => [
      `price = ${n}`,
      `price:${n} > twice(${n}):${n} × 2 > +return:${n * 2}`,
      "The caller gets the value of the final expression. The input remains available in main.",
    ],
  ],
  control: [
    "Stop the loop",
    "Break on pass",
    1,
    6,
    3,
    "n == 3",
    (n) => [
      `n == ${n}`,
      Array.from({ length: n }, (_, i) =>
        i + 1 === n ? `+n = ${n}:break` : `n = ${i + 1}:repeat`,
      ).join(" > "),
      `The loop runs ${n} time${n === 1 ? "" : "s"}. break sends ${n * 10} back to prize.`,
    ],
  ],
  structs: [
    "Beds in the lodge",
    "Bunks per level",
    1,
    8,
    5,
    "bunks = 5",
    (n) => [
      `bunks = ${n}`,
      "",
      `The lodge started with 9 beds. With ${n} bunks on each of 3 levels, the new bed count is ${n * 3}.`,
    ],
  ],
  closures: [
    "Tune the pipeline",
    "Bonus",
    0,
    5,
    2,
    "bonus = 2",
    (n) => [
      `bonus = ${n}`,
      [1, 2, 3]
        .map(
          (x) => `input:${x} > add ${n}:${x + n} > ${x + n > 3 ? "+filter:keep" : "~filter:skip"}`,
        )
        .join(" / "),
      `Only values greater than 3 make it through. Your vector is [${[1, 2, 3]
        .map((x) => x + n)
        .filter((x) => x > 3)
        .join(", ")}].`,
    ],
  ],
  debug: [
    "Share the snacks",
    "Hikers",
    1,
    18,
    4,
    "hikers = 4",
    (n) => [
      `hikers = ${n}`,
      `18 − ${n}:${18 - n} > stderr:${18 - n} / +Ration:left ${18 - n}`,
      "The diagnostic shows the subtraction. The hikers see how many snacks remain after everyone takes one.",
    ],
  ],
};
const selections = {
  lifetimes: [
    "Which input can the result borrow?",
    "first(&long, &short)",
    [
      [
        "Outer",
        "first(&long, &short)",
        "word:borrow > +outer:oak / ~inner:dropped",
        "The returned view borrows the outer string. It survives the inner closing brace.",
      ],
      [
        "Inner",
        "first(&short, &long)",
        "word:borrow > !inner:dropped / !compiler:E0597",
        "The borrowed owner disappears before the final print. Rust stops this dangling reference at compile time.",
      ],
    ],
  ],
  enums: [
    "Choose a ticket",
    "Ticket::Paid(8)",
    [
      [
        "Free",
        "Ticket::Free",
        "ticket 2:Free > +price:0",
        "The Free arm handles both tickets. Each one costs zero.",
      ],
      [
        "Paid(8)",
        "Ticket::Paid(8)",
        "ticket 2:Paid(8) > n:8 > +price:8",
        "The Paid pattern extracts 8 into n. The first ticket still costs zero.",
      ],
      [
        "Paid(15)",
        "Ticket::Paid(15)",
        "ticket 2:Paid(15) > n:15 > +price:15",
        "One variant can carry many possible values. Only the payload has changed.",
      ],
    ],
  ],
  generics: [
    "Pick the operand types",
    "4u8, 7u8",
    [
      [
        "Two integers",
        "4u8, 7u8",
        "rows:u8 | span:u8 > +T = u8:28",
        "A single type fits both inputs and their product.",
      ],
      [
        "Two floats",
        "2.5f64, 3.0f64",
        "rows:f64 | span:f64 > +T = f64:7.5",
        "The function works for floating point values because they support multiplication.",
      ],
      [
        "Mixed",
        "2u8, 3.0f64",
        "rows:u8 | span:f64 > !T:no match",
        "Both types support multiplication, but the two inputs must agree on T.",
      ],
    ],
  ],
  traits: [
    "Who gets to speak?",
    "[&Owl, &Fox]",
    [
      [
        "Owl + Fox",
        "[&Owl, &Fox]",
        "Owl:voice() > +greet:hoot / Fox:voice() > +greet:yip",
        "Both types use the same default greet method. Each supplies its own voice.",
      ],
      [
        "Two foxes",
        "[&Fox, &Fox]",
        "Fox:voice() > +greet:yip / Fox:voice() > +greet:yip",
        "Two references can use the same implementation. The loop still calls greet twice.",
      ],
      [
        "Try an integer",
        "[&Owl, &7i32]",
        "Owl:Speak > +voice:hoot / i32:no impl > !compiler:E0277",
        "Rust rejects the entire array before the loop runs. An i32 has no Speak implementation.",
      ],
    ],
  ],
  errors: [
    "Absence or failure?",
    '["42", "oops"]',
    [
      [
        "Valid",
        '["42", "17"]',
        'index 1:Some("17") > +parse:Ok(17)',
        "The second item exists and contains a number that fits in u8.",
      ],
      [
        "Invalid",
        '["42", "oops"]',
        'index 1:Some("oops") > !parse:Err',
        "Text exists, but it cannot be parsed as a u8.",
      ],
      [
        "Missing",
        '["42"]',
        "index 1:None > ~parse:skipped",
        "There is no second item to parse. The None branch handles this case.",
      ],
    ],
  ],
  maps: [
    "Look up a key",
    'visits.get("lake")',
    ["lake", "hill", "river"].map((k, i) => [
      k,
      'visits.get("' + k + '")',
      `key:${k} > +result:${["Some(2)", "Some(1)", "None"][i]}`,
      [
        "The same key was visited twice.",
        "One trip to the hill produced one entry.",
        "No river was recorded. A lookup leaves the map unchanged.",
      ][i],
    ]),
  ],
  pointers: [
    "Choose which owner to drop",
    "drop(a);",
    [
      [
        "Keep both",
        "// Keep both owners",
        "a + b:2 handles > +heap:7",
        "Both a and b still point to 7. The strong count is 2.",
      ],
      [
        "Drop a",
        "drop(a);",
        "~a:dropped | b:1 handle > +heap:7",
        "The remaining owner keeps 7 alive.",
      ],
      [
        "Drop b",
        "drop(b);",
        "a:owner | ~b:dropped > !print:E0382",
        "The last print tries to read b after drop has consumed it. The program fails to compile.",
      ],
    ],
  ],
  threads: [
    "Send a message",
    "tx.send(msg).unwrap();",
    [
      [
        "Move",
        "tx.send(msg).unwrap();",
        "~worker:moved > channel:gate open > +main:gate open",
        "The worker hands off its String. main becomes its owner after receiving it.",
      ],
      [
        "Clone",
        'tx.send(msg.clone()).unwrap(); println!("{msg}");',
        "worker:gate open / clone:gate open > +main:gate open",
        "Each thread owns a different String and prints gate open once.",
      ],
      [
        "Reuse moved text",
        'tx.send(msg).unwrap(); println!("{msg}");',
        "~worker:moved > !print:E0382",
        "The worker tries to print a message it no longer owns. Rust rejects the program before starting a thread.",
      ],
    ],
  ],
};
function miniLab(root, id) {
  const d = dials[id],
    s = selections[id];
  const [title, from] = d ? [d[0], d[5]] : s;
  const input = d
    ? `<label class="tune">${d[1]} <input type="range" min="${d[2]}" max="${d[3]}" value="${d[4]}"><output>${d[4]}</output></label>`
    : `<div class="switches">${s[2].map(([label], i) => `<button data-choice="${i}">${esc(label)}</button>`).join("")}</div>`;
  root.innerHTML = `<div class="row apart miniHead"><div><div class="meta">Experiment</div><h2>${title}</h2></div>${input}</div><div class="miniGrid"><div class="board"></div><div class="miniResult"><code></code><p aria-live="polite"></p><a target="_blank" rel="noopener noreferrer">Run this version ${icon("ArrowUpRight", 16)}</a></div></div>`;
  function draw(n) {
    const [edit, data, note] = d ? d[6](n) : s[2][n].slice(1);
    if (d) $("output", root).value = n;
    $$("button", root).forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    $(".board", root).innerHTML =
      id === "structs"
        ? `<div class="tiles" style="grid-template-columns:repeat(${n},1fr)">${"<i></i>".repeat(n * 3)}</div><b>${n} × 3 = ${n * 3}</b>`
        : graph(data);
    $("code", root).textContent = edit;
    $("p", root).textContent = note;
    const lesson = lessons.find((l) => l.id === id);
    $("a", root).href = playgroundUrl(lesson.code.replace(from, edit));
  }
  if (d) $("input", root).oninput = (e) => draw(+e.target.value);
  else
    root.onclick = (e) => {
      if (e.target.dataset.choice != null) draw(+e.target.dataset.choice);
    };
  draw(
    d
      ? d[4]
      : Math.max(
          0,
          s[2].findIndex((v) => v[1] === from),
        ),
  );
}
function mountExperiment(id) {
  const root = $("#handsOn");
  root.className = "playpen experiment";
  root.tabIndex = -1;
  root.addEventListener("focusin", stop);
  if (id === "borrowing") return borrowLab(root);
  const full = { ownership: memoryLab, copy: memoryLab, strings: stringLab, vectors: vectorLab }[
    id
  ];
  if (!full) return miniLab(root, id);
  root.innerHTML = `<div class="workbench"></div><div class="board"></div><div class="workbench outcome" aria-live="polite"></div><div class="row lablog"><pre tabindex="0"></pre><a class="row" target="_blank" rel="noopener noreferrer">Run in Rust Playground ${icon("ArrowUpRight", 16)}</a></div>`;
  full();
  if (id === "copy") $('[data-mode="1"]', root).click();
}
