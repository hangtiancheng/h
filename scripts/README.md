# Utility scripts

Run these commands from the repository root with Node.js 24 or newer.

## Generate ns-3 fixtures with `utils/mock.ts`

Preview fixture generation with a fixed seed.

```sh
node scripts/utils/mock.ts --seed 42
```

Add `--apply` to write the files to `logs/` under the current working directory. Use `--output DIR` to choose another directory.

```sh
node scripts/utils/mock.ts --seed 42 --apply --output ./mock-logs
```

The script looks for a neighboring `ns3.40` checkout. If yours is elsewhere, pass `--ns3-root DIR` or set `NS3_ROOT`.

## Scan dependencies with `utils/extract-deps.ts`

Make sure `git`, `gh`, and `curl` are available and that `gh` has GitHub API access. Go manifests also require `go`.

Run without arguments to scan this checkout, or pass a directory to scan another project.

```sh
node scripts/utils/extract-deps.ts
node scripts/utils/extract-deps.ts ../ns3.40
```

The script writes or replaces `js-deps.md` and `go-deps.md` in the scan directory. Set `JS_STAR_USER` or `GO_STAR_USER` to change whose GitHub stars the reports use.
