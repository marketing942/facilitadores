// Memória de curto prazo das sessões do site já conferidas, por instância do servidor.
// Sem isso, cada página, cada pré-carregamento de link e cada arquivo passava por uma consulta ao banco.
// Efeito colateral aceito: ao trocar a senha do site, uma instância pode aceitar a sessão antiga por até 60 s.
// Não importa nada de fora: dá para testar isolado.

const TTL_VALIDA_MS = 60_000;
const TTL_INVALIDA_MS = 30_000;
const LIMITE = 1000;

const conferidas = new Map<string, { valida: boolean; ate: number }>();
const emAndamento = new Map<string, Promise<boolean>>();

export async function sessaoConferida(chave: string, consultar: () => Promise<boolean>): Promise<boolean> {
  const guardada = conferidas.get(chave);
  if (guardada && guardada.ate > Date.now()) return guardada.valida;

  // várias requisições com o mesmo cookie ao mesmo tempo (links pré-carregados) viram uma consulta só
  let pendente = emAndamento.get(chave);
  if (!pendente) {
    pendente = consultar()
      .then((valida) => {
        if (conferidas.size >= LIMITE) conferidas.delete(conferidas.keys().next().value as string);
        conferidas.set(chave, { valida, ate: Date.now() + (valida ? TTL_VALIDA_MS : TTL_INVALIDA_MS) });
        return valida;
      })
      .finally(() => emAndamento.delete(chave));
    emAndamento.set(chave, pendente);
  }
  return pendente;
}
