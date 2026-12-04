"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { MAX_ARQUIVO, MAX_PARTES, TAMANHO_PARTE } from "@/lib/apresentacoes";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { TAGS } from "@/lib/tags";

// Ações do painel de Apresentações. Todas conferem a sessão do painel.
// O arquivo chega em partes: salvarApresentacao → enviarParte (várias) → concluirEnvio.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Resultado = { erro?: string; id?: string };

const texto = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const atualizar = () => revalidateTag(TAGS.apresentacoes, { expire: 0 });

export async function salvarApresentacao(fd: FormData): Promise<Resultado> {
  await requireAdmin();
  const id = texto(fd, "id");
  const nome = texto(fd, "nome").slice(0, 120);
  const descricao = texto(fd, "descricao").slice(0, 500);
  const url = texto(fd, "url");
  const vaiEnviar = fd.get("temArquivo") === "1";
  const remover = fd.has("removerArquivo") && !vaiEnviar;

  if (id && !UUID.test(id)) return { erro: "Apresentação inválida." };
  if (!nome) return { erro: "Preencha o nome da apresentação." };
  if (url && !/^https?:\/\/\S+$/i.test(url)) return { erro: "O link precisa começar com http:// ou https://." };

  let temArquivoAtual = false;
  if (id) {
    const [atual] = await query<{ tem: boolean }>("select arquivo_envio is not null as tem from apresentacoes where id = $1", [id]);
    if (!atual) return { erro: "Essa apresentação não existe mais. Recarregue a página." };
    temArquivoAtual = atual.tem;
  }
  if (!url && !vaiEnviar && !(temArquivoAtual && !remover)) return { erro: "Informe o link público, o arquivo HTML, ou os dois." };

  const posicao = texto(fd, "position");
  const pos =
    posicao !== "" && Number.isFinite(Number(posicao))
      ? Math.trunc(Number(posicao))
      : (await query<{ n: number }>("select coalesce(max(position), 0) + 1 as n from apresentacoes"))[0].n;
  const valores = [nome, descricao, url || null, fd.has("ativo"), pos];

  let salvo = id;
  if (id) {
    await query("update apresentacoes set nome = $1, descricao = $2, url = $3, ativo = $4, position = $5, updated_at = now() where id = $6", [...valores, id]);
    if (remover) {
      await query("update apresentacoes set arquivo_envio = null, arquivo_nome = null, arquivo_tamanho = null where id = $1", [id]);
      await query("delete from apresentacao_partes where apresentacao_id = $1", [id]);
    }
  } else {
    const [novo] = await query<{ id: string }>("insert into apresentacoes (nome, descricao, url, ativo, position) values ($1, $2, $3, $4, $5) returning id", valores);
    salvo = novo.id;
  }
  atualizar();
  return { id: salvo };
}

export async function enviarParte(fd: FormData): Promise<Resultado> {
  await requireAdmin();
  const id = texto(fd, "id");
  const envio = texto(fd, "envio");
  const indice = Number(fd.get("indice"));
  const parte = fd.get("parte");
  if (!UUID.test(id) || !UUID.test(envio) || !Number.isInteger(indice) || indice < 0 || indice >= MAX_PARTES) return { erro: "Envio inválido." };
  if (!(parte instanceof Blob) || parte.size === 0 || parte.size > TAMANHO_PARTE) return { erro: "Parte do arquivo inválida." };
  await query(
    "insert into apresentacao_partes (apresentacao_id, envio, indice, dados) values ($1, $2, $3, $4) on conflict (apresentacao_id, envio, indice) do update set dados = excluded.dados",
    [id, envio, indice, Buffer.from(await parte.arrayBuffer())],
  );
  return { id };
}

export async function concluirEnvio(id: string, envio: string, partes: number, nomeArquivo: string): Promise<Resultado> {
  await requireAdmin();
  if (!UUID.test(id) || !UUID.test(envio)) return { erro: "Envio inválido." };
  const nome = String(nomeArquivo).replace(/[/\\\u0000-\u001f]/g, "").slice(-150);
  if (!/\.html?$/i.test(nome)) return { erro: "O arquivo precisa ser .html." };

  const [total] = await query<{ n: number; bytes: number }>(
    "select count(*)::int as n, coalesce(sum(octet_length(dados)), 0)::int as bytes from apresentacao_partes where apresentacao_id = $1 and envio = $2",
    [id, envio],
  );
  if (total.n !== partes || total.n === 0) return { erro: "O arquivo não chegou inteiro. Tente enviar de novo." };
  if (total.bytes > MAX_ARQUIVO) return { erro: "Arquivo grande demais." };

  await query("update apresentacoes set arquivo_envio = $1, arquivo_nome = $2, arquivo_tamanho = $3, updated_at = now() where id = $4", [envio, nome, total.bytes, id]);
  // apaga o arquivo anterior e restos de envios que falharam
  await query("delete from apresentacao_partes where apresentacao_id = $1 and envio <> $2", [id, envio]);
  atualizar();
  return { id };
}

export async function excluirApresentacao(fd: FormData) {
  await requireAdmin();
  const id = texto(fd, "id");
  if (UUID.test(id)) {
    await query("delete from apresentacoes where id = $1", [id]);
    atualizar();
  }
  redirect(`/admin/apresentacoes?ok=${encodeURIComponent("Apresentação excluída.")}`);
}
