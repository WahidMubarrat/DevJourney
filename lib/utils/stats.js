function dateKey(value) {
  return new Date(`${value}T00:00:00`).toISOString().slice(0, 10);
}

export function activityStreak(activeDates, today = new Date()) {
  const active = new Set((activeDates || []).map(dateKey));
  const current = new Date(today);
  current.setHours(0, 0, 0, 0);
  const todayKey = current.toISOString().slice(0, 10);
  const yesterday = new Date(current);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);
  if (!active.has(todayKey) && !active.has(yesterdayKey)) return 0;
  if (!active.has(todayKey)) current.setDate(current.getDate() - 1);

  let streak = 0;
  while (active.has(current.toISOString().slice(0, 10))) {
    streak += 1;
    current.setDate(current.getDate() - 1);
  }
  return streak;
}

export function chartItems(value) {
  return Object.entries(value || {})
    .map(([label, count]) => ({ label, count: Number(count) }))
    .sort((a, b) => b.count - a.count);
}
