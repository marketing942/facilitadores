import "server-only";

import { unstable_cache } from "next/cache";

/*
 * Produtos que mudam de item no Conta Azul conforme o concurso do aluno (ex.:
 * Caveira Dourada → TURMA PMPE ou TURMA PCPE). Ao copiar o link de um desses, a
 * página pergunta "Qual concurso?" e a etiqueta vira `v-<vendedor>--<chave>`.
 *
 * A lista vem do Jarvis (Comercial › Produtos no CA), onde o gestor cadastra os
 * concursos de cada produto: GET https://jarvis.cppem.com.br/api/vendedores/concursos.
 * Só aparecem marcas que o Jarvis já lança pelo painel.
 *
 * Sem reserva local de propósito: se o Jarvis estiver fora do ar, a página não
 * pergunta nada e o link sai só com o vendedor — o Jarvis usa o item padrão do
 * produto, o mesmo de quem não escolhe.
 */
export type OpcaoConcurso = { chave: string; rotulo: string };
export type ProdutoConcursos = {
  /** `marketplace_id` do produto na Guru (o mesmo `CatalogItem.productId`). */
  produtoId: string;
  /** Rótulo da 1ª opção: usa o item padrão, link sem concurso. */
  padrao: string | null;
  concursos: OpcaoConcurso[];
};

const JARVIS_URL = "https://jarvis.cppem.com.br/api/vendedores/concursos";
const CHAVE = /^[a-z0-9-]{1,24}$/;

async function buscar(): Promise<ProdutoConcursos[]> {
  const res = await fetch(JARVIS_URL, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Jarvis respondeu ${res.status}`);
  const json = (await res.json()) as {
    produtos?: { produto_id?: string; padrao?: string | null; concursos?: { chave?: string; rotulo?: string }[] }[];
  };
  return (json.produtos ?? []).flatMap((p) => {
    const concursos = (p.concursos ?? []).flatMap((c) =>
      c.chave && CHAVE.test(c.chave) && c.rotulo?.trim() ? [{ chave: c.chave, rotulo: c.rotulo.trim() }] : [],
    );
    return p.produto_id && concursos.length
      ? [{ produtoId: String(p.produto_id), padrao: p.padrao?.trim() || null, concursos }]
      : [];
  });
}

const buscarComCache = unstable_cache(buscar, ["concursos-jarvis"], { revalidate: 300 });

/** Nunca falha: sem o Jarvis, nenhum produto pergunta o concurso. */
export async function getConcursos(): Promise<ProdutoConcursos[]> {
  try {
    return await buscarComCache();
  } catch {
    return [];
  }
}
