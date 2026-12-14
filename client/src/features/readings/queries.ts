import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createReading, deleteReading, getReadings, updateReading } from '../../api/readings';
import type { ReadingInput, Today } from '../../types';

export function useReadings(page: number) {
  return useQuery({
    queryKey: ['readings', page],
    queryFn: () => getReadings(page),
    placeholderData: keepPreviousData,
  });
}

/** The list, the reports and the Today page all depend on readings. */
function useRefreshReadings() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['readings'] });
    void queryClient.invalidateQueries({ queryKey: ['reports'] });
    void queryClient.invalidateQueries({ queryKey: ['today'] });
  };
}

export function useCreateReading() {
  const queryClient = useQueryClient();
  const refreshReadings = useRefreshReadings();
  return useMutation({
    mutationFn: createReading,
    onSuccess: ({ reading }) => {
      // Fills its place on the Today page at once, without waiting for the refresh.
      queryClient.setQueriesData<Today>({ queryKey: ['today'] }, (overview) =>
        overview?.date === reading.date
          ? { ...overview, readings: [...overview.readings, reading] }
          : overview,
      );
      refreshReadings();
    },
  });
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
