import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

/** Exercise the CLI and Go parser without credentials or network access. */
async function fixture(t: TestContext) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "deps-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  async function write(name: string, text: string) {
    const file = path.join(root, name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, text, { mode: 0o755 });
  }
  await write(
    "bin/gh",
    `#!/bin/sh
echo "$2" >> "$LOG"
case "$2" in
  users/js/*) echo "new/star" ;;
  users/go/*) echo "go/only" ;;
  repos/old/star) echo "new/star" ;;
  repos/old/lib) echo "Example/Lib" ;;
  repos/missing/repo) echo "HTTP 404" >&2; exit 1 ;;
  repos/*) echo "$2" | cut -d/ -f2- ;;
  *) exit 1 ;;
esac
`,
  );
  await write(
    "bin/curl",
    `#!/bin/sh
for url do :; done
echo "$url" >> "$LOG"
case "$url" in
  */first/*) echo '{"repository":"github:old/lib"}' ;;
  */@foo%2Fsecond/*) echo '{"repository":{"url":"git+https://github.com/other/pkg.git#tag"}}' ;;
  *) echo '{}' ;;
esac
`,
  );
  const read = (name: string) => fs.readFile(path.join(root, name), "utf8");
  const source = fileURLToPath(new URL("./extract-deps.ts", import.meta.url));
  const execute = (
    script = source,
    args = [root],
    cwd = path.join(root, "bin"),
  ) =>
    run(process.execPath, [script, ...args], {
      cwd,
      env: {
        ...process.env,
        PATH: path.join(root, "bin") + path.delimiter + process.env.PATH,
        JS_STAR_USER: "js",
        GO_STAR_USER: "go",
        LOG: path.join(root, "requests"),
      },
    });
  return { root, source, read, write, execute };
}

test("aliases, redirects, four JS fields, local paths and shared lookups", async (t) => {
  const { write, read, execute } = await fixture(t);
  await write(
    "a/package.json",
    JSON.stringify({
      dependencies: {
        alias: "npm:first@^1",
        local: "file:../lib",
        starred: "github:old/star",
      },
      devDependencies: { first: "^1", sibling: "example/lib#main" },
      peerDependencies: { first: "^1 || ^2" },
      optionalDependencies: { unknown: "*" },
    }),
  );
  await write(
    "b/package.json",
    JSON.stringify({
      dependencies: { alias: "npm:@foo/second@^2", first: "~2" },
    }),
  );
  await write(
    "lib/package.json",
    JSON.stringify({
      name: "local",
      repository: "git@github.com:owner/lib.git",
    }),
  );
  await write("node_modules/excluded/package.json", "invalid");
  await write("dist/package.json", "invalid");
  await write("a/go.mod", "module a\nrequire github.com/old/lib v1.0.0\n");
  await execute();
  const js = await read("js-deps.md");
  assert.match(js, /3 package.json · 6 packages · 1 starred · 3 unstarred/);
  assert.equal(js.match(/https:\/\/github.com\/Example\/Lib/gi)?.length, 1);
  assert.equal(js.match(/\x60first\x60/g)?.length, 1);
  assert.match(
    js,
    /devDependencies, peerDependencies.*a\/package.json.*b\/package.json/,
  );
  assert.match(js, /other\/pkg.*@foo\/second/);
  assert.match(js, /owner\/lib.*local/);
  assert.match(js, /Unresolved[\s\S]*unknown/);
  assert.doesNotMatch(js, /old\/star|new\/star/);
  const requests = await read("requests");
  assert.equal(requests.match(/repos\/old\/lib/g)?.length, 1);
  assert.equal(requests.match(/first\/latest/g)?.length, 1);
});

