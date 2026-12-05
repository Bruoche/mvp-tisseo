// Stand-in for the Go back, for local front development.
export {}; // module scope: avoids clashing with the DOM global `name`

const name = process.env.TISSEO_BACK_SERV_NAME ?? "fake-back-1";
const stops = ["Plantanes", "Glamancourt", "Morneaux"].map((n, i) => ({
  id: `S31${String(i + 1).padStart(3, "0")}`,
  name: n,
}));
const passes = Array.from({ length: 40 }, (_, i) => {
  const t = 6 * 60 + i * 30;
  return `${Math.floor(t / 60) % 24}h${String(t % 60).padStart(2, "0")}`;
});

Bun.serve({
  port: Number(process.env.TISSEO_BACK_PORT ?? 8080),
  fetch(req) {
    const p = new URL(req.url).pathname;
    if (p === "/server") return new Response(name);
    if (p === "/health") return new Response("ok");
    if (p === "/stops/") return Response.json(stops);
    const m = /^\/stop\/(.+)$/.exec(p);
    if (m) {
      return stops.some((s) => s.id === m[1])
        ? Response.json(passes)
        : Response.json({ error: "not found" }, { status: 404 });
    }
    return new Response("not found", { status: 404 });
  },
});
