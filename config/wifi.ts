// Redes Wi-Fi, separadas por prédio. Nomes e senhas ficam no banco (settings e tabela wifi_redes) e são
// editados em /admin/wifi. Aqui só ficam os prédios e o texto do QR Code.

/** Prédios da aba Wi-Fi. `setting` é a chave da rede de clientes daquele prédio na tabela settings. */
export const PREDIOS = [
  { nome: "Luiz Gonzaga", slug: "luiz-gonzaga", setting: "wifi_visitantes_lg" },
  { nome: "Getúlio Vargas", slug: "getulio-vargas", setting: "wifi_visitantes" },
] as const;

/** "Universitário" é o nome que o prédio Luiz Gonzaga teve no banco por um tempo (migração 0008). */
export const predioAtual = (nome?: string | null) => (nome === "Universitário" ? "Luiz Gonzaga" : (nome ?? PREDIO_PADRAO));

/** Rede da equipe sem prédio (cadastrada antes da divisão) é do Getúlio Vargas. */
export const PREDIO_PADRAO = "Getúlio Vargas";

export type Predio = (typeof PREDIOS)[number];

export type WifiVisitantes = { nome: string; senha: string };
export type WifiInterna = { id: string; nome: string; senha: string; predio: string };

/** Texto do QR Code padrão de Wi-Fi (Android e iPhone conectam direto ao escanear). */
export function wifiQrPayload(nome: string, senha: string) {
  const esc = (v: string) => v.replace(/([\\;,:"])/g, "\\$1");
  return `WIFI:T:WPA;S:${esc(nome)};P:${esc(senha)};;`;
}
