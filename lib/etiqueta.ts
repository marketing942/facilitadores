// Usado no navegador (botão Copiar) — por isso fora de lib/vendedores.ts, que é server-only.

/** Link de pagamento com a etiqueta do vendedor, preservando o que já estiver na URL (UTMs etc.). */
export function linkComEtiqueta(url: string, etiqueta: string | null): string {
  if (!etiqueta) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("src", etiqueta);
    return u.toString();
  } catch {
    return url;
  }
}
