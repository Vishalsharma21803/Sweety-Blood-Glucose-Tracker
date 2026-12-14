import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createReading, deleteReading, getReadings, updateReading } from '../../api/readings';
import type { ReadingInput } from '../../types';

export function useReadings(page: number) {
  return useQuery({
    queryKey: ['readings', page],
    queryFn: () => getReadings(page),
    placeholderData: keepPreviousData,
  });
}

/** Lists and reports both depend on readings, so both are fetched again. */
function useRefreshReadings() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['readings'] });
    void queryClient.invalidateQueries({ queryKey: ['reports'] });
  };
}

export function useCreateReading() {
  return useMutation({ mutationFn: createReading, onSuccess: useRefreshReadings() });
}

export function useUpdateReading(id: number) {
  return useMutation({
    mutationFn: (input: ReadingInput) => updateReading(id, input),
    onSuccess: useRefreshReadings(),
  });
}

export function useDeleteReading() {
  return useMutation({ mutationFn: deleteReading, onSuccess: useRefreshReadings() });
}
