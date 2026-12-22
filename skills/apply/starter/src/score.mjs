// The score on /design. Each group earns its weight times the share of its checks that passed.
// Failed and untested checks earn nothing. A check that can't apply here is "n/a" and leaves the sum.
export function score({ groups }) {
  const every = groups.flatMap((g) => g.checks);
  for (const c of every) {
    if (!["pass", "fail", "untested", "n/a"].includes(c.status)) throw Error(`checks.json: "${c.what}" has an unknown status`);
    if (["pass", "fail", "n/a"].includes(c.status) && !c.evidence) throw Error(`checks.json: "${c.what}" needs evidence`);
  }
  const rows = groups.map((g) => {
    const used = g.checks.filter((c) => c.status !== "n/a"), passed = used.filter((c) => c.status === "pass");
    return { ...g, weight: used.length ? g.weight : 0, points: used.length ? g.weight * passed.length / used.length : 0 };
  });
  const tenth = (n) => Math.round(n * 10) / 10, sum = (key) => rows.reduce((all, g) => all + g[key], 0);
  const total = tenth(100 * sum("points") / (sum("weight") || 1));
  const band = total >= 95 ? "Exceptional" : total >= 85 ? "Ready" : total >= 70 ? "Good, with gaps" : total >= 50 ? "Needs work" : "Unfinished";
  const count = (status) => every.filter((c) => c.status === status).length;
  return { total, band, pass: count("pass"), fail: count("fail"), untested: count("untested"), rows: rows.map((g) => ({ ...g, points: tenth(g.points) })) };
}
