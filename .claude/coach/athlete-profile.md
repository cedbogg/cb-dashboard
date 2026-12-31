# Athlete profile

_Maintained by the `physical-coach` subagent. Edit freely._

## Goals
- Primary goal (now): get back to pain-free running after a left-knee flare that followed the marathon, then rebuild volume gradually.
- Last target race: NYC Marathon, 1 Nov 2026 (finished in 4:46:28 moving time, 6:43/km).
- Next race: LONDON MARATHON, Sun 25 Apr 2027. The plan is on the dashboard (`index.html` LDN_WEEKS; Notion page "London Marathon 2027 — Bridge + Rebuild + Pfitzinger 12/55 Plan"): bridge B1–B6 from 9 Nov (B4–B6 knee reset), rebuild R1–R6 21 Dec – 31 Jan (25 → 50 km), Pfitz 12/55 P1–P12 from 1 Feb, peak ~84–95 km/week. Checkpoints: 5K time trial 31 Jan, lactate test 23 Feb, half marathon 21 Mar, 10K 11 Apr. Likely goal ~3:50.

## Running
- Peak build: ~72 km/week (week of 6 Oct 2026), long run 28.4 km.
- Since the marathon: 0 → 12.6 → 26.1 → 7.0 km/week (to 29 Nov 2026).
- Easy pace pre-marathon: ~6:55–7:05/km; post-marathon easy: ~7:05–8:00/km.
- PBs (Strava): 5k 25:51 (used for Strava pace zones); marathon 4:46 (NYC 2026).
- Cadence ~162–165 steps/min (Strava reports ~81–82 per leg).
- HR zones (Strava, estimated from age): Z2 113–139, Z3 140–153, Z4 154–167.
- Preferred units: km

## Strength
- Programme: Home A (Lower + Pull) / Home B (Press + Single-leg), 2×/week, ~55 min. Defined in `index.html` HOME_A/HOME_B; weights are logged in the dashboard, not in Strava.
- Reference loads: 24 kg goblet squat, 16–18 kg/hand BSS and step-up, 22–24 kg/hand DB RDL, 16 kg KB swing; gym deadlift ~80 kg, bench ~50 kg.

## Availability
- Usually runs early morning in London (Queen's Park / King Edward VII Park loops).

## Health
- LEFT meniscus tear in April 2026. No running for 3 months, then physio and an injection in July. Rebuilt successfully over the summer.
- Wrote "knee not great today" on 25 Sep 2026 (at ~65 km/week).
- Since the marathon: left knee pain, and attempts to rebuild keep stalling.
- 29 Nov 2026 symptoms: pain on the INSIDE and FRONT of the knee; worst at the start of a run, on stairs and after sitting a while. No swelling, locking, catching or giving way. The athlete feels no physio visit is needed (nothing new).
- Flexion: the last ~10° of left-knee bend has been missing SINCE APRIL (stable, not new). Deep squats are pain-free and fine; just don't force end-range under load. Tracked weekly as heel-to-buttock gap (dashboard Progress → Knee).
- Working interpretation (coach, not a diagnosis): an irritable patellofemoral / medial knee from overload. No mechanical meniscal signs. Send to a physio if swelling, locking or giving way appear, or if there is no clear improvement in 2–3 weeks.

## Garmin readiness (Forerunner 965, from 31 Dec 2026)
- Garmin data comes from the athlete's Garmin MCP server (garminmcp.com, host allowed in the cloud environment; the personal URL is a secret: never write it into the repo). Tools: get_sleep (avgOvernightHrv, hrvStatus, restingHeartRate, sleep score, bodyBatteryChange), get_training_status, get_performance_metrics, get_running_threshold, get_body_battery, list_activities_by_date, get_activity_laps/intervals.
- USE IT before advising on any session or week: pull the last 7 nights of get_sleep plus today's training status.
- Baselines (11–31 Dec 2026): overnight HRV mean ~38 ms (normal 35–44), status BALANCED since 19 Dec (UNBALANCED 12–18 Dec). Resting HR 55–56. Typical sleep 7–9 h, score ~80.
- Readiness rule (replaces the generic "HRV suppressed 3 days"):
  - GREEN: HRV ≥35, RHR ≤57, sleep score ≥70 → do the planned session.
  - AMBER (one of: HRV 31–34, RHR 58–59, sleep score <70 or <6 h): keep easy runs, shorten quality by a third, no extra strides.
  - RED (HRV ≤30, or RHR ≥60, or status UNBALANCED/LOW with 2+ ambers, or 3 ambers in a row): swap a hard/long session for easy 30–40 min or elliptical; move the key session 1–2 days.
- Easy-run HR reality (Garmin, R1–R2): 7:00–7:25/km runs average 141–145 bpm outdoors, 150 on the treadmill. Garmin zones (LTHR 173): Z1 123–136, Z2 137–152, Z3 153–166, Z4 167–182. Easy target: average ≤145, drift ceiling 150; slow down or walk 1 min rather than chase pace.
- Garmin's lactate threshold (177 bpm, 4:43/km, dated 1 Nov = NYC race day) is NOT trusted: it is faster than its own 5K prediction (25:10). Use the 31 Jan 5K time trial / lactate test #3 instead.
- Training status 31 Dec: RECOVERY, acute:chronic load 0.6 (low), load balance "aerobic high shortage" (expected until tempo work returns in R5). Race predictions: 5K 25:10, 10K 54:05, HM 2:02:12, M 4:25:14.
