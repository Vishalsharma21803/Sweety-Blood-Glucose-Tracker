import type { Today } from '../types';
import { api } from './client';

export const getToday = () => api<Today>('/today');
