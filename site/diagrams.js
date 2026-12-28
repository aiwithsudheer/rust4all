"use strict";
// Addresses here are symbolic labels. Rust makes no guarantee about physical slots.
function cell(top, value, kind = "") {
  return `<div class="node ${kind}"><small>${esc(top)}</small><b>${esc(value)}</b></div>`;
}
function pointer(label) {
  return `<div class="pointer"><small>${label}</small><i></i></div>`;
}
function bytes(text, empty = false) {
  return `<div class="letters ${empty ? "released" : ""}">${Array.from(text, (c) => `<b>${esc(c)}</b>`).join("")}</div>`;
}
function lane(title, body) {
  return `<div class="lane"><div class="laneLabel">${title}</div>${body}</div>`;
}
function memoryRow(name, buffer, text, kind, dead = false, addr = "A") {
  const slot = cell(name, dead ? "dropped" : "ptr · " + addr, kind);
  return `<div class="memoryRow">${lane("Stack", slot)}${pointer(dead ? "freed" : "owns")}${lane(buffer, bytes(text, dead))}</div>`;
}
function picture(id, n, fallback) {
  const lines = (...rows) => rows.map((row) => `<div class="nodes">${row}</div>`).join("");
  const shape = (name, type, val, tone) => cell(name + " · " + type, val, tone);
  if (id === "variables") {
    const score = shape("score", "i32", n === 0 ? "10" : "15", n > 1 ? "fade" : "");
    if (n === 0)
      return lines(
        item(0, 50) + score,
        `<span class="hint">${icon("PencilLine", 15)} mut allows writes</span>`,
      );
    if (n === 1)
      return lines(
        cell("before", "10", "fade") + pointer("+ 5") + shape("score", "i32", "15", "good"),
      );
    if (n === 2)
      return lines(score + pointer("new let") + shape("score", "String", '"15"', "good"));
    return lines(
      shape("score", "String", '"15"') + pointer("prints") + cell("stdout", "15", "good"),
    );
  }
  if (id === "ownership") {
    return (
      (n > 0
        ? `<div class="lifecycle">${item(1, 25)} x <s>owner</s> ${icon("ArrowRight", 16)} y ${n === 3 ? "dropped" : "owner"}</div>`
        : "") +
      memoryRow(
        (n === 0 ? "x" : "y") + " · String",
        "Heap A",
        "Rust",
        n === 3 ? "fade" : "",
        n === 3,
      ) +
      `<small class="hint">${n === 3 ? "Allocation released once" : "Length 4 · capacity ≥ 4 · one allocation"}</small>`
    );
  }
  if (id === "borrowing") {
    const borrowed = n >= 1 && n <= 4,
      ended = n === 2 || n === 4;
    const reference = cell(
      n < 3 ? "y · &i32" : "z · &mut i32",
      ended ? "last use" : n === 3 ? "exclusive" : "shared",
      ended ? "fade" : "",
    );
    return (
      lines(
        (borrowed ? reference + pointer(n === 4 ? "writes" : "points to") : "") +
          shape("x", "i32", n < 4 ? "10" : "11", n >= 4 ? "good" : ""),
      ) +
      `<small class="hint">${icon(borrowed && !ended ? "LockKeyhole" : "PencilLine", 16)}${borrowed && !ended ? (n === 1 ? "Read x only" : "Write through z only") : "Direct writes to x allowed"}</small>`
    );
  }
  if (id === "copy" && n >= 2) {
    return (
      memoryRow("x · String", "Heap A", "red", "") +
      (n > 2 ? memoryRow("y · String", "Heap B", n === 3 ? "red" : "RED", "good", false, "B") : "")
    );
  }
  if (id === "strings") {
    return `<div class="byteGrid">${["41", "F0", "9F", "9A", "80", "42"].map((hex, i) => `<div class="byte ${i > 0 && i < 5 ? "selected" : ""}"><small>${i}</small>${hex}</div>`).join("")}<span>A</span><span>🚀</span><span>B</span></div>
    <small class="hint">${["UTF-8 bytes in hexadecimal", "len() = 6", '&s[1..5] = "🚀"', "chars().count() = 3", "6 bytes · 3 Unicode scalars"][n]}</small>`;
  }
  if (id === "vectors") {
    let items = [[], [7], [7, 9], [7], [7]][n];
    return (
      lines(
        Array.from(
          { length: 3 },
          (_, i) =>
            `<div class="slot ${i < items.length ? "filled" : ""}"><small>${i}</small><b>${items[i] ?? "·"}</b></div>`,
        ).join(""),
      ) +
      `<small class="hint">len ${items.length} · capacity ≥ 3 ${n > 2 ? " · popped Some(9)" : ""}</small>`
    );
  }
  if (id === "structs") {
    const w = n < 2 ? 3 : 5;
    return `<div class="nodes"><div class="tiles" style="grid-template-columns:repeat(${w},1fr)">${"<i></i>".repeat(3 * w)}</div>${pointer("beds")}${cell(w + " × 3", String(3 * w), "good")}</div>`;
  }
  return graph(fallback);
}
// stdout captured from the corresponding examples, indexed by trace step.
const stdout = {
  variables: { 3: "15" },
  ownership: { 2: "Rust" },
  borrowing: { 2: "10", 5: "11" },
  types: { 3: "300" },
  functions: { 2: "12" },
  control: { 5: "30" },
  copy: { 5: "7 7 red RED" },
  lifetimes: { 4: "oak" },
  strings: { 4: "6 🚀 3" },
  enums: { 5: "0\n8" },
  structs: { 3: "9 15" },
  generics: { 2: "28 3" },
  traits: { 2: "hoot\nyip" },
  errors: { 3: 'Ok(42)\nErr("bad number")', 4: "missing" },
  vectors: { 4: "Some(9) [7]" },
  maps: { 4: "Some(2)" },
  closures: { 4: "[4, 5]" },
  pointers: { 4: "7 1" },
  threads: { 6: "gate open" },
  debug: { 4: "Spare snacks: 14" },
};
function paintTrace(l, n) {
  $(".graph").innerHTML = picture(l.id, n, l.steps[n].graph);
  const printed = Object.entries(stdout[l.id])
    .filter(([i]) => i <= n)
    .map((x) => x[1])
    .join("\n");
  $(".terminal").innerHTML =
    `<div>${icon("Terminal", 15)} Standard output</div><pre>${printed ? esc(printed) : "<span>No output yet</span>"}</pre>`;
}
