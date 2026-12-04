import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as svc from '@/services/clubService';
import type { ApplicationStatus, EventInput, GalleryItem, GalleryMetaInput, Voice } from '@/types';

export const qk = {
  events: ['events'] as const,
  seats: ['event-seats'] as const,
  gallery: ['gallery'] as const,
  voices: ['voices'] as const,
  rsvps: ['admin', 'rsvps'] as const,
  applications: ['admin', 'applications'] as const,
  session: ['admin', 'session'] as const,
};

export const useEvents = () => useQuery({ queryKey: qk.events, queryFn: svc.listEvents });
export const useSeatCounts = () => useQuery({ queryKey: qk.seats, queryFn: svc.getSeatCounts });
export const useGallery = () => useQuery({ queryKey: qk.gallery, queryFn: svc.listGallery });
export const useVoices = () => useQuery({ queryKey: qk.voices, queryFn: svc.listVoices });

export function useCreateRsvp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: svc.createRsvp,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.seats });
      qc.invalidateQueries({ queryKey: qk.rsvps });
    },
  });
}

export function useCreateVoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: svc.createVoice,
    onSuccess: (voice) => qc.setQueryData<Voice[]>(qk.voices, (old) => [voice, ...(old ?? []).filter((v) => v.id !== voice.id)]),
  });
}

export function useCreateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: svc.createApplication,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.applications }),
  });
}

/* ---------------- Admin ---------------- */

export function useAdminSession() {
  const qc = useQueryClient();
  useEffect(() => svc.onAdminAuthChange(() => qc.invalidateQueries({ queryKey: ['admin'] })), [qc]);
  return useQuery({ queryKey: qk.session, queryFn: svc.getAdminSession, retry: false });
}

export const useRsvps = (enabled: boolean) => useQuery({ queryKey: qk.rsvps, queryFn: svc.listRsvps, enabled });
export const useApplications = (enabled: boolean) =>
  useQuery({ queryKey: qk.applications, queryFn: svc.listApplications, enabled });

export function useSaveEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ input, id }: { input: EventInput; id?: string }) => svc.saveEvent(input, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.events }),
  });
}

export function useDeleteEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: svc.deleteEvent,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.events });
      qc.invalidateQueries({ queryKey: qk.seats });
      qc.invalidateQueries({ queryKey: qk.rsvps });
    },
  });
}

export function useDeleteRsvp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: svc.deleteRsvp,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.rsvps });
      qc.invalidateQueries({ queryKey: qk.seats });
    },
  });
}

export function useDeleteVoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: svc.deleteVoice,
    onSuccess: (_d, id) => qc.setQueryData<Voice[]>(qk.voices, (old) => (old ?? []).filter((v) => v.id !== id)),
  });
}

export function useSetApplicationStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) => svc.setApplicationStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.applications }),
  });
}

export function useUploadPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, meta }: { file: File; meta: GalleryMetaInput }) => svc.uploadGalleryPhoto(file, meta),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.gallery }),
  });
}

export function useUpdatePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<GalleryMetaInput> }) => svc.updateGalleryItem(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.gallery }),
  });
}

export function useDeletePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (item: GalleryItem) => svc.deleteGalleryItem(item),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.gallery }),
  });
}
