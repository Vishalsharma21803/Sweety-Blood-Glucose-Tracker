/** Which of the four times of day fits an hour from 0 to 23. */
export function slotIndexAt(hour: number): number {
  if (hour < 4) return 3;
  if (hour < 9) return 0;
  if (hour < 13) return 1;
  if (hour < 19) return 2;
  return 3;
}

export function greetingAt(hour: number): string {
  if (hour >= 4 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}
