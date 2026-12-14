import { PAGE_SIZE } from '../constants/readings';
import type { Reading, ReadingInput, ReadingsPage } from '../types';
import { api } from './client';

export const getReadings = (page: number) =>
  api<ReadingsPage>(`/readings?page=${page}&limit=${PAGE_SIZE}`);

export const createReading = (input: ReadingInput) =>
  api<{ reading: Reading }>('/readings', 'POST', input);

export const updateReading = (id: number, input: ReadingInput) =>
  api<{ reading: Reading }>(`/readings/${id}`, 'PUT', input);

export const deleteReading = (id: number) => api<void>(`/readings/${id}`, 'DELETE');
