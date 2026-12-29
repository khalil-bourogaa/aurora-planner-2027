import { Exercise, ParsedTaskDraft } from '../types';

export function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysISO(iso: string, days: number): string {
  const dt = parseISODate(iso);
  dt.setDate(dt.getDate() + days);
  return formatDateISO(dt);
}

export function formatMinutesTo12h(totalMins: number): string {
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function parseTimeStringToMinutes(timeStr: string): number | undefined {
  const match = timeStr.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!match) return undefined;
  let hours = parseInt(match[1], 10);
  const mins = match[2] ? parseInt(match[2], 10) : 0;
  const meridiem = match[3]?.toLowerCase();
  if (hours > 23 || mins > 59) return undefined;
  if (meridiem === 'pm' && hours < 12) hours += 12;
  if (meridiem === 'am' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

function capitalizeTitle(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Parses a natural-language sentence like:
 * "gym at 8, call Sam at 9, plan the launch"
 * into live interactive drafts matching the showcase video.
 */
export function parseDaySentence(
  input: string,
  todayISO: string,
  currentMinutes: number
): ParsedTaskDraft[] {
  const raw = input.trim();
  if (!raw) return [];

  // Split by comma, semicolon, or " then " / " and then "
  const segments = raw
    .split(/\s*(?:,|;|\band then\b|\bthen\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const drafts: ParsedTaskDraft[] = [];

  segments.forEach((seg, idx) => {
    let text = seg;
    let dayLabel: 'Today' | 'Tomorrow' = 'Today';
    let date = todayISO;

    // Check tomorrow / today tokens
    if (/\btomorrow\b/i.test(text)) {
      dayLabel = 'Tomorrow';
      date = addDaysISO(todayISO, 1);
      text = text.replace(/\btomorrow\b/gi, '').trim();
    } else if (/\btoday\b/i.test(text)) {
      text = text.replace(/\btoday\b/gi, '').trim();
    }

    // Match time expressions: "at 8", "at 8:30", "at 9pm", "8:00 am", "@ 7"
    const timeRegex =
      /\b(?:at|@)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b|\b(\d{1,2})(?::(\d{2}))\s*(am|pm)?\b|\b(\d{1,2})\s*(am|pm)\b/i;
    const match = text.match(timeRegex);

    let time: string | undefined;
    let timeMinutes: number | undefined;
    let timeInferred = false;

    if (match) {
      const hourStr = match[1] || match[4] || match[7];
      const minStr = match[2] || match[5] || '00';
      const meridiemRaw = (match[3] || match[6] || match[8])?.toLowerCase();

      let h = parseInt(hourStr, 10);
      const m = parseInt(minStr, 10);

      if (h >= 1 && h <= 23 && m >= 0 && m <= 59) {
        if (meridiemRaw === 'pm') {
          if (h < 12) h += 12;
        } else if (meridiemRaw === 'am') {
          if (h === 12) h = 0;
        } else {
          // Smart AM/PM inference when user writes "at 8" or "at 9"
          timeInferred = true;
          if (h <= 11) {
            const amMins = h * 60 + m;
            const pmMins = (h + 12) * 60 + m;
            if (dayLabel === 'Today') {
              // If AM time is already in the past relative to now (e.g., 6:42 PM), infer PM
              if (amMins <= currentMinutes && pmMins > currentMinutes) {
                h += 12;
              } else if (h >= 1 && h <= 6) {
                // Afternoon/evening default for 1..6
                h += 12;
              }
            } else {
              // Tomorrow: morning defaults unless typical evening words
              if (/\b(dinner|party|drinks|movie|bar)\b/i.test(text) && h >= 5 && h <= 11) {
                h += 12;
              }
            }
          }
        }
        timeMinutes = h * 60 + m;
        time = formatMinutesTo12h(timeMinutes);
      }

      text = text.replace(match[0], '').replace(/\s{2,}/g, ' ').trim();
    }

    // Clean trailing dangling prepositions like "at"
    text = text.replace(/\b(at|on|by)\s*$/i, '').trim();
    if (!text) return;

    drafts.push({
      id: `draft-${idx}-${text.toLowerCase().slice(0, 12)}`,
      title: capitalizeTitle(text),
      dayLabel,
      date,
      time,
      timeMinutes,
      timeInferred,
    });
  });

  return drafts;
}

export interface ParsedWorkoutLog {
  exerciseName: string;
  matchedExerciseId?: string;
  weight: number;
  reps: number;
}

const EXERCISE_ALIASES: Record<string, string> = {
  bench: 'Bench press',
  bp: 'Bench press',
  ohp: 'Overhead press',
  press: 'Overhead press',
  shoulder: 'Overhead press',
  incline: 'Incline dumbbell press',
  db: 'Incline dumbbell press',
  lateral: 'Lateral raise',
  latraise: 'Lateral raise',
  tricep: 'Tricep pushdown',
  pushdown: 'Tricep pushdown',
  squat: 'Barbell back squat',
  rdl: 'Romanian deadlift',
  curl: 'Incline dumbbell curl',
  row: 'Barbell row',
  pullup: 'Weighted pull-ups',
  calf: 'Calf raise',
};

/**
 * Parses quick workout input like "bench 190 x 5" or "ohp 120x6"
 */
export function parseWorkoutQuickLog(
  input: string,
  exercises: Exercise[]
): ParsedWorkoutLog | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(?:lb|lbs|kg)?\s*(?:x|×|\*|for)\s*(\d+)$/i);
  if (!match) return null;

  const query = match[1].trim().toLowerCase();
  const weight = Math.round(parseFloat(match[2]));
  const reps = parseInt(match[3], 10);
  if (!query || isNaN(weight) || isNaN(reps) || reps <= 0) return null;

  // Try matching existing exercises in current workout first
  let matched = exercises.find(
    (ex) =>
      ex.name.toLowerCase().includes(query) ||
      query.includes(ex.name.toLowerCase().split(' ')[0])
  );

  if (!matched) {
    const aliasKey = Object.keys(EXERCISE_ALIASES).find((k) => query.includes(k));
    if (aliasKey) {
      const targetName = EXERCISE_ALIASES[aliasKey];
      matched = exercises.find((ex) => ex.name.toLowerCase() === targetName.toLowerCase());
      return {
        exerciseName: matched ? matched.name : targetName,
        matchedExerciseId: matched?.id,
        weight,
        reps,
      };
    }
  }

  return {
    exerciseName: matched ? matched.name : capitalizeTitle(match[1].trim()),
    matchedExerciseId: matched?.id,
    weight,
    reps,
  };
}
