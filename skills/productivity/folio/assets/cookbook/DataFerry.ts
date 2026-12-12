// Fictional arrivals just before each half-hourly sailing, from 06:00 through 11:30.
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const arrivals = [
  [23, 36, 49, 58, 71, 83, 65, 57, 45, 43, 38, 26],
  [26, 33, 48, 60, 72, 86, 62, 55, 48, 46, 39, 33],
  [28, 34, 47, 61, 76, 124, 74, 52, 48, 43, 36, 27],
  [25, 32, 43, 59, 70, 84, 63, 54, 50, 44, 36, 28],
  [25, 36, 52, 59, 74, 80, 67, 50, 46, 42, 34, 32],
  [18, 22, 28, 30, 34, 44, 49, 50, 58, 57, 49, 44],
  [15, 19, 24, 29, 37, 40, 44, 51, 52, 46, 42, 45],
];

export function clock(minutes: number) {
  const t = Math.round(minutes);
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}

export const departures = arrivals[0].map((_, i) => clock(360 + 30 * i));

function simulate(day: number, seats: number, growth: number) {
  let queue = 0;
  return arrivals[day].map((riders, i) => {
    const incoming = Math.round(riders * (100 + growth) / 100);
    const previous = queue;
    const boarded = Math.min(incoming + previous, seats);
    queue = incoming + previous - boarded;
    return { day, time: departures[i], minute: 360 + 30 * i, incoming, previous, boarded, queue };
  });
}

export const week = days.flatMap((_, day) => simulate(day, 80, 0));
export const backlog = week.filter(row => row.day === 2 && row.queue > 0).map(row => ({
  label: row.queue + " waiting", start: row.minute, end: row.minute + 30,
  detail: row.previous + " carried over + " + row.incoming + " new − " + row.boarded + " boarded.",
}));

export function project({ seats, growth }: Record<string, number>) {
  const runs = simulate(2, seats, growth);
  return {
    peak: Math.max(...runs.map(run => run.queue)),
    hours: runs.reduce((total, run) => total + run.queue * .5, 0),
  };
}
