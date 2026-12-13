export default async function workflow(host) {
  const evidenceSchema = {
    type: "object",
    required: ["complete", "evidence", "unresolved"],
    properties: {
      complete: { type: "boolean" },
      evidence: { type: "array", items: { type: "string" } },
      unresolved: { type: "array", items: { type: "string" } }
    }
  };
  const notesFor = (result, scope) => typeof result?.notes === "string" && result.notes.trim() ? [{ source: scope, ref: result.ref, value: result.notes }] : [];
  const synthesisNotes = [];
  const recordSpill = (result, scope) => {
    if (result?.data_spilled_for_size !== true) return false;
    synthesisNotes.push(scope + ": large submission retained at " + result.ref);
    return !result.error_kind;
  };
  const compact = (result, scope, missing) => {
    const spilled = recordSpill(result, scope);
    const failed = result === null || result.error_kind;
    const data = !failed && result.data && typeof result.data === "object" ? result.data : null;
    const evidence = !failed && Array.isArray(data?.evidence) ? data.evidence.filter(Boolean) : [];
    const declared = !failed && Array.isArray(data?.unresolved) ? data.unresolved.filter(Boolean) : [];
    const complete = data?.complete === true && evidence.length > 0 && declared.length === 0;
    return { scope, ref: result?.ref ?? null, complete, evidence, notes: notesFor(result, scope), unresolved: complete ? [] : (spilled ? (missing ? [missing] : []) : (declared.length ? declared : [missing ?? (scope + ": missing complete evidence result")])) };
  };
  host.phase("Implement open TODOs");
  const reports = await host.parallel([
    { label: "buildffa-stubs", isolation: true, schema: evidenceSchema, input: "BuildFFA Java TODO stubs. Inspect then minimally fix these real files (open each body before editing): projects/minecraft-plugins-&-server-systems-buildffa-revamp/Private - BuildFFA/src/net/bote/bffa/commands/CMD_bffa.java (lines 15,21), CMD_build.java (18,24), CMD_setheight.java (16,22), CMD_setmap.java (24), CMD_setspawn.java (16,22), CMD_setvillager.java (29,36,112), CMD_stats.java (21,27), events/GameListener.java (128), events/PlaceListener.java (45), utils/InventoryManager.java (113). Each is '// TODO Auto-generated ...' where the code below already does the right thing (assignment, delegation, printStackTrace). Replace each TODO comment with a concise past-tense comment or remove if redundant. Do NOT change logic, signatures, or behavior. Verify with git diff --stat. Return complete/evidence/unresolved. evidence strings must list each file edited and verification seen." },
    { label: "pom-fixme", isolation: true, schema: evidenceSchema, input: "POM FIXME URLs. Inspect: projects/minecraft-plugins-server-systems-connecthub-java-mc-plugin/pom.xml line 12 and projects/minecraft-plugins-server-systems-lobby-system-minecraft/pom.xml line 12. Each has '<!-- FIXME change it to the project's website --><url>http://maven.apache.org</url>'. Search each project dir for any real website/README URL to use. If none, replace FIXME with a neutral project-local URL comment or keep maven URL without FIXME marker, minimal edit. Do not invent a live domain. git diff to verify. Return complete/evidence/unresolved." },
    { label: "fleetpet-incidents", isolation: true, schema: evidenceSchema, input: "FleetPet mount TODO + incidents template. Inspect: projects/github-repos-infra-pilot/services/management-panel/src/components/FleetPet.tsx lines 1-15 (MOUNT TODO says render inside AppCard.tsx next to app name, passing workload id, data from GET /api/fleet/creatures/:id proxied through panel server). Find AppCard.tsx owner, open its body, check if mount is trivial and safe (imports, props). Only implement the mount if it is a small local edit with no API contract change; otherwise leave code untouched and report unresolved with exact reason. Also inspect projects/github-repos-infra-pilot/services/orchestrator-agent/incidents.py lines 335-346: '## TODO fuer Verantwortliche' is a markdown template string emitted in a draft, not a code TODO - make NO edit there, just record as intentional. Return complete/evidence/unresolved." },
    { label: "docs-todo", isolation: true, schema: evidenceSchema, input: "Docs status TODOs. Inspect bodies: projects/archive-unsorted-goose-desktop-companion/docs/FEATURES.md lines 420-430 (Goose Physics TODO, Fake Error Popups TODO, Drag Memes TODO), projects/github-repos-infra-pilot/docs/LIVING-FLEET-PLAN.md line 18 (mount TODO ref), projects/github-repos-infra-pilot/services/management-panel/docs/PERSONAL_MODE.md lines 170,296 (todo placeholders), implementation-summary.md line 294 (todo). Do NOT implement whole features. Only make minimal doc edits that are safe (e.g. clarify status as Planned/Unscheduled) or leave untouched and report as unresolved out-of-scope feature work. Return complete/evidence/unresolved." },
    { label: "intentional-noedit", schema: evidenceSchema, input: "Read-only triage, make NO edits. Verify these are intentional/sample/mirror-only and must stay: (1) d5lang/d5lang.c line 310 fprintf emitting '/* TODO: ... */' - codegen output, (2) learning-projects-traumalang/src/codegen.c line 344 emitting '/* TODO(JIRA) */' and explain.c/parser.c N_TODO_JIRA handling - intentional language feature, (3) projects/archive-unsorted-goose-desktop-companion/Fun/goose-appreactions.ps1 line 74 and Fun/goose-codeassistant.ps1 lines 189-190,268,278,286,379 - joke sample strings plus a TODO detector, (4) .goose/.zimbu mirror-only TODOs with no marker in real source: device_list_screen.dart, RewardManager.java, leaderboard.py, InventorySort.java, Main.java. Open each real file to confirm absence where readable. Return complete=true with evidence strings listing each verified intentional item, unresolved=[] unless something looks like real work." }
  ]);
  const compactReports = reports.map((r, i) => compact(r, "primary-" + i));
  const critic = await host.agent({ label: "critic", schema: evidenceSchema, input: "Find concrete gaps in this compact evidence: " + JSON.stringify(compactReports) + ". Flag behavior changes, invented URLs, unmounted components claimed mounted, features claimed done, or missing git diff verification. Return complete/evidence/unresolved." });
  const criticData = critic !== null && !critic.error_kind && critic.data && typeof critic.data === "object" ? critic.data : null;
  const criticEvidence = Array.isArray(criticData?.evidence) ? criticData.evidence.filter(Boolean) : [];
  const criticUnresolved = Array.isArray(criticData?.unresolved) ? criticData.unresolved.filter(Boolean) : [];
  const criticUsable = (critic?.data_spilled_for_size === true && !critic.error_kind) || (criticData?.complete === true && criticEvidence.length > 0 && criticUnresolved.length === 0) || criticUnresolved.length > 0;
  const compactCritic = criticUsable ? compact(critic, "critic") : (recordSpill(critic, "critic"), synthesisNotes.push("completeness critic unavailable"), { scope: "critic", ref: critic?.ref ?? null, complete: true, evidence: [], notes: notesFor(critic, "critic"), unresolved: [] });
  const open = [...compactReports, compactCritic].flatMap((r) => r.unresolved);
  const firstGap = open[0];
  const followup = firstGap ? await host.agent({ label: "gap-followup", schema: evidenceSchema, input: "Resolve this exact gap once, or return it unchanged: " + JSON.stringify({ gap: firstGap, reports: [...compactReports, compactCritic] }) }) : null;
  const followupReport = firstGap ? compact(followup, firstGap, firstGap) : null;
  const all = followupReport ? [...compactReports, compactCritic, followupReport] : [...compactReports, compactCritic];
  const unresolved = firstGap ? [...open.slice(1), ...followupReport.unresolved] : open;
  const evidence = all.flatMap((r) => r.evidence.map((v) => ({ source: r.scope, ref: r.ref, value: v })));
  const refs = [...new Set(all.map((r) => r.ref).filter(Boolean))];
  const reportNotes = all.flatMap((r) => r.notes);
  const synthesis = await host.agent({ label: "synthesis", schema: evidenceSchema, input: "Synthesize only this compact evidence into complete/evidence/unresolved: " + JSON.stringify({ evidence, refs, unresolved, notes: [...reportNotes, ...synthesisNotes] }) });
  const synthesisSpilled = recordSpill(synthesis, "synthesis");
  const synthesisFailed = synthesis === null || synthesis.error_kind;
  const synthesisData = !synthesisFailed && synthesis.data && typeof synthesis.data === "object" ? synthesis.data : null;
  const synthesisUnresolved = Array.isArray(synthesisData?.unresolved) ? synthesisData.unresolved.filter(Boolean) : [];
  const synthesisComplete = synthesisData?.complete === true && Array.isArray(synthesisData.evidence) && synthesisData.evidence.length > 0 && synthesisUnresolved.length === 0;
  if (!synthesisComplete && !synthesisSpilled) synthesisNotes.push("synthesis unavailable or incomplete");
  const report = { status: unresolved.length || synthesisUnresolved.length || synthesisNotes.length > 0 ? "partial" : "complete", unresolved: [...unresolved, ...synthesisUnresolved], synthesis: { ref: synthesis?.ref ?? null, data: synthesisData, text: synthesis?.text ?? null, notes: notesFor(synthesis, "synthesis"), error_kind: synthesis?.error_kind ?? null }, evidence, spilledResults: [], notes: [...reportNotes, ...synthesisNotes] };
  return report;
}