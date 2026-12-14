import type { Slot } from '../constants/readings.ts';

export interface Reading {
  id: number;
  /** 'YYYY-MM-DD' */
  date: string;
  slot: Slot;
  /** mg/dl */
  value: number;
}
