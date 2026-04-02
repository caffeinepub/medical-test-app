import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Patient, TestSession } from "../backend.d";
import { useActor } from "./useActor";

export function useSavePatient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (patient: Patient) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.savePatient(patient);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
}

export function useSaveTestSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (session: TestSession) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.saveTestSession(session);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testSessions"] });
    },
  });
}