test("Go local replacements, pinned versions and workspace overrides", async (t) => {
  const { write, read, execute } = await fixture(t);
  await write(
    "go.work",
    "go 1.22\nuse (\n ./a\n ./b\n)\nreplace github.com/o/old => github.com/o/fork v1.2.3\n",
  );
  await write(
    "a/go.mod",
    `module github.com/o/a
require (
  "github.com/o/local" v1.0.0
  github.com/o/old v1.0.0
  github.com/o/indirect v1.0.0 // indirect
  github.com/o/b v1.0.0
)
replace github.com/o/local => "../local path"
replace github.com/o/old => ../ignored
`,
  );
  await write(
    "b/go.mod",
    `module github.com/o/b
require github.com/o/local v1.1.0
replace github.com/o/local v1.0.0 => ../local
require github.com/o/fork/v2 v2.0.0
require github.com/old/star v1.0.0
`,
  );
  await write("vendor/go.mod", "invalid");
  await execute();
  const go = await read("go-deps.md");
  assert.match(
    go,
    /2 go.mod · 4 external direct modules · 0 starred · 3 unstarred/,
  );
  assert.match(go, /o\/local.*v1.1.0.*b\/go.mod/);
  assert.match(go, /o\/fork.*v1.2.3.*a\/go.mod/);
  assert.equal(go.match(/https:\/\/github.com\/o\/fork/g)?.length, 1);
  assert.match(go, /o\/fork\/v2/);
  assert.match(go, /new\/star/);
  assert.doesNotMatch(go, /indirect|o\/b\x60/);
});

test("workspace names are scoped and unavailable repositories stay visible", async (t) => {
  const { write, read, execute } = await fixture(t);
  for (const project of ["one", "two"]) {
    await write(
      project + "/lib/package.json",
      JSON.stringify({ name: "lib", repository: project + "/lib" }),
    );
    await write(
      project + "/app/package.json",
      JSON.stringify({ dependencies: { lib: "workspace:*" } }),
    );
  }
  await write(
    "package.json",
    JSON.stringify({ dependencies: { missing: "github:missing/repo" } }),
  );
  await execute();
  const js = await read("js-deps.md");
  assert.match(js, /one\/lib.*one\/app/);
  assert.match(js, /two\/lib.*two\/app/);
  assert.match(js, /2 unstarred/);
  assert.match(js, /Unresolved[\s\S]*missing\/repo/);
});

test("invalid manifests cannot silently replace previous reports", async (t) => {
  const { write, read, execute } = await fixture(t);
  await write("broken/package.json", "{");
  await write("js-deps.md", "previous");
  await assert.rejects(execute(), /broken\/package.json/);
  assert.equal(await read("js-deps.md"), "previous");
});

test("defaults to the checkout root from source and compiled layouts", async (t) => {
  const { root, source, write, read, execute } = await fixture(t);
  await write("package.json", '{"type":"module"}');
  await write(".tanstack/package.json", "invalid generated manifest");
  const script = await fs.readFile(source, "utf8");
  for (const file of [
    "scripts/utils/extract-deps.ts",
    "dist/scripts/utils/extract-deps.ts",
  ]) {
    await write(file, script);
    const result = await execute(path.join(root, file), []);
    assert.match(result.stdout, /npm: 1 manifests/);
  }
  assert.match(await read("js-deps.md"), /1 package.json/);
});

test("star differences are per account and include all repository languages", async (t) => {
  const { write, read, execute } = await fixture(t);
  await write(
    "bin/gh",
    `#!/bin/sh
case "$2" in
  users/js/*) printf '%s\\n' z/docs NEW/star a/Rust A/rust ;;
  users/go/*) printf '%s\\n' new/star O/Indirect o/original o/fork modernc-org/sqlite ;;
  repos/old/star) echo new/star ;;
  *) exit 1 ;;
esac
`,
  );
  await write(
    "bin/curl",
    `#!/bin/sh
echo '{"Origin":{"URL":"https://gitlab.com/cznic/sqlite.git"}}'
`,
  );
  await write("package.json", '{"devDependencies":{"dep":"github:old/star"}}');
  await write(
    "go.mod",
    `module example
require (
  github.com/o/indirect/v2 v2.0.0 // indirect
  github.com/o/original v1.0.0
  modernc.org/sqlite v1.0.0
)
replace github.com/o/original => github.com/o/fork v1.0.0
`,
  );
  await execute();
  const js = await read("js-deps.md");
  assert.match(js, /2 starred but absent from package\.json/);
  assert.deepEqual(
    js.split("\n").filter((line) => line.startsWith("- ")),
    [
      "- [A/rust](https://github.com/A/rust)",
      "- [z/docs](https://github.com/z/docs)",
    ],
  );
  const go = await read("go-deps.md");
  assert.match(go, /1 starred but absent from go\.mod/);
  assert.deepEqual(
    go.split("\n").filter((line) => line.startsWith("- ")),
    ["- [new/star](https://github.com/new/star)"],
  );
});
