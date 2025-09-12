import { useMemo } from "react";
import { createDailyRandom } from "@/lib/prng";

export const useDailyRandom = (userId: string | null) => {
  return useMemo(() => createDailyRandom(userId ?? "anon"), [userId]);
};