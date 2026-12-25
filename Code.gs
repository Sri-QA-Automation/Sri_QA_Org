// Sri QA Academy: saves website visits and test results into this Google Sheet.
const ZONE = "Asia/Kolkata";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const now = new Date();
    const time = Utilities.formatDate(now, ZONE, "yyyy-MM-dd HH:mm:ss");
    if (d.type === "visit") {
      sheet("Visits", ["Time", "Week (Monday)", "Page", "Visitor ID"])
        .appendRow([time, "Week " + monday(now), clean(d.page), clean(d.visitor)]);
    } else if (d.type === "result") {
      const score = Number(d.score), total = Number(d.total), seconds = Number(d.seconds);
      const phone = String(d.phone || "").replace(/\D/g, "");
      const valid = Number.isInteger(score) && Number.isInteger(total) && total > 0 && total <= 100 &&
        score >= 0 && score <= total && seconds >= 0 && clean(d.name) && clean(d.email) &&
        phone.length >= 10 && phone.length <= 15;
      if (!valid) return reply(false);
      sheet("Results", ["Time", "Test", "Name", "Email", "Score", "Total", "Seconds", "Phone"])
        .appendRow([time, clean(d.week), clean(d.name), clean(d.email).toLowerCase(), score, total, seconds, phone]);
      buildRanking();
    } else {
      return reply(false);
    }
    buildSummary();
    return reply(true);
  } finally {
    lock.releaseLock();
  }
}

// Highest score first; for equal scores, the faster person ranks higher. Only the first attempt counts.
function buildRanking() {
  const seen = {}, tests = {};
  rows("Results").forEach(r => {
    const [, test, name, email, score, total, seconds, phone] = r;
    const byEmail = test + "|" + email, byPhone = test + "|" + phone;
    if (seen[byEmail] || (phone && seen[byPhone])) return;
    seen[byEmail] = seen[byPhone] = true;
    (tests[test] = tests[test] || []).push({ name, email, phone, score, total, seconds });
  });
  const out = [];
  Object.keys(tests).reverse().forEach(test => {
    tests[test].sort((a, b) => b.score - a.score || a.seconds - b.seconds)
      .forEach((p, i) => out.push([test, i + 1, p.name, p.email, p.score + " / " + p.total, p.seconds, p.phone]));
  });
  write("Ranking", ["Test", "Rank", "Name", "Email", "Score", "Seconds", "Phone"], out);
}

function buildSummary() {
  const weeks = {};
  rows("Visits").forEach(r => {
    const w = weeks[r[1]] = weeks[r[1]] || { views: 0, people: {} };
    w.views++;
    w.people[r[3]] = true;
  });
  const out = Object.keys(weeks).reverse()
    .map(k => [k, Object.keys(weeks[k].people).length, weeks[k].views]);
  write("Summary", ["Week", "Visitors", "Page views"], out);
}

function sheet(name, header) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(name);
  if (!s) {
    s = book.insertSheet(name);
    s.appendRow(header);
    s.setFrozenRows(1);
  }
  s.getRange(1, 1, 1, header.length).setValues([header]);
  return s;
}

function rows(name) {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  return s ? s.getDataRange().getValues().slice(1) : [];
}

function write(name, header, data) {
  const s = sheet(name, header);
  s.clearContents();
  const all = [header].concat(data);
  s.getRange(1, 1, all.length, header.length).setValues(all);
}

// Trims text and stops it being read as a spreadsheet formula.
function clean(v) {
  const t = String(v || "").trim().slice(0, 100);
  return /^[=+\-@]/.test(t) ? "_" + t : t;
}

function monday(date) {
  const day = Number(Utilities.formatDate(date, ZONE, "u")); // 1 = Monday
  return Utilities.formatDate(new Date(date.getTime() - (day - 1) * 86400000), ZONE, "yyyy-MM-dd");
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
