import { SLACK_APP } from "@/config/slack";

// Link inteligente de download do Slack: manda cada aparelho para a loja certa.
// iPad recente se apresenta como Mac e cai no download para computador (que também serve).
export function GET(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  const destino = /android/i.test(ua) ? SLACK_APP.android : /iphone|ipad|ipod/i.test(ua) ? SLACK_APP.ios : SLACK_APP.computador;
  return new Response(null, {
    status: 302,
    headers: { Location: destino, "Cache-Control": "private, no-store", Vary: "User-Agent" },
  });
}
