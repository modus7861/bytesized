import { Redirect, useLocalSearchParams, type Href } from "expo-router";

/** Older links keep working, with their query. */
export const alias = (to: string) => function Alias() { const p = useLocalSearchParams<Record<string, string>>(); const q = new URLSearchParams(Object.entries(p).filter(([k]) => !k.startsWith("+") && k !== "not-found")).toString(); return <Redirect href={`${to}${q ? `?${q}` : ""}` as Href} />; };
