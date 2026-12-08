// Usado no navegador (botão Copiar) — por isso fora de lib/vendedores.ts, que é server-only.

/**
 * Link de pagamento com a etiqueta do vendedor, preservando o que já estiver na URL (UTMs etc.).
 * Com concurso (produtos que mudam de item no Conta Azul conforme o concurso do aluno), a
 * etiqueta vira `v-<vendedor>--<concurso>`: o Jarvis lê o vendedor antes do `--` e o concurso depois.
 */
export function linkComEtiqueta(url: string, etiqueta: string | null, concurso: string | null = null): string {
  if (!etiqueta) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("src", concurso ? `${etiqueta}--${concurso}` : etiqueta);
    return u.toString();
  } catch {
    return url;
  }
}
