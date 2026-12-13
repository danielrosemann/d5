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
  const notesFor = (result, scope) => typeof result?.notes === "string" && result.notes.trim()
    ? [{ source: scope, ref: result.ref, value: result.notes }] : [];
  const synthesisNotes = [];
  const spilledResults = [];
  const recordSpill = (result, scope) => {
    if (result?.data_spilled_for_size !== true) return false;
    spilledResults.push({ scope, ref: result.ref });
    synthesisNotes.push(`${scope}: large submission retained at ${result.ref}; contents uninspected.`);
    return !result.error_kind;
  };
  const compact = (result, scope, missing = null) => {
    const spilled = recordSpill(result, scope);
    const failed = result === null || result.error_kind;
    const data = !failed && result.data && typeof result.data === "object" ? result.data : null;
    const evidence = !failed && Array.isArray(data?.evidence) ? data.evidence.filter(Boolean) : [];
    const declared = !failed && Array.isArray(data?.unresolved) ? data.unresolved.filter(Boolean) : [];
    const complete = data?.complete === true && evidence.length > 0 && declared.length === 0;
    return {
      scope, ref: result?.ref ?? null, complete, evidence,
      notes: notesFor(result, scope),
      unresolved: complete ? [] : (spilled ? (missing ? [missing] : []) : (declared.length ? declared : [missing ?? `${scope}: missing complete evidence result`]))
    };
  };

  const ctx = `Context (verify against workspace docs before assuming): Samsung Galaxy A34 (arm64, Android 16) repurposed as headless Linux server. Termux (F-Droid, com.termux) + Ubuntu 26.04 via proot-distro (no systemd, no Docker, no root). OpenSSH on 8022, key-only auth. supervisord runs Caddy (:8080, basic auth) + filebrowser (:8081) + supervisor UI (:9001). Laptop reaches phone via adb (platform-tools) USB forwards + LAN. Workspace docs: PORTING-NOTES.md, LINUX-SERVER.md, termux-bootstrap.sh, homelab-install.sh, termux-boot-homelab.sh. Owner wants: (a) give Muse Code (Meta harness) access to run on the phone itself, incl. Meta-login auth implications; (b) communicate with the assistant from laptop/phone via chat app, custom web app, or other channels, ideally reusing this homelab.`;

  const reports = await host.parallel([
    { input: `${ctx}\n\nYOUR SCOPE: running an agentic coding harness (Muse Code / Muse, Meta login) ON the phone itself (Termux/proot Ubuntu). Research: (1) can the Muse Code CLI install and run under proot Ubuntu on arm64 (node/runtime needs, known issues)? (2) how does Meta-login auth work headless (device flow, token storage, expiry, sharing one login across laptop+phone)? (3) resource/feasibility limits (RAM, no systemd, process survival under Android kills) and mitigations reusing the existing tmux+supervisord+Termux:Boot setup. Open the workspace docs listed above and cite them where relevant; use web search for current install/auth docs. Return complete/evidence/unresolved. Every claim needs inspected evidence (file body you opened or a fetched page) or goes in unresolved.`, schema: evidenceSchema, label: "phone-harness" },
    { input: `${ctx}\n\nYOUR SCOPE: communication channels between the owner (laptop and/or phone) and an assistant/agent running on the phone. Research and compare: (1) chat apps with bot APIs usable from the phone side (e.g. Telegram bot via plain HTTPS polling — no inbound ports, works behind NAT); (2) a custom minimal web chat app served through the existing Caddy front door (auth, websockets/SSE under proot, arm64 static binaries); (3) plain SSH + tmux sharing from laptop/phone (Termux, Blink, Tailscale/Cloudflare options for off-LAN). For each: what runs where, auth story, what breaks on reboot/Doze, and fit with the existing Caddy-basic-auth + no-public-internet posture. Open the workspace docs; use web search for current facts. Return complete/evidence/unresolved. Every claim needs inspected evidence or goes in unresolved.`, schema: evidenceSchema, label: "comms-channels" }
  ]);
  const compactReports = reports.map((result, index) => compact(result, `primary-${index}`));
  const critic = await host.agent({
    input: `Find concrete gaps, contradictions, or unverified claims in this compact evidence (missing auth details, untested install paths, single-source claims): ${JSON.stringify(compactReports)}. Return complete/evidence/unresolved.`,
    schema: evidenceSchema, label: "critic"
  });
  const criticData = critic !== null && !critic.error_kind && critic.data && typeof critic.data === "object" ? critic.data : null;
  const criticEvidence = Array.isArray(criticData?.evidence) ? criticData.evidence.filter(Boolean) : [];
  const criticUnresolved = Array.isArray(criticData?.unresolved) ? criticData.unresolved.filter(Boolean) : [];
  const criticUsable = (critic?.data_spilled_for_size === true && !critic.error_kind)
    || (criticData?.complete === true && criticEvidence.length > 0 && criticUnresolved.length === 0)
    || criticUnresolved.length > 0;
  const compactCritic = criticUsable ? compact(critic, "critic")
    : (recordSpill(critic, "critic"), synthesisNotes.push("completeness critic unavailable"), { scope: "critic", ref: critic?.ref ?? null, complete: true, evidence: [], notes: notesFor(critic, "critic"), unresolved: [] });
  const open = [...compactReports, compactCritic].flatMap((report) => report.unresolved);
  const firstGap = open[0];
  const followup = firstGap ? await host.agent({
    input: `Resolve this exact gap once with fresh inspection (workspace files and/or web fetch), or return it unchanged: ${JSON.stringify({ gap: firstGap, reports: [...compactReports, compactCritic] })}`,
    schema: evidenceSchema, label: "gap-followup"
  }) : null;
  const followupReport = firstGap ? compact(followup, firstGap, firstGap) : null;
  const all = followupReport ? [...compactReports, compactCritic, followupReport] : [...compactReports, compactCritic];
  const unresolved = firstGap ? [...open.slice(1), ...followupReport.unresolved] : open;
  const evidence = all.flatMap((report) => report.evidence.map((value) => ({ source: report.scope, ref: report.ref, value })));
  const refs = [...new Set(all.map((report) => report.ref).filter(Boolean))];
  const reportNotes = all.flatMap((report) => report.notes);
  const synthesis = await host.agent({
    input: `Synthesize ONLY this compact evidence into a decision-ready report for the owner (recommended harness setup + recommended comms channel with concrete next steps, plus open risks): ${JSON.stringify({ evidence, refs, unresolved, notes: [...reportNotes, ...synthesisNotes] })}`,
    schema: evidenceSchema, label: "synthesis"
  });
  const synthesisFailed = synthesis === null || synthesis.error_kind;
  const synthesisData = !synthesisFailed && synthesis.data && typeof synthesis.data === "object" ? synthesis.data : null;
  const synthesisUnresolved = Array.isArray(synthesisData?.unresolved) ? synthesisData.unresolved.filter(Boolean) : [];
  const synthesisComplete = synthesisData?.complete === true && Array.isArray(synthesisData.evidence) && synthesisData.evidence.length > 0 && synthesisUnresolved.length === 0;
  if (!synthesisComplete) synthesisNotes.push("synthesis unavailable or incomplete");
  const report = {
    status: unresolved.length || synthesisUnresolved.length || synthesisNotes.length > 0 ? "partial" : "complete",
    unresolved: [...unresolved, ...synthesisUnresolved],
    synthesis: { ref: synthesis?.ref ?? null, data: synthesisData, text: synthesis?.text ?? null, notes: notesFor(synthesis, "synthesis"), error_kind: synthesis?.error_kind ?? null },
    evidence, spilledResults, notes: [...reportNotes, ...synthesisNotes]
  };
  return { ...report, summary: JSON.stringify(report) };
}