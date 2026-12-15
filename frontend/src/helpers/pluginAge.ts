const STEPS = [
  { seconds: 365 * 86400, one: "سنة", two: "سنتين", many: "سنوات" },
  { seconds: 30 * 86400, one: "شهر", two: "شهرين", many: "شهور" },
  { seconds: 86400, one: "يوم", two: "يومين", many: "أيام" },
  { seconds: 3600, one: "ساعة", two: "ساعتين", many: "ساعات" },
  { seconds: 60, one: "دقيقة", two: "دقيقتين", many: "دقايق" },
];

function nameCount(step: (typeof STEPS)[number], count: number) {
  if (count === 1) return step.one;
  if (count === 2) return step.two;
  return count <= 10 ? `${count} ${step.many}` : `${count} ${step.one}`;
}

export function describeAge(changedAt: number) {
  const passed = Date.now() / 1000 - changedAt;
  for (const step of STEPS) {
    const count = Math.floor(passed / step.seconds);
    if (count >= 1) return `انحدث قبل ${nameCount(step, count)}`;
  }
  return "انحدث الحين";
}
