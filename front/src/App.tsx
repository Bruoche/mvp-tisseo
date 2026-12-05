import type { ReactNode } from "react";
import type { Stop } from "./api";
import { countdown, nowMinutes, parsePass } from "./time";

const css = `
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;background:#f4f4f6;color:#1d1d26}
header{background:#e2001a;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:14px 24px}
header a{color:#fff;text-decoration:none;font-weight:700;font-size:1.3rem}
.badge{font:12px ui-monospace,monospace;background:rgba(0,0,0,.28);padding:4px 10px;border-radius:12px}
.badge.down{background:#000}
main{max-width:720px;margin:24px auto;padding:0 16px}
ul{list-style:none;padding:0;margin:0;display:grid;gap:8px}
li a{display:flex;justify-content:space-between;background:#fff;border-radius:8px;padding:14px 16px;color:inherit;text-decoration:none;box-shadow:0 1px 2px rgba(0,0,0,.08)}
li a:hover{box-shadow:0 0 0 2px #e2001a}
.id{color:#777;font:13px ui-monospace,monospace}
.row{display:flex;justify-content:space-between;background:#fff;border-radius:8px;padding:14px 16px;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.row b{font-size:1.2rem}.row.next{border-left:6px solid #e2001a}
.muted{color:#777}.err{background:#fff0f0;border:1px solid #e2001a;padding:16px;border-radius:8px}
`;

export function Layout(props: { back: string | null; refresh?: number; title: string; children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        {props.refresh ? <meta httpEquiv="refresh" content={String(props.refresh)} /> : null}
        <title>{`${props.title} · Tisseo`}</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <header>
          <a href="/">Tisseo</a>
          <span className={props.back ? "badge" : "badge down"} title="Instance du back ayant répondu">
            back: {props.back ?? "injoignable"}
          </span>
        </header>
        <main>{props.children}</main>
      </body>
    </html>
  );
}

export function StopList({ stops }: { stops: Stop[] }) {
  return (
    <>
      <h1>Arrêts</h1>
      <ul>
        {stops.map((s) => (
          <li key={s.id}>
            <a href={`/stop/${encodeURIComponent(s.id)}`}>
              <span>{s.name}</span>
              <span className="id">{s.id}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Departures(props: { stop: Stop | undefined; id: string; passes: string[] }) {
  const now = nowMinutes();
  const upcoming = props.passes
    .map((raw) => ({ raw, at: parsePass(raw) }))
    .filter((p): p is { raw: string; at: number } => p.at !== null && p.at >= now)
    .slice(0, 10);
  return (
    <>
      <p>
        <a href="/">← Arrêts</a>
      </p>
      <h1>{props.stop?.name ?? props.id}</h1>
      {upcoming.length === 0 ? (
        <p className="muted">Plus de passage prévu aujourd'hui.</p>
      ) : (
        <ul>
          {upcoming.map((p, i) => (
            <li key={p.raw}>
              <div className={i === 0 ? "row next" : "row"}>
                <b>{p.raw}</b>
                <span>{countdown(p.at - now)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="muted">Actualisation automatique toutes les 30 s.</p>
    </>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return <div className="err">{message}</div>;
}
