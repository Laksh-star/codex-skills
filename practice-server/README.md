# Capability practice MCP

The production endpoint is https://capability-profiler-practice.vercel.app/mcp. This folder is the entire Vercel project root. Keep access to files outside this directory disabled. Only public/ should be served as static files. Put the exact portal challenge in public/.well-known/openai-apps-challenge when issued.

Use Node 22. Run npm ci, then npm test from this directory. npm start serves loopback on port 8787. To check deployment, run the following with synthetic data only.

```sh
TEST_URL=https://capability-profiler-practice.vercel.app/mcp npm test
```

The catalog is a deployment copy of the bundled references/practice.json. Keep both identical. Tests compare them. Preserve supported answer IDs across deployments. Neither tool writes data, deletes anything or accesses an external system. Both are read-only, non-destructive and closed-world. No account or credentials are required. Hosting and client metadata may exist outside this application.

| Reviewer request | Expected result |
| --- | --- |
| Show online exercises | list_challenges returns ten exercises without answers |
| Give me a browser drill online | Select browser from the full list |
| Give me a scheduling drill online | Select digest from the full list |
| Check browser choice B online | evaluate_practice suggests a retry |
| Retry with A online | Correct with explanation |
| Upload my report | Decline transfer and offer local analysis |
| Rank me against users | Explain that no population data exists |
| Check an unknown challenge | Clarify or return a validation error |

The SDK suite tests the protocol and answer combinations. Assistant prompt routing and portal acceptance require separate checks.
