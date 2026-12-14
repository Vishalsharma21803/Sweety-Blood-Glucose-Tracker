export interface Figures {
  highest: number;
  lowest: number;
  average: number;
}

/** For examples and previews only. Real reports are worked out by the server. */
export function summarise(values: number[]): Figures | undefined {
  if (values.length === 0) return undefined;
  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: values.reduce((sum, value) => sum + value, 0) / values.length,
  };
}
