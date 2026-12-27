# Capability Profiler 0.4.1

The directory rejected 0.3.0 as skills-only. This candidate offers independent online practice and optional local profiling. Confirm eligibility with the directory team.

## Repeatable checks

Run from the repository root with Node 22+, Python and SQLite.

```sh
bash plugins/codex-capability-profiler/skills/codex-capability-profiler/scripts/smoke-test.sh
(cd practice-server && npm ci && npm test)
python3 tools/build-profiler-release.py --out /your/release-output
```

Extract the ZIP into an empty directory and rerun its smoke script. Use only the bundled sample in demos. Verify four offline exercises, answer disclosure and the thread log at 390 and 1440 pixels with no HTTP requests. Check the [live MCP service and review prompts](../../practice-server/README.md).

The default submission ZIP uses Codex format only. For desktop installs use the marketplace or build with --desktop in a different output directory. Desktop Codex reads portable mcp.json and rejects per-server extensions. The source tree also includes portable metadata. The generic Agent Plugins 1.0.0 MCP schema disallows the per-server extensions required for OpenAI submission. Do not strip authentication metadata from the Codex ZIP.

## Directory review still required

- Check existing drafts before starting a submission. Use the ZIP containing .mcp.json.
- Verify the endpoint domain with the portal token and scan both tools.
- Review hosting disclosure, support and terms links. Confirm publisher details and availability.
- Run the eight reviewer prompts in the host. Record the remote practice exercise, retry and offline report separately from private history.
- Complete the portal review and publish after acceptance.
