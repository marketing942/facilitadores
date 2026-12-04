// Limites e utilidades dos arquivos de apresentação (usado no navegador e no servidor).
export const MAX_ARQUIVO = 25 * 1024 * 1024;
/** Cada parte precisa caber no limite de ~4,5 MB por envio da Vercel. */
export const TAMANHO_PARTE = 3 * 1024 * 1024;
export const MAX_PARTES = Math.ceil(MAX_ARQUIVO / TAMANHO_PARTE);

export const formatarTamanho = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;
