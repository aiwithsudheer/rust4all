// Run with node tools/verify.cjs from the project root, with rustc on PATH.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const run = require("node:child_process").spawnSync;
const lessons = require("node:vm").runInNewContext(
  fs.readFileSync("site/lessons.js", "utf8") + ";lessons",
);
const traces = require("node:vm").runInNewContext(
  fs.readFileSync("site/diagrams.js", "utf8") + ";stdout",
);
const expectedErrors = JSON.parse(
  fs
    .readFileSync("site/atlas.js", "utf8")
    .match(/const errorCodes = (\{[\s\S]*?\});/)[1]
    .replace(/(\w+):/g, '"$1":')
    .replace(/,\s*}/, "}"),
);
const expectedChanged = {
  control: "20",
  enums: "0\n16",
  traits: "yip\nhoot",
  errors: 'Ok(42)\nErr("bad number")\nmissing',
  vectors: "Some(7) [7, 9]",
  maps: "None",
  closures: "[4]",
  pointers: "7 2",
};
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-"));
try {
  for (const l of lessons) {
    if (!l.steps.length || l.steps.some((s) => !s.graph) || !l.code.includes(l.change[0]))
      throw Error(l.id);
    for (const changed of [false, true]) {
      let code = changed ? l.code.replace(...l.change) : l.code;
      let expected = changed ? l.choices[l.answer] : "";
      fs.writeFileSync(path.join(dir, "demo.rs"), code);
      const opts = { cwd: dir, timeout: 15000, encoding: "utf8" };
      let result = run("rustc", ["--edition=2024", "demo.rs"], opts);
      if (result.error) throw result.error;
      if (expected.includes("compile")) {
        if (result.status !== 1 || !result.stderr.includes("error[" + expectedErrors[l.id] + "]"))
          throw Error(l.id + result.stderr);
        console.log(l.id, result.stderr.split("\n")[0]);
        continue;
      }
      if (result.status) throw Error(l.id + result.stderr);
      result = run(path.join(dir, process.platform === "win32" ? "demo.exe" : "demo"), [], opts);
      if (result.error) throw result.error;
      if (expected.includes("panic") ? !result.stderr.includes("panicked") : result.status !== 0)
        throw Error(l.id + result.stderr);
      if (
        changed &&
        !expected.includes("panic") &&
        result.stdout.trim().replaceAll("\r", "") !== expectedChanged[l.id]
      )
        throw Error("Unexpected challenge result: " + l.id);
      if (!changed) {
        const trace = Object.values(traces[l.id]).join("\n");
        if (result.stdout.trim().replaceAll("\r", "") !== trace)
          throw Error("Trace differs from output: " + l.id);
      }
      console.log(l.id, JSON.stringify(result.stdout.trim()), expected);
    }
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
