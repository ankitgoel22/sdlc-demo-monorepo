#!/usr/bin/env node
// Works out which projects a change affects, using Nx's project graph.
//
//   node tools/affected.js <base> [head]            -> Markdown summary with a Mermaid graph
//   node tools/affected.js <base> [head] --services -> JSON array of affected deployable services
//
// A base of "ALL" (e.g. first push) treats every project as affected.
const { execSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const args = process.argv.slice(2);
const servicesOnly = args.includes("--services");
const [base = "origin/main", head = "HEAD"] = args.filter((a) => !a.startsWith("--"));

const env = { ...process.env, NX_NO_CLOUD: "true", NX_DAEMON: "false" };
const nx = (cmd) => execSync(`npx nx ${cmd}`, { env, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

const graphFile = path.join(os.tmpdir(), `nx-graph-${process.pid}.json`);
nx(`graph --file=${graphFile}`);
const { nodes, dependencies } = JSON.parse(fs.readFileSync(graphFile, "utf8")).graph;

const all = Object.keys(nodes);
const affected = base === "ALL" ? all : JSON.parse(nx(`show projects --affected --base=${base} --head=${head} --json`));
const isService = (name) => nodes[name].data.root.startsWith("services/");
const affectedServices = affected.filter(isService).map((n) => nodes[n].data.root.split("/")[1]);

if (servicesOnly) {
  process.stdout.write(JSON.stringify(affectedServices));
  process.exit(0);
}

// Markdown + Mermaid summary (GitHub renders Mermaid in job summaries)
const id = (name) => name.replace(/[^a-zA-Z0-9]/g, "_");
const lines = ["## 🧭 Affected projects", "", `Compared \`${head}\` against \`${base}\`.`, "", "```mermaid", "graph LR"];
for (const name of all) lines.push(`  ${id(name)}["${name}<br/><small>${nodes[name].data.root}</small>"]`);
for (const [src, deps] of Object.entries(dependencies)) {
  for (const d of deps) lines.push(`  ${id(src)} -->|depends on| ${id(d.target)}`);
}
lines.push("  classDef hit fill:#fde68a,stroke:#b45309,color:#111;");
lines.push("  classDef skip fill:#e5e7eb,stroke:#9ca3af,color:#6b7280;");
for (const name of all) lines.push(`  class ${id(name)} ${affected.includes(name) ? "hit" : "skip"};`);
lines.push("```", "", "| Project | Type | Affected | Action |", "|---|---|---|---|");
for (const name of all) {
  const hit = affected.includes(name);
  const type = isService(name) ? "service" : "library";
  const action = !hit ? "⏭ skipped" : isService(name) ? "✅ lint, test, build, deploy" : "✅ lint, test";
  lines.push(`| \`${name}\` | ${type} | ${hit ? "**yes**" : "no"} | ${action} |`);
}
lines.push("", `**Services to build/deploy:** ${affectedServices.length ? affectedServices.map((s) => `\`${s}\``).join(", ") : "none"}`);
console.log(lines.join("\n"));
