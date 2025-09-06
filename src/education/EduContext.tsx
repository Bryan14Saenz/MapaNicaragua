import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface QuizProgress {
  attempts: number;
  bestScore: number; // porcentaje 0..1
  lastScore: number; // porcentaje 0..1
}

interface EduContextValue {
  getProgress: (siteId: string) => QuizProgress | undefined;
  saveAttempt: (siteId: string, scoreRatio: number) => Promise<void>;
  loading: boolean;
}

const EduContext = createContext<EduContextValue | undefined>(undefined);

const STORAGE_KEY = "@mapa_nicaragua_edu_progress";

type ProgressMap = Record<string, QuizProgress>;

export function EduProvider({ children }: { children: React.ReactNode }) {
  const [map, setMap] = useState<ProgressMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") setMap(parsed as ProgressMap);
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  const persist = useCallback(async (next: ProgressMap) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const getProgress = useCallback((siteId: string) => map[siteId], [map]);

  const saveAttempt = useCallback(
    async (siteId: string, scoreRatio: number) => {
      setMap((prev) => {
        const current = prev[siteId];
        const next: QuizProgress = {
          attempts: (current?.attempts ?? 0) + 1,
          lastScore: scoreRatio,
          bestScore: Math.max(current?.bestScore ?? 0, scoreRatio),
        };
        const merged = { ...prev, [siteId]: next };
        persist(merged);
        return merged;
      });
    },
    [persist]
  );

  const value = useMemo(() => ({ getProgress, saveAttempt, loading }), [getProgress, saveAttempt, loading]);

  return <EduContext.Provider value={value}>{children}</EduContext.Provider>;
}

export function useEdu() {
  const ctx = useContext(EduContext);
  if (!ctx) throw new Error("useEdu must be used within EduProvider");
  return ctx;
}
