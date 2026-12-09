// Besøkstallene til tallsiden hagefugler.no/tall/. Henter tall fra GoatCounter (jmyosl) med nøkkelen i
// hemmeligheten GOATCOUNTER_TOKEN, og gir dem bare til Jakob (samme sjekk som tall_oversikt() i supabase/tall.sql).
// Utrulles med verify_jwt = false fordi funksjonen sjekker innloggingen selv (og må svare på CORS-forespørselen).
import { createClient } from "jsr:@supabase/supabase-js@2";

const JAKOB = "post.fuglekort@gmail.com";
const GC = "https://jmyosl.goatcounter.com/api/v0";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const svar = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function gc(sti: string, token: string) {
  const r = await fetch(`${GC}${sti}`, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
  if (!r.ok) throw new Error(`GoatCounter ${r.status} på ${sti.split("?")[0]}`);
  return r.json();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return svar({ error: "Ingen tilgang" }, 401);
  const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data, error } = await supa.auth.getUser(jwt);
  const u = data?.user;
  if (error || !u || u.is_anonymous || u.email?.toLowerCase() !== JAKOB || !u.email_confirmed_at) {
    return svar({ error: "Ingen tilgang" }, 403);
  }

  const token = Deno.env.get("GOATCOUNTER_TOKEN");
  if (!token) return svar({ error: "GOATCOUNTER_TOKEN mangler i Supabase" }, 500);

  const naa = new Date();
  const start = new Date(naa.getTime() - 30 * 864e5).toISOString().slice(0, 10) + "T00:00:00Z";
  const q = `start=${encodeURIComponent(start)}&end=${encodeURIComponent(naa.toISOString())}`;
  try {
    // GoatCounter tillater 4 forespørsler i sekundet, så tre etter hverandre er trygt.
    const total = await gc(`/stats/total?${q}`, token);
    const hits = await gc(`/stats/hits?${q}&limit=30`, token);
    const kilder = await gc(`/stats/toprefs?${q}&limit=8`, token);

    const dager = (total.stats ?? []).map((s: { day: string; daily: number }) => ({ dag: s.day, antall: s.daily ?? 0 }));
    const sum = (n: number) => dager.slice(-n).reduce((a: number, d: { antall: number }) => a + d.antall, 0);
    const liste = (hits.hits ?? []) as { path: string; title: string; count: number; event: boolean }[];
    return svar({
      i_dag: sum(1),
      siste_7: sum(7),
      siste_30: total.total ?? sum(31),
      dager,
      sider: liste.filter((h) => !h.event).slice(0, 8).map((h) => ({ sti: h.path, tittel: h.title, antall: h.count })),
      hendelser: Object.fromEntries(liste.filter((h) => h.event).map((h) => [h.path, h.count])),
      kilder: (kilder.stats ?? []).map((k: { name: string; count: number }) => ({ navn: k.name || "Direkte", antall: k.count })),
      hentet: naa.toISOString(),
    });
  } catch (e) {
    return svar({ error: String((e as Error).message ?? e) }, 502);
  }
});
