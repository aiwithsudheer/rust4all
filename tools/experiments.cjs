// Verify the borrow timeline, every slider setting, and single-choice programs.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const assert = require("node:assert/strict");
const { lessons, borrowModel, encodePuzzle, decodePuzzle, dials, selections } =
  require("node:vm").runInNewContext(
    ["lessons", "explore"].map((f) => fs.readFileSync("site/" + f + ".js", "utf8")).join("\n") +
      ";({lessons,borrowModel,encodePuzzle,decodePuzzle,dials,selections})",
  );
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "rust-atlas-labs-"));
let tests = 0;
function verify(code, fail, output) {
  fs.writeFileSync(path.join(cwd, "play.rs"), code);
  const opts = { cwd, timeout: 12000, encoding: "utf8" };
  const compile = spawnSync("rustc", ["--edition=2024", "play.rs"], opts);
  assert.equal(compile.status, fail ? 1 : 0, code + "\n" + compile.stderr);
  if (fail) assert.match(compile.stderr, /error\[E/);
  else {
    const run = spawnSync(
      path.join(cwd, process.platform === "win32" ? "play.exe" : "play"),
      [],
      opts,
    );
    assert.equal(run.status, 0, run.stderr);
    if (output !== undefined) assert.equal(run.stdout.trim().replaceAll("\r", ""), output, code);
  }
  tests++;
}
try {
  for (let i = 0; i < 24; i++) {
    const key = [i % 2, Math.floor(i / 2) % 3, Math.floor(i / 6) % 2, Math.floor(i / 12)].join("");
    const state = decodePuzzle(key);
    assert.equal(encodePuzzle(state), key);
    const m = borrowModel(state);
    verify(m.code, m.fail, m.output);
  }
  console.log("24 borrow checker configurations verified");
  const dialOutput = {
    variables: (n) => n + 5,
    types: (n) => 200 + n,
    functions: (n) => n * 2,
    control: (n) => n * 10,
    structs: (n) => "9 " + n * 3,
    closures: (n) => "[" + [n + 1, n + 2, n + 3].filter((x) => x > 3).join(", ") + "]",
    debug: (n) => "Spare snacks: " + (18 - n),
  };
  const choices = {
    lifetimes: ["oak", null],
    enums: ["0\n0", "0\n8", "0\n15"],
    generics: ["28 3", "7.5 3", null],
    traits: ["hoot\nyip", "yip\nyip", null],
    errors: [
      "Ok(42)\nOk(17)\nmissing",
      'Ok(42)\nErr("bad number")\nmissing',
      "Ok(42)\nmissing\nmissing",
    ],
    maps: ["Some(2)", "Some(1)", "None"],
    pointers: ["7 2", "7 1", null],
    threads: ["gate open", "gate open\ngate open", null],
  };
  for (const l of lessons) {
    const d = dials[l.id],
      s = selections[l.id];
    if (!d && !s) continue;
    const from = d ? d[5] : s[1];
    assert(l.code.includes(from), l.id + " " + from);
    if (d) {
      // Batch an entire slider range in a single invocation, with one isolated function per setting.
      const bodies = [],
        calls = [],
        results = [];
      for (let n = d[2]; n <= d[3]; n++) {
        const code = l.code.replace(from, d[6](n)[0]);
        bodies.push("fn run_" + n + "(){" + code + "\nmain();}");
        calls.push("run_" + n + "();");
        results.push(dialOutput[l.id](n));
      }
      verify(bodies.join("\n") + "\nfn main(){" + calls.join("") + "}", false, results.join("\n"));
      tests += results.length - 1;
    } else {
      assert.equal(s[2].length, choices[l.id].length);
      s[2].forEach(([, value], i) => {
        const expected = choices[l.id][i];
        verify(l.code.replace(from, value), expected === null, expected);
      });
    }
  }
  console.log(tests + " generated programs checked");
} finally {
  fs.rmSync(cwd, { recursive: true, force: true });
}
