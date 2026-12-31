// Garmin MCP client + row mappers, shared by /api/garmin (and one-off backfills).
// The MCP server URL is personal and secret: it lives only in the GARMIN_MCP_URL
// env var, never in the repo or the browser.

const HDRS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json, text/event-stream',
  'MCP-Protocol-Version': '2025-06-18'
};

// One tools/call over streamable HTTP. The server is stateless (no session id
// needed) and answers as a single SSE "message" event or plain JSON.
export async function garminCall(url, name, args = {}) {
  const r = await fetch(url, {
    method: 'POST', headers: HDRS,
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })
  });
  const txt = await r.text();
  if (!r.ok) throw new Error(`garmin ${name} ${r.status}`);
  const line = txt.split('\n').find(l => l.startsWith('data: '));
  const msg = JSON.parse(line ? line.slice(6) : txt);
  if (msg.error) throw new Error(`garmin ${name}: ${msg.error.message || 'error'}`);
  const res = msg.result || {};
  const text = res.content?.[0]?.text ?? '';
  if (res.isError) throw new Error(`garmin ${name}: ${text.slice(0, 200)}`);
  try { return JSON.parse(text); } catch { return text; }
}

// "25:10" → 1510, "2:02:12" → 7332, "4:43" (pace) → 283
export function toSec(s) {
  if (s == null || s === '') return null;
  const p = String(s).split(':').map(Number);
  if (p.some(isNaN)) return null;
  return p.reduce((a, v) => a * 60 + v, 0);
}

const int = v => (v == null || isNaN(v)) ? null : Math.round(Number(v));

// get_sleep → garmin_daily row (null when the night has no data).
export function mapSleep(d, owner) {
  const s = d?.dailySleepDTO;
  if (!s?.calendarDate) return null;
  const row = {
    owner_id: owner, day: s.calendarDate,
    hrv: int(d.avgOvernightHrv), hrv_status: d.hrvStatus || null, rhr: int(d.restingHeartRate),
    sleep_s: int(s.sleepTimeSeconds), deep_s: int(s.deepSleepSeconds), rem_s: int(s.remSleepSeconds),
    light_s: int(s.lightSleepSeconds), awake_s: int(s.awakeSleepSeconds),
    sleep_score: int(s.sleepScores?.overall?.value), bb_change: int(d.bodyBatteryChange),
    sleep_stress: s.avgSleepStress ?? null
  };
  return (row.hrv == null && row.rhr == null && !row.sleep_s) ? null : row;
}

// get_training_status + get_performance_metrics → garmin_snapshot row.
export function mapSnapshot(day, ts, pm, owner) {
  const first = o => (o && typeof o === 'object') ? Object.values(o)[0] : null;
  const st = first(ts?.mostRecentTrainingStatus?.latestTrainingStatusData) || {};
  const acute = st.acuteTrainingLoadDTO || {};
  const bal = first(ts?.mostRecentTrainingLoadBalance?.metricsTrainingLoadBalanceDTOMap) || {};
  const lt = pm?.lactate_threshold || {}, rp = pm?.race_predictions || {};
  return {
    owner_id: owner, day,
    training_status: st.trainingStatusFeedbackPhrase || null,
    acwr: acute.dailyAcuteChronicWorkloadRatio ?? null,
    acute_load: int(acute.dailyTrainingLoadAcute), chronic_load: int(acute.dailyTrainingLoadChronic),
    load_balance: bal.trainingBalanceFeedbackPhrase || null,
    lt_hr: int(lt.heart_rate_bpm), lt_pace_s: toSec(lt.pace_per_km),
    pred_5k_s: toSec(rp['5k']), pred_10k_s: toSec(rp['10k']),
    pred_hm_s: toSec(rp.half_marathon), pred_m_s: toSec(rp.marathon)
  };
}

// get_threshold_history → garmin_lt rows.
export function mapLt(h, owner) {
  return (h?.points || []).filter(p => p.date).map(p => ({
    owner_id: owner, day: p.date.slice(0, 10), lthr: int(p.lthr_bpm), pace_s: toSec(p.pace_per_km)
  }));
}
