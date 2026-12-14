import { MESSAGES, slotTakenMessage } from '../../constants/messages.ts';
import { MAX_READINGS_PER_DAY, type Slot } from '../../constants/readings.ts';
import { isUniqueViolation } from '../../db/errors.ts';
import type { Reading } from '../../types/reading.ts';
import { AppError } from '../../utils/AppError.ts';
import { clearCachedReports } from '../reports/reports.cache.ts';
import * as repository from './readings.repository.ts';
import type { Pagination, ReadingInput } from './readings.schema.ts';

export async function listReadings(userId: number, pagination: Pagination) {
  const [readings, total] = await Promise.all([
    repository.findPage(userId, pagination),
    repository.countAll(userId),
  ]);
  return {
    readings,
    pagination: { ...pagination, total, totalPages: Math.ceil(total / pagination.limit) },
  };
}

export async function createReading(userId: number, input: ReadingInput): Promise<Reading> {
  await assertSlotIsFree(userId, input);
  const reading = await withSlotConflict(input.slot, () => repository.insert(userId, input));
  await clearCachedReports(userId);
  return reading;
}

export async function updateReading(
  userId: number,
  id: number,
  input: ReadingInput,
): Promise<Reading> {
  if (!(await repository.exists(userId, id))) throw readingNotFound();
  await assertSlotIsFree(userId, input, id);
  const reading = await withSlotConflict(input.slot, () => repository.update(userId, id, input));
  if (!reading) throw readingNotFound();
  await clearCachedReports(userId);
  return reading;
}

export async function deleteReading(userId: number, id: number): Promise<void> {
  if (!(await repository.remove(userId, id))) throw readingNotFound();
  await clearCachedReports(userId);
}

/**
 * A full day is checked first. On a full day every slot is taken, so checking
 * the slot first would mean the "only 4 readings" message is never shown.
 */
async function assertSlotIsFree(userId: number, input: ReadingInput, ignoredId?: number) {
  const usedSlots = await repository.findUsedSlots(userId, input.date, ignoredId);
  if (usedSlots.length >= MAX_READINGS_PER_DAY) {
    throw new AppError(409, 'DAY_FULL', MESSAGES.dayFull, { date: MESSAGES.dayFull });
  }
  if (usedSlots.includes(input.slot)) throw slotTaken(input.slot);
}

/** Covers two requests that both pass the check above at the same moment. */
async function withSlotConflict<T>(slot: Slot, save: () => Promise<T>): Promise<T> {
  try {
    return await save();
  } catch (error) {
    if (isUniqueViolation(error, 'readings_one_per_slot')) throw slotTaken(slot);
    throw error;
  }
}

function slotTaken(slot: Slot) {
  const message = slotTakenMessage(slot);
  return new AppError(409, 'SLOT_TAKEN', message, { slot: message });
}

/** Also used for another user's reading, so its existence is not revealed. */
function readingNotFound() {
  return new AppError(404, 'NOT_FOUND', MESSAGES.readingNotFound);
}
