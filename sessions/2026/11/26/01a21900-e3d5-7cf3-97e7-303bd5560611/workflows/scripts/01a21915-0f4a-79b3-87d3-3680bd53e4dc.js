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
  const groups = [
    { id: "20-24", files: ["20-flight-per-minute.md","21-sfo-immigration-deep.md","22-food-hourly.md","23-caffeine-sleep.md","24-packing-per-item.md"], brief: "Flight LH454 per-15min, SFO immigration deep, food hourly, caffeine/sleep, packing per-item. Read meta-trip/09-the-flight.md, 11-timeline-outbound.md, 14-food.md first." },
    { id: "25-29", files: ["25-campus-perimeter.md","26-rooftop-loop.md","27-bayfront-park.md","28-photo-spots.md","29-night-golden-hour.md"], brief: "Campus perimeter per-meter, MPK20 rooftop loop, Bayfront park, photo spots with links, sunset/night. Read meta-trip/04-sights.md, 10-sfo-to-hq.md, 18-makers-pilgrimage.md, 19-per-meter.md first." },
    { id: "30-34", files: ["30-video-shelf.md","31-picture-shelf.md","32-audio-podcast-shelf.md","33-maps-pins.md","34-german-mirrors-20-29.md"], brief: "Video shelf, picture shelf, podcast shelf, maps pins, German mirrors for 20-29. Read meta-trip/07-on-video.md and de/ folder list first. No bare URLs, use descriptive Markdown links." },
    { id: "35-39", files: ["35-budget-per-hour.md","36-contingency-per-failure.md","37-transit-timetables.md","38-hotels-compared.md","39-restaurants-compared.md"], brief: "Budget per-hour, contingency per-failure, transit timetables Caltrain/BART, hotels compared, restaurants compared. Read meta-trip/05-budget.md, 02-logistics.md, 16-contingency.md, 03-stay-and-food.md first." },
    { id: "40-44", files: ["40-makers-log-day1.md","41-makers-log-day2.md","42-makers-log-day3.md","43-makers-log-day4.md","44-stanford-google-apple.md"], brief: "Maker logs day1-4 as Muse Code visiting makers, plus Stanford/Google/Apple deep. Read meta-trip/12-timeline-arrival.md, 13-timeline-days.md, 18-makers-pilgrimage.md first. Fun voice, first-person pilgrim bot." },
    { id: "45-50", files: ["45-sf-extension-deep.md","46-return-flight.md","47-souvenirs-checklist.md","48-german-mirrors-30-44.md","49-index-20-50.md","50-finale.md"], brief: "SF extension deep, return flight, souvenirs checklist, German mirrors 30-44, index 20-50, finale. Read meta-trip/17-extended.md, 06-checklist.md, README.md first. Update README table at end if possible." }
  ];
  const reports = await host.parallel(groups.map((g) => ({
    input: `You are expanding the meta-trip travel docs in CWD/meta-trip/. First read the listed source files in full (meta-trip/09-the-flight.md etc as named in brief) plus meta-trip/README.md. Then CREATE these new files, each 60-110 lines, fun detailed 1-minute/1-meter style, with descriptive Markdown links (never bare URLs), no emojis: ${g.files.join(", ")}. Brief: ${g.brief} Write each file with muse.write_file to meta-trip/<name>. Return complete/evidence/unresolved where evidence lists created file paths.`,
    schema: evidenceSchema,
    isolation: true,
    label: `group-${g.id}`
  })));
  const notes = [];
  const evidence = [];
  const unresolved = [];
  for (let i = 0; i < reports.length; i++) {
    const r = reports[i];
    const scope = groups[i].id;
    if (r === null || r.error_kind) {
      unresolved.push(`${scope}: child failed (${r?.error_kind ?? "null"})`);
      continue;
    }
    const d = r.data && typeof r.data === "object" ? r.data : null;
    if (d && Array.isArray(d.evidence)) evidence.push(...d.evidence.map((v) => `${scope}: ${v}`));
    if (d && Array.isArray(d.unresolved)) unresolved.push(...d.unresolved.map((v) => `${scope}: ${v}`));
    if (d?.complete !== true) unresolved.push(`${scope}: incomplete`);
    if (typeof r.notes === "string" && r.notes.trim()) notes.push({ source: scope, ref: r.ref, value: r.notes });
  }
  const synthesis = await host.agent({
    input: `Verify meta-trip expansion. Evidence so far: ${JSON.stringify({ evidence, unresolved, notes })}. List which of files 20-50 exist via workspace tools, note missing ones, and return complete/evidence/unresolved.`,
    schema: evidenceSchema,
    label: "verify-20-50"
  });
  const sData = synthesis && !synthesis.error_kind && synthesis.data && typeof synthesis.data === "object" ? synthesis.data : null;
  const report = {
    status: unresolved.length ? "partial" : "complete",
    groups: groups.map((g) => g.id),
    evidence,
    unresolved: [...unresolved, ...((sData && Array.isArray(sData.unresolved)) ? sData.unresolved : [])],
    synthesis: { ref: synthesis?.ref ?? null, data: sData, text: synthesis?.text ?? null, error_kind: synthesis?.error_kind ?? null },
    notes
  };
  return report;
}