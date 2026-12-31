#!/usr/bin/env node
/** Run with node, tsx or bun: extract-deps.ts [root]. Requires git, gh, curl and Go for Go manifests. */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";

const run = promisify(execFile);
const [rootArg, ...extraArgs] = process.argv.slice(2);
const usage = "Usage: extract-deps.ts [root] (default: this repository)";
if (rootArg === "--help" || rootArg === "-h") {
  console.log(usage);
  process.exit(0);
}
if (extraArgs.length || rootArg?.startsWith("-")) {
  console.error(usage);
  process.exit(2);
}
const sourceRoot = path.resolve(import.meta.dirname, "../..");
const ROOT = rootArg
  ? path.resolve(rootArg)
  : path.basename(sourceRoot) === "dist" &&
      existsSync(path.join(sourceRoot, "../package.json"))
    ? path.dirname(sourceRoot)
    : sourceRoot;
const JS_USER = process.env.JS_STAR_USER || "hangtiancheng";
const GO_USER = process.env.GO_STAR_USER || "yukino-js";
const JS_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const;
const SKIP = new Set([
  ".git",
  "node_modules",
  ".pnpm-store",
  "dist",
  ".source",
  ".tanstack",
]);
const JS_SKIP = new Set(["out", ".output", "generated", "volumes"]);
const MIRRORS = new Map([
  ["https://gitlab.com/cznic/sqlite", "modernc-org/sqlite"],
]);

type Field = (typeof JS_FIELDS)[number];
type UrlField = string | { url?: string };
interface Metadata {
  name?: string;
  version?: string;
  repository?: UrlField;
  homepage?: string;
  bugs?: UrlField;
}
type Package = Metadata & Partial<Record<Field, Record<string, string>>>;
interface Manifest {
  file: string;
  pkg: Package;
}
type ModuleRef = { Path: string; Version?: string };
type Requirement = { Path: string; Version: string; Indirect?: boolean };
type Replacement = { Old: ModuleRef; New: ModuleRef };
interface GoFile {
  Module?: ModuleRef;
  Require?: Requirement[];
  Replace?: Replacement[];
  Use?: { DiskPath: string }[];
}
type Source = { repo?: string; origin?: string };
interface Declaration {
  file: string;
  name: string;
  spec: string;
  field?: Field;
}
type Dependency = Declaration & Source;
type Stars = Map<string, string>;
interface Usage {
  name: string;
  specs: Set<string>;
  fields: Set<Field>;
  files: Set<string>;
}

function getOrCreate<K, V>(map: Map<K, V>, key: K, create: () => V): V {
  let value = map.get(key);
  if (value === undefined) {
    value = create();
    map.set(key, value);
  }
  return value;
}

/** Cache the promise so concurrent lookups for the same key share one request. */
function memoize<T>(lookup: (key: string) => Promise<T>) {
  const cache = new Map<string, Promise<T>>();
  return (key: string) => getOrCreate(cache, key, () => lookup(key));
}

/** Bound simultaneous I/O while keeping results in input order. */
async function parallel<T, U>(
  items: readonly T[],
  limit: number,
  map: (item: T) => Promise<U>,
): Promise<U[]> {
  const results: U[] = [];
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await map(items[i]);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(items.length, limit) }, worker),
  );
  return results;
}

/** Visit each directory once, preserving separate Go and JS exclusions. Never follow directory symlinks. */
async function discover() {
  const js: string[] = [],
    go: string[] = [],
    work: string[] = [];
  let level = [{ dir: ROOT, scanJs: true, scanGo: true }];
  while (level.length) {
    const next: typeof level = [];
    await parallel(level, 32, async ({ dir, scanJs, scanGo }) => {
      for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const { name } = entry;
        const file = path.join(dir, name);
        if (entry.isDirectory()) {
          if (SKIP.has(name)) continue;
          const includeJs = scanJs && !JS_SKIP.has(name);
          const includeGo = scanGo && name !== "vendor";
          if (includeJs || includeGo)
            next.push({ dir: file, scanJs: includeJs, scanGo: includeGo });
        } else if (entry.isFile() || entry.isSymbolicLink()) {
          if (scanJs && name === "package.json") js.push(file);
          if (scanGo && name === "go.mod") go.push(file);
          if (scanGo && name === "go.work") work.push(file);
        }
      }
    });
    level = next;
  }
  return { js: js.sort(), go: go.sort(), work: work.sort() };
}

async function retry<T>(task: (attempt: number) => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await task(i);
    } catch (error) {
      if (
        i >= 3 ||
        /(?:HTTP |error: )(?:400|401|403|404|422)|ENOENT/.test(String(error))
      )
        throw error;
      await sleep(400 * 2 ** i);
    }
  }
}

const proxies = [
  ...new Set(
    [
      process.env.ALL_PROXY,
      process.env.HTTPS_PROXY,
      process.env.HTTP_PROXY,
    ].flatMap((url) =>
      url ? [url.replace(/^socks5:\/\//i, "socks5h://")] : [],
    ),
  ),
];

async function fetchJson<T>(url: string): Promise<T | undefined> {
  try {
    return await retry(async (attempt) => {
      const args = ["-fsSL", "--max-time", "18", "--proto", "=https"];
      if (proxies.length)
        args.push("--proxy", proxies[attempt % proxies.length]);
      const { stdout } = await run("curl", [...args, url], {
        maxBuffer: 16 * 1024 * 1024,
      });
      return JSON.parse(stdout) as T;
    });
  } catch {
    // Avoid logging curl arguments, which may contain proxy credentials.
    console.warn("Metadata unavailable:", url);
    return undefined;
  }
}

async function github(
  endpoint: string,
  jq: string,
  paginate = false,
): Promise<string> {
  const args = ["api", endpoint, "--jq", jq];
  if (paginate) args.push("--paginate");
  return retry(async () => {
    const { stdout } = await run("gh", args, {
      timeout: 90000,
      maxBuffer: 64 * 1024 * 1024,
    });
    return stdout.trim();
  });
}

const getStars = memoize(async (login): Promise<Stars> => {
  const names = await github(
    `users/${encodeURIComponent(login)}/starred?per_page=100`,
    ".[].full_name",
    true,
  );
  const stars: Stars = new Map();
  for (const name of names.split(/\r?\n/)) {
    if (name) stars.set(name.toLowerCase(), name);
  }
  return stars;
});

/** Accept GitHub URLs, SSH remotes, npm shorthands and module subpaths. */
function repoName(raw?: string): string | undefined {
  const value = raw?.trim().split(/[?#]/)[0];
  if (!value) return;
  const match = value.match(
    /^(?:(?:[\w+.-]+:\/\/)?(?:[^/@\s]+@)?(?:www\.)?github\.com[:/]|github:)([\w.-]+\/[\w.-]+)(?:\/|$)/i,
  );
  const repo =
    match?.[1] ?? (/^[\w.-]+\/[\w.-]+$/.test(value) ? value : undefined);
  return repo?.replace(/\.git$/i, "");
}

function urlOf(value?: UrlField) {
  return typeof value === "string" ? value : value?.url;
}

function packageSource(pkg?: Metadata): Source {
  const url = urlOf(pkg?.repository);
  const repo = repoName(url);
  if (repo) return { repo };
  if (url) return { origin: url.replace(/^git\+/, "").replace(/\.git$/, "") };
  return { repo: repoName(pkg?.homepage) ?? repoName(urlOf(pkg?.bugs)) };
}

async function readPackage(file: string): Promise<Package> {
  const text = await fs.readFile(file, "utf8");
  try {
    const pkg: unknown = JSON.parse(text.replace(/^\uFEFF/, ""));
    if (!pkg || typeof pkg !== "object" || Array.isArray(pkg))
      throw new Error("Expected an object");
    return pkg as Package;
  } catch (error) {
    throw new Error(`${file}: ${error}`);
  }
}

const gitRepo = memoize(async (dir) => {
  try {
    const { stdout } = await run("git", [
      "-C",
      dir,
      "remote",
      "get-url",
      "origin",
    ]);
    return repoName(stdout);
  } catch {
    return undefined;
  }
});

const installed = memoize(async (file) => {
  try {
    return await readPackage(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT")
      console.warn(String(error));
    return undefined;
  }
});

const registry = memoize(async (key) => {
  const pkg = await fetchJson<Metadata>(`https://registry.npmjs.org/${key}`);
  return packageSource(pkg);
});

function ancestors(dir: string): string[] {
  const dirs = [dir];
  while (dir !== ROOT && dir !== path.dirname(dir)) {
    dir = path.dirname(dir);
    dirs.push(dir);
  }
  return dirs;
}

function declarationsOf({ file, pkg }: Manifest): Declaration[] {
  const declarations: Declaration[] = [];
  for (const field of JS_FIELDS) {
    const entries = pkg[field];
    if (entries === undefined) continue;
    if (!entries || typeof entries !== "object" || Array.isArray(entries))
      throw new Error(`${file}: invalid ${field}`);
    for (const [name, spec] of Object.entries(entries)) {
      if (typeof spec !== "string")
        throw new Error(`${file}: invalid ${field}.${name}`);
      declarations.push({ file, field, name, spec: spec.trim() });
    }
  }
  return declarations;
}

/** Resolve an alias before grouping. Keep its declared name in the version column. */
function asTarget(item: Declaration, name: string): Declaration {
  return name === item.name
    ? item
    : { ...item, name, spec: `${item.name} → ${item.spec}` };
}

async function extractJs(files: string[]): Promise<Dependency[]> {
  const manifests = await parallel(files, 24, async (file) => ({
    file,
    pkg: await readPackage(file),
  }));
  const byDir = new Map(
    manifests.map((item) => [path.dirname(item.file), item]),
  );
  const byName = new Map<string, Manifest[]>();
  for (const item of manifests) {
    if (item.pkg.name) getOrCreate(byName, item.pkg.name, () => []).push(item);
  }

  // Prefer the nearest unambiguous match when multiple projects use the same package name.
  function localPackage(name: string, dirs: string[]): Manifest | undefined {
    const candidates = byName.get(name) ?? [];
    for (const dir of dirs) {
      const matches = candidates.filter((item) =>
        item.file.startsWith(dir + path.sep),
      );
      if (matches.length) return matches.length === 1 ? matches[0] : undefined;
    }
  }

  return parallel(
    manifests.flatMap(declarationsOf),
    16,
    async (item): Promise<Dependency> => {
      const { file, name, spec } = item;
      const dir = path.dirname(file);
      const dirs = ancestors(dir);
      const alias = spec.match(/^npm:((?:@[^/@]+\/)?[\w.-]+)(?:@(.*))?$/);
      const target = alias?.[1] ?? name;
      const localPath = spec.replace(/^(?:file|link|portal|workspace):/, "");
      const byPath =
        /^(?:file|link|portal):/.test(spec) ||
        /^(?:\.{1,2}\/|\/)/.test(localPath);
      if (byPath || spec.startsWith("workspace:")) {
        const workspaceName =
          localPath.match(/^((?:@[^/@]+\/)?[\w.-]+)@/)?.[1] ?? name;
        const local = byPath
          ? byDir.get(path.resolve(dir, localPath))
          : localPackage(workspaceName, dirs);
        if (!local) return asTarget(item, workspaceName);
        const repo = await gitRepo(path.dirname(local.file));
        return {
          ...asTarget(item, local.pkg.name || workspaceName),
          ...(repo ? { repo } : packageSource(local.pkg)),
        };
      }
      const repo = repoName(spec);
      if (repo) return { ...item, repo };
      if (/^(?:git(?:\+\w+)?|https?|gitlab|bitbucket):/.test(spec))
        return { ...item, origin: spec };

      const dep = asTarget(item, target);
      const validName = /^(?:@[\w.-]+\/)?[\w-][\w.-]*$/;
      if (!validName.test(name) || !validName.test(target)) return dep;
      const range = alias?.[2] ?? spec;
      const exact = /^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(range)
        ? range
        : undefined;
      for (const parent of dirs) {
        const pkg = await installed(
          path.join(parent, "node_modules", name, "package.json"),
        );
        if (!pkg) continue;
        if (pkg.name === target && (!exact || pkg.version === exact)) {
          const source = packageSource(pkg);
          if (source.repo || source.origin) return { ...dep, ...source };
        }
        break;
      }
      const source = await registry(
        `${target.replace("/", "%2F")}/${exact ?? "latest"}`,
      );
      if (source.repo || source.origin) return { ...dep, ...source };
      if (target.startsWith("@types/"))
        return { ...dep, repo: "DefinitelyTyped/DefinitelyTyped" };
      const local = localPackage(target, dirs);
      return {
        ...dep,
        repo: local && (await gitRepo(path.dirname(local.file))),
      };
    },
  );
}

/** Parse Go syntax without modifying manifests or downloading the dependency graph. */
async function readGo(file: string): Promise<GoFile> {
  const kind = path.basename(file) === "go.work" ? "work" : "mod";
  const { stdout } = await run("go", [kind, "edit", "-json", file], {
    env: { ...process.env, GOTOOLCHAIN: "local", GOWORK: "off", GOFLAGS: "" },
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}

function replacement(
  rules: Replacement[] | undefined,
  req: Requirement,
): ModuleRef | undefined {
  const matches = rules?.filter((rule) => rule.Old.Path === req.Path);
  return (
    matches?.find((rule) => rule.Old.Version === req.Version) ??
    matches?.find((rule) => !rule.Old.Version)
  )?.New;
}

function escapeGo(value: string) {
  return value.replace(/[A-Z]/g, (c) => "!" + c.toLowerCase());
}

async function goSource(name: string, version?: string): Promise<Source> {
  if (name.startsWith("github.com/")) return { repo: repoName(name) };
  if (name === "gopkg.in/yaml.v3") return { repo: "go-yaml/yaml" };
  if (name.startsWith("golang.org/x/"))
    return { repo: "golang/" + name.split("/")[2] };
  if (!version) return {};
  const url = `https://proxy.golang.org/${escapeGo(name)}/@v/${escapeGo(version)}.info`;
  const info = await fetchJson<{ Origin?: { URL?: string } }>(url);
  const origin = info?.Origin?.URL?.split("#")[0].replace(/\.git$/, "");
  const repo = repoName(origin);
  if (repo) return { repo };
  const google = origin?.match(/^https?:\/\/go\.googlesource\.com\/([^/]+)/);
  if (google)
    return {
      repo:
        google[1] === "protobuf"
          ? "protocolbuffers/protobuf-go"
          : "golang/" + google[1],
    };
  return { origin };
}

async function extractGo(files: string[], workFiles: string[]) {
  const parsed = await parallel([...files, ...workFiles], 8, readGo);
  const modules = new Map(
    files.map((file, i) => [path.dirname(file), parsed[i]]),
  );
  const workspaces = new Map(
    workFiles.map((file, i) => {
      const work = parsed[files.length + i];
      const dir = path.dirname(file);
      const members = new Set(
        work.Use?.map((item) => path.resolve(dir, item.DiskPath)),
      );
      const names = new Set(
        [...members].map((member) => modules.get(member)?.Module?.Path),
      );
      return [dir, { work, members, names }];
    }),
  );

  const targets = new Map<
    string,
    { name: string; version: string; uses: Declaration[] }
  >();
  // These references count for star comparisons only, not direct usage.
  const references = new Map<string, string | undefined>();
  for (const [dir, mod] of modules) {
    if (mod.Module && !references.has(mod.Module.Path))
      references.set(mod.Module.Path, undefined);
    for (const { Old, New } of mod.Replace ?? []) {
      if (!references.has(Old.Path)) references.set(Old.Path, Old.Version);
      if (New.Version) references.set(New.Path, New.Version);
    }
    const file = path.join(dir, "go.mod");
    const nearest = ancestors(dir)
      .map((parent) => workspaces.get(parent))
      .find(Boolean);
    const workspace = nearest?.members.has(dir) ? nearest : undefined;
    for (const req of mod.Require ?? []) {
      references.set(req.Path, req.Version);
      if (req.Indirect) continue;
      const override =
        replacement(workspace?.work.Replace, req) ??
        replacement(mod.Replace, req);
      const target = override ?? req;
      // Only a matching local replace or a member of this workspace is internal.
      if (
        !target.Version ||
        workspace?.names.has(target.Path) ||
        target.Path === mod.Module?.Path
      )
        continue;
      const name = target.Path;
      const version = target.Version;
      const key = `${name}@${version}`;
      const entry = getOrCreate(targets, key, () => ({
        name,
        version,
        uses: [],
      }));
      const spec = override
        ? `${req.Path}@${req.Version} → ${version}`
        : version;
      entry.uses.push({ file, name, spec });
    }
  }
  for (const { name } of targets.values()) references.delete(name);
  const additional = await parallel([...references], 10, ([name, version]) =>
    goSource(name, version),
  );
  const resolved = await parallel(
    [...targets.values()],
    10,
    async ({ name, version, uses }) => {
      const source = await goSource(name, version);
      return uses.map((use) => ({ ...use, ...source }));
    },
  );
  return { deps: resolved.flat(), additional };
}

/** Resolve redirects once across both accounts. Star checks remain account-specific. */
async function canonicalNames(deps: Source[], accounts: Stars[]) {
  const known = new Map(accounts.flatMap((stars) => [...stars]));
  const pending = new Map<string, string>();
  for (const { repo, origin } of deps) {
    const name = repo ?? (origin && MIRRORS.get(origin));
    if (name && !known.has(name.toLowerCase()))
      pending.set(name.toLowerCase(), name);
  }
  const results = await parallel([...pending], 6, async ([key, name]) => {
    try {
      const canonical = await github(`repos/${name}`, ".full_name");
      if (!repoName(canonical))
        throw new Error(`Invalid GitHub response for ${name}`);
      return { key, canonical };
    } catch (error) {
      if (!/HTTP 404/.test(String(error))) throw error;
      console.warn("Repository unavailable:", name);
    }
  });
  for (const result of results) {
    if (!result) continue;
    known.set(result.key, result.canonical);
    known.set(result.canonical.toLowerCase(), result.canonical);
  }
  return known;
}

function cell(value: string) {
  return value.replace(/\|/g, "\\|").replace(/[\r\n]+/g, " ");
}

function link(name: string) {
  return `[${name}](https://github.com/${name})`;
}

type Groups = Map<string, Map<string, Usage>>;

function report(
  kind: "Go" | "npm",
  user: string,
  fileCount: number,
  deps: Dependency[],
  starred: Stars,
  canonical: Map<string, string>,
  additional: Source[] = [],
): string {
  const js = kind === "npm";
  const matched = new Set<string>();
  const unstarred: Groups = new Map();
  const other: Groups = new Map();
  const unresolved: Groups = new Map();
  const names = new Set<string>();
  for (const dep of deps) {
    names.add(dep.name);
    const repo = dep.repo && canonical.get(dep.repo.toLowerCase());
    if (repo && starred.has(repo.toLowerCase())) {
      matched.add(repo.toLowerCase());
      continue;
    }
    const groups = repo ? unstarred : dep.origin ? other : unresolved;
    const key =
      repo?.toLowerCase() || dep.origin || dep.repo?.toLowerCase() || "";
    const group = getOrCreate(groups, key, () => new Map<string, Usage>());
    const usage = getOrCreate(group, dep.name, () => ({
      name: dep.name,
      specs: new Set(),
      fields: new Set(),
      files: new Set(),
    }));
    usage.specs.add(dep.spec);
    if (dep.field) usage.fields.add(dep.field);
    usage.files.add(path.relative(ROOT, dep.file).split(path.sep).join("/"));
  }

  const absent = new Map(starred);
  for (const { repo, origin } of [...deps, ...additional]) {
    const name = repo ?? (origin && MIRRORS.get(origin));
    if (!name) continue;
    const resolved = canonical.get(name.toLowerCase()) ?? name;
    absent.delete(resolved.toLowerCase());
  }
  const manifest = js ? "package.json" : "go.mod";
  const lines = [
    `# ${kind} · @${user}`,
    "",
    `${fileCount} ${manifest} · ${names.size} ${js ? "packages" : "external direct modules"} · ${matched.size} starred · ${unstarred.size} unstarred · ${absent.size} starred but absent from ${manifest}`,
  ];
  const sections = [
    { title: "Unstarred", sources: unstarred },
    { title: "Other sources", sources: other },
    { title: "Unresolved", sources: unresolved },
  ];
  for (const { title, sources } of sections) {
    if (!sources.size) continue;
    lines.push(
      "",
      `## ${title}`,
      "",
      js
        ? "| Repository | Package | Spec | Type | File |"
        : "| Repository | Module | Version | File |",
      js ? "| --- | --- | --- | --- | --- |" : "| --- | --- | --- | --- |",
    );
    const sorted = [...sources].sort(([a], [b]) =>
      a.toLowerCase().localeCompare(b.toLowerCase()),
    );
    for (const [key, packages] of sorted) {
      let label =
        sources === other
          ? cell(key)
          : key
            ? link(canonical.get(key) ?? key)
            : "—";
      const mirror = MIRRORS.get(key);
      if (mirror) {
        const name = canonical.get(mirror.toLowerCase());
        const status = !name
          ? "?"
          : starred.has(name.toLowerCase())
            ? "★"
            : "☆";
        label += `<br>${link(name ?? mirror)} ${status}`;
      }
      const entries = [...packages.values()].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      for (const entry of entries) {
        const specs = [...entry.specs].sort().map(cell).join("<br>");
        const types = JS_FIELDS.filter((field) => entry.fields.has(field)).join(
          ", ",
        );
        const files = [...entry.files]
          .sort()
          .map((file) => `\`${cell(file)}\``)
          .join("<br>");
        lines.push(
          `| ${label} | \`${cell(entry.name)}\` | ${specs} |${js ? " " + types + " |" : ""} ${files} |`,
        );
        label = "";
      }
    }
  }
  if (absent.size) {
    lines.push("", `## Starred but absent from ${manifest}`, "");
    for (const [, name] of [...absent].sort(([a], [b]) => a.localeCompare(b)))
      lines.push(`- ${link(name)}`);
  }
  return lines.join("\n") + "\n";
}

async function main() {
  const files = await discover();
  const [js, go, jsStars, goStars] = await Promise.all([
    extractJs(files.js),
    extractGo(files.go, files.work),
    getStars(JS_USER),
    getStars(GO_USER),
  ]);
  const canonical = await canonicalNames(
    [...js, ...go.deps, ...go.additional],
    [jsStars, goStars],
  );
  const jsReport = report(
    "npm",
    JS_USER,
    files.js.length,
    js,
    jsStars,
    canonical,
  );
  const goReport = report(
    "Go",
    GO_USER,
    files.go.length,
    go.deps,
    goStars,
    canonical,
    go.additional,
  );
  await Promise.all([
    fs.writeFile(path.join(ROOT, "js-deps.md"), jsReport),
    fs.writeFile(path.join(ROOT, "go-deps.md"), goReport),
  ]);
  console.log(`npm: ${files.js.length} manifests, ${js.length} declarations`);
  console.log(
    `Go: ${files.go.length} manifests, ${go.deps.length} external direct requirements`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
