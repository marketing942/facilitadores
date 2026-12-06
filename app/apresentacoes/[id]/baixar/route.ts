import { hasSession } from "@/lib/auth";
import { query } from "@/lib/db";

// Download do arquivo de uma apresentação. Envia parte por parte (o arquivo pode passar de 4,5 MB).
// Sempre como anexo e em sandbox: o HTML enviado nunca roda no endereço do sistema.
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasSession("site"))) return new Response("Acesso não autorizado.", { status: 401 });
  const { id } = await params;
  if (!UUID.test(id)) return new Response("Arquivo não encontrado.", { status: 404 });

  const [item] = await query<{ arquivo_envio: string; arquivo_nome: string }>(
    "select arquivo_envio, arquivo_nome from apresentacoes where id = $1 and ativo and arquivo_envio is not null",
    [id],
  );
  if (!item) return new Response("Arquivo não encontrado.", { status: 404 });

  // o navegador guarda o arquivo e só pergunta se mudou: se não mudou, nada é lido do banco (304)
  const etag = `"${item.arquivo_envio}"`;
  const cabecalhoComum = { ETag: etag, "Cache-Control": "private, no-cache", "X-Content-Type-Options": "nosniff" };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: cabecalhoComum });

  const partes = await query<{ indice: number }>(
    "select indice from apresentacao_partes where apresentacao_id = $1 and envio = $2 order by indice",
    [id, item.arquivo_envio],
  );

  let i = 0;
  const corpo = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (i >= partes.length) return controller.close();
      const [parte] = await query<{ dados: Buffer }>(
        "select dados from apresentacao_partes where apresentacao_id = $1 and envio = $2 and indice = $3",
        [id, item.arquivo_envio, partes[i++].indice],
      );
      // o arquivo foi trocado ou excluído no meio do download: falha em vez de entregar pela metade
      if (!parte) return controller.error(new Error("Arquivo alterado durante o download."));
      controller.enqueue(new Uint8Array(parte.dados));
    },
  });

  const simples = item.arquivo_nome.replace(/[^\w. -]+/g, "_");
  const completo = encodeURIComponent(item.arquivo_nome).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
  return new Response(corpo, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${simples}"; filename*=UTF-8''${completo}`,
      "Content-Security-Policy": "sandbox",
      ...cabecalhoComum,
    },
  });
}
