import { createServer, type ServerResponse } from "node:http";
import { renderToString } from "react-dom/server";
import { backName, listPasses, listStops } from "./api";
import { Departures, ErrorBox, Layout, StopList } from "./App";

const PORT = Number(process.env.TISSEO_FRONT_PORT ?? 3000);
const REFRESH_S = 30;

function send(res: ServerResponse, status: number, body: string, type = "text/html; charset=utf-8") {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
}

const html = (res: ServerResponse, body: string, status = 200) =>
  send(res, status, "<!doctype html>" + body);

const errorPage = (res: ServerResponse, back: string | null, message: string, status: number) =>
  html(
    res,
    renderToString(
      <Layout back={back} title="Erreur">
        <ErrorBox message={message} />
      </Layout>,
    ),
    status,
  );

async function handle(path: string, res: ServerResponse) {
  if (path === "/healthz") return send(res, 200, "ok", "text/plain");

  if (path === "/") {
    const [back, stops] = await Promise.allSettled([backName(), listStops()]);
    const name = back.status === "fulfilled" ? back.value : null;
    if (stops.status === "rejected") return errorPage(res, name, (stops.reason as Error).message, 502);
    return html(
      res,
      renderToString(
        <Layout back={name} title="Arrêts">
          <StopList stops={stops.value} />
        </Layout>,
      ),
    );
  }

  const m = /^\/stop\/([^/]+)$/.exec(path);
  if (m) {
    let id: string;
    try {
      id = decodeURIComponent(m[1]);
    } catch {
      return errorPage(res, null, "Adresse invalide.", 400);
    }
    const [back, stops, passes] = await Promise.allSettled([backName(), listStops(), listPasses(id)]);
    const name = back.status === "fulfilled" ? back.value : null;
    if (passes.status === "rejected") return errorPage(res, name, (passes.reason as Error).message, 502);
    if (passes.value === null) return errorPage(res, name, `Arrêt « ${id} » introuvable.`, 404);
    const stop = stops.status === "fulfilled" ? stops.value.find((s) => s.id === id) : undefined;
    return html(
      res,
      renderToString(
        <Layout back={name} refresh={REFRESH_S} title={stop?.name ?? id}>
          <Departures stop={stop} id={id} passes={passes.value} />
        </Layout>,
      ),
    );
  }

  return errorPage(res, null, "Page introuvable.", 404);
}

createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method Not Allowed", "text/plain");
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  handle(path, res).catch((e) => {
    console.error(e);
    if (!res.headersSent) send(res, 500, "Erreur interne", "text/plain");
    else res.end();
  });
}).listen(PORT, () => {
  console.log(`tisseo-front listening on :${PORT}, back at ${process.env.TISSEO_FRONT_BACK_URL ?? "http://localhost:8080"}`);
});
