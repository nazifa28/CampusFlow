import { useQuery } from "@tanstack/react-query";
import api from "../api";

export const useEvents = (params) =>
  useQuery({
    queryKey: ["events", params],
    queryFn: async () => (await api.get("/events", { params })).data
  });

export const useEvent = (id) =>
  useQuery({
    queryKey: ["event", id],
    enabled: Boolean(id),
    queryFn: async () => (await api.get(`/events/${id}`)).data
  });

export const useMyRsvps = () =>
  useQuery({
    queryKey: ["my-rsvps"],
    queryFn: async () => (await api.get("/users/rsvp-history")).data
  });
