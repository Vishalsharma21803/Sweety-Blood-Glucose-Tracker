import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getMyDoctor,
  getPatient,
  getPatients,
  linkMyDoctor,
  searchDoctors,
  unlinkMyDoctor,
} from '../../api/doctor';

const MY_DOCTOR_KEY = ['my-doctor'];

export function useDoctors(search: string, page: number) {
  return useQuery({
    queryKey: ['doctors', search, page],
    queryFn: () => searchDoctors(search, page),
    placeholderData: keepPreviousData,
  });
}

export function useMyDoctor() {
  return useQuery({ queryKey: MY_DOCTOR_KEY, queryFn: getMyDoctor });
}

export function useLinkDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: linkMyDoctor,
    onSuccess: (data) => queryClient.setQueryData(MY_DOCTOR_KEY, data),
  });
}

export function useUnlinkDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unlinkMyDoctor,
    onSuccess: () => queryClient.setQueryData(MY_DOCTOR_KEY, { doctor: null }),
  });
}

export function usePatients() {
  return useQuery({ queryKey: ['patients'], queryFn: getPatients });
}

export function usePatient(id: string) {
  return useQuery({ queryKey: ['patients', id], queryFn: () => getPatient(id) });
}
