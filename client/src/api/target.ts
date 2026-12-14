import type { Target } from '../types';
import { api } from './client';

export const getTarget = () => api<{ target: Target | null }>('/my-target');

export const saveTarget = (target: Target) =>
  api<{ target: Target | null }>('/my-target', 'PUT', target);

export const removeTarget = () => api<void>('/my-target', 'DELETE');
