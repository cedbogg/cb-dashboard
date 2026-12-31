// Garmin → Supabase sync. Pulls the last few nights (HRV, resting HR, sleep),
// today's training status / load / race predictions, and the lactate-threshold
// history, and upserts them into garmin_daily / garmin_snapshot / garmin_lt.
// The Fitness → Readiness tab reads those tables. Triggered from the page (owner
// session) or a cron.
//
// Env: GARMIN_MCP_URL (secret), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
//      OWNER_USER_ID, CRON_SECRET.

import { createClient } from '@supabase/supabase-js';
import { garminCall, mapSleep, mapSnapshot, mapLt } from '../lib/garmin.js';

export const config = { maxDuration: 30 };

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const OWNER = process.env.OWNER_USER_ID;

async function authorized(req) {
  const auth = req.headers.authorization || '';
  const secret = process.env.CRON_SECRET;
  if (secret) { if (auth === `Bearer ${secret}`) return true; }
  else if ((req.headers['user-agent'] || '').includes('vercel-cron')) return true;
  const token = auth.replace(/^Bearer\s+/i, '');
  if (!token) return false;
  const { data, error } = await sb.auth.getUser(token);
  return !error && data?.user?.id === OWNER;
}

// London calendar date, n days back (Garmin dates are the athlete's local days).
function londonDay(back = 0) {
  const d = new Date(Date.now() - back * 86400000);
  return d.toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
}

export default async function handler(req, res) {
  if (!(await authorized(req))) return res.status(401).json({ error: 'unauthorized' });
  const url = process.env.GARMIN_MCP_URL;
  if (!url) return res.status(500).json({ error: 'GARMIN_MCP_URL not configured' });

  const today = londonDay(0), yearAgo = londonDay(364);
  const nights = [0, 1, 2, 3].map(londonDay);
  const soft = p => p.then(v => v, e => ({ __err: String(e.message || e) }));
  try {
    const [sleeps, ts, pm, lt] = await Promise.all([
      Promise.all(nights.map(d => soft(garminCall(url, 'get_sleep', { date: d })))),
      soft(garminCall(url, 'get_training_status', { date: today })),
      soft(garminCall(url, 'get_performance_metrics', { date: today })),
      soft(garminCall(url, 'get_threshold_history', { start_date: yearAgo, end_date: today, aggregation: 'weekly' }))
    ]);
    const errors = [...sleeps, ts, pm, lt].filter(x => x?.__err).map(x => x.__err);

    const daily = sleeps.filter(x => !x?.__err).map(d => mapSleep(d, OWNER)).filter(Boolean);
    if (daily.length) {
      const { error } = await sb.from('garmin_daily').upsert(daily.map(r => ({ ...r, updated_at: new Date().toISOString() })), { onConflict: 'owner_id,day' });
      if (error) throw new Error(error.message);
    }
    if (!ts?.__err || !pm?.__err) {
      const snap = mapSnapshot(today, ts?.__err ? null : ts, pm?.__err ? null : pm, OWNER);
      const { error } = await sb.from('garmin_snapshot').upsert({ ...snap, updated_at: new Date().toISOString() }, { onConflict: 'owner_id,day' });
      if (error) throw new Error(error.message);
    }
    const ltRows = lt?.__err ? [] : mapLt(lt, OWNER);
    if (ltRows.length) {
      const { error } = await sb.from('garmin_lt').upsert(ltRows, { onConflict: 'owner_id,day' });
      if (error) throw new Error(error.message);
    }
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ ok: true, nights: daily.length, lt: ltRows.length, errors });
  } catch (e) {
    res.status(502).json({ error: String(e.message || e) });
  }
}
