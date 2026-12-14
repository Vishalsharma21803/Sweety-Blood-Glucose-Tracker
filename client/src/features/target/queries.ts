import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getTarget, removeTarget, saveTarget } from '../../api/target';

const TARGET_KEY = ['my-target'];

export function useTarget() {
  return useQuery({ queryKey: TARGET_KEY, queryFn: getTarget });
}

export function useSaveTarget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveTarget,
    onSuccess: (data) => queryClient.setQueryData(TARGET_KEY, data),
  });
}

export function useRemoveTarget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeTarget,
    onSuccess: () => queryClient.setQueryData(TARGET_KEY, { target: null }),
  });
}
