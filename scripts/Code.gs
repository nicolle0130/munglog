/** 멍로그 주간 리포트 웹 앱 초안. 배포 전 스프레드시트 ID를 확인하세요. */
const SPREADSHEET_ID = '1ApfPCQYrNPlaV9BTjAbkaBMBY9znep08S0cL1bx8_iY';

function doGet(e) {
  const start = (e && e.parameter && e.parameter.start) || currentMonday_();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) {
    return HtmlService.createHtmlOutput('날짜 형식은 YYYY-MM-DD입니다.');
  }
  const r = weekly_(start);
  return HtmlService.createHtmlOutput(render_(r))
    .setTitle('멍로그 주간 리포트')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function currentMonday_() {
  const tz = Session.getScriptTimeZone() || 'Asia/Seoul';
  const d = new Date();
  const weekday = Number(Utilities.formatDate(d, tz, 'u'));
  d.setDate(d.getDate() - weekday + 1);
  return Utilities.formatDate(d, tz, 'yyyy-MM-dd');
}

function weekly_(start) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('원본일지');
  if (!sheet) throw new Error('원본일지 탭을 찾지 못했습니다.');
  const tz = Session.getScriptTimeZone() || 'Asia/Seoul';
  const byDate = new Map();
  sheet.getDataRange().getValues().slice(1).forEach(r => {
    // 원본일지 A:H = 날짜, 산책 횟수, 분, km, 식사, 배변, 돌봄, 특이사항
    const date = r[0] instanceof Date
      ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd')
      : String(r[0]).slice(0, 10);
    if (date >= start && date < addDays_(start, 7)) byDate.set(date, r);
  });
  const rows = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  const sum = i => rows.reduce((n, item) => n + Number(item[1][i] || 0), 0);
  const alerts = rows.filter(([, r]) => r[4] !== '완식' || r[5] !== '정상' ||
    (String(r[7] || '').trim() && String(r[7]).trim() !== '없음'));
  return {
    start, end: addDays_(start, 6), days: rows.length,
    walks: sum(1), minutes: sum(2), km: Math.round(sum(3) * 100) / 100,
    average: sum(1) ? Math.round(sum(2) / sum(1) * 10) / 10 : 0,
    alerts: alerts.map(([date, r]) => ({date, note: '배변 ' + r[5] + ' · 식사 ' + r[4] + ' · ' + String(r[7] || '없음')}))
  };
}

// 지난주 집계를 주간리포트에 기록한다. 같은 시작일이 있으면 해당 행을 갱신한다.
function savePreviousWeekReport() {
  const start = addDays_(currentMonday_(), -7);
  return saveWeeklyReport_(start);
}

function saveWeeklyReport_(start) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) {
    throw new Error('시작일 형식은 YYYY-MM-DD여야 합니다.');
  }
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName('주간리포트');
  if (!sheet) throw new Error('주간리포트 탭을 찾지 못했습니다.');
  const report = weekly_(start);
  const values = [report.start, report.days, report.walks, report.minutes,
    report.km, report.average, report.alerts.length];
  const lastRow = sheet.getLastRow();
  const dates = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, 1).getValues() : [];
  let targetRow = 0;
  for (let i = 0; i < dates.length; i++) {
    const value = dates[i][0];
    const date = value instanceof Date
      ? Utilities.formatDate(value, Session.getScriptTimeZone() || 'Asia/Seoul', 'yyyy-MM-dd')
      : String(value).slice(0, 10);
    if (date === start) { targetRow = i + 2; break; }
  }
  if (!targetRow) targetRow = Math.max(lastRow + 1, 2);
  // A:G 집계 열만 갱신하고 H열 주간 요약은 보존한다.
  sheet.getRange(targetRow, 1, 1, values.length).setValues([values]);
  return {row: targetRow, start, end: report.end, days: report.days};
}

function addDays_(iso, n) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function render_(r) {
  const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const notes = r.alerts.length
    ? r.alerts.map(x => '<li><b>' + esc(x.date) + '</b> ' + esc(x.note) + '</li>').join('')
    : '<li>관찰 기록이 없습니다.</li>';
  return '<!doctype html><meta charset="utf-8"><style>' +
    'body{font:16px system-ui;background:#f4f6ef;color:#183e35;max-width:760px;margin:32px auto;padding:16px}' +
    'main{background:white;border-radius:20px;padding:24px}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}' +
    'article{background:#eef6e5;padding:14px;border-radius:12px}b{font-size:20px}li{margin:12px 0}' +
    '</style><main><h1>🐾 두부 주간 리포트</h1><p>' + esc(r.start) + ' — ' + esc(r.end) +
    '</p><section class="grid"><article>산책 횟수<br><b>' + r.walks + '회</b></article>' +
    '<article>산책 시간<br><b>' + r.minutes + '분</b></article><article>산책 거리<br><b>' + r.km +
    'km</b></article><article>회당 평균<br><b>' + r.average + '분</b></article></section>' +
    '<p>기록 ' + r.days + '일 · 관찰 ' + r.alerts.length + '건</p><h2>관찰 메모</h2><ul>' + notes +
    '</ul></main>';
}
