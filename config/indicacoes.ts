// Plano de Indicação (/indicacoes, nos grupos Comercial e Marketing).
// Todo o conteúdo mora aqui, menos a mensagem pronta de WhatsApp, que o administrador edita em
// /admin/indicacoes (as de baixo são o texto inicial, usado enquanto nada foi salvo no painel).

export type Nivel = { nome: "Bronze" | "Prata" | "Ouro"; quantidade: string; legenda: string; premio: string };
export type Passo = { titulo: string; texto: string };

export type Programa = {
  slug: "colegio" | "concursos" | "unicive";
  nome: string;
  /** Nome na aba, no celular */
  curto: string;
  resumo: string;
  link: string;
  niveis: Nivel[];
  /** Observação abaixo dos níveis (o trecho antes dos dois-pontos fica em destaque) */
  notaNiveis?: { destaque: string; texto: string };
  /** Benefício de quem foi indicado (uma linha por item) */
  indicado: { destaque: string; texto: string }[];
  fluxo: Passo[];
  /** Linha acima das regras */
  produtos?: string;
  regras: string[];
  entrega: { texto: string; destaque?: string; observacao?: string };
  checklist?: { titulo: string; blocos: { titulo: string; itens: string[] }[] };
  mensagem: string;
};

export const PROGRAMAS: Programa[] = [
  {
    slug: "colegio",
    nome: "Colégio CPPEM",
    curto: "Colégio",
    resumo: "Indicações para matrícula no Colégio.",
    link: "https://links.cppem.com.br/colegio-indique",
    niveis: [
      { nome: "Bronze", quantidade: "1", legenda: "indicação matriculada", premio: "R$ 100,00 de desconto na primeira mensalidade" },
      { nome: "Prata", quantidade: "2", legenda: "indicações matriculadas", premio: "1 fardamento de Educação Física" },
      { nome: "Ouro", quantidade: "3+", legenda: "indicações matriculadas", premio: "1 fardamento de aulas teóricas + 1 agasalho" },
    ],
    notaNiveis: { destaque: "A partir da 3ª indicação:", texto: "R$ 100,00 de desconto na primeira mensalidade por cada pessoa indicada." },
    indicado: [{ destaque: "R$ 100 de desconto na matrícula.", texto: "" }],
    fluxo: [
      { titulo: "Receber indicação", texto: "Envio pelo link do programa." },
      { titulo: "Verificar e atender", texto: "A equipe verifica e atende a família." },
      { titulo: "Confirmar matrícula", texto: "Matrícula confirmada entra no placar." },
      { titulo: "Conceder benefício", texto: "A escola confirma e aplica ou entrega o benefício." },
    ],
    regras: [
      "Somente indicações com **matrícula confirmada** entram no placar.",
      "Em caso de dúvidas, a equipe valida o nível no momento da confirmação da matrícula.",
      "Benefícios e critérios podem ser ajustados conforme campanha vigente.",
    ],
    entrega: { texto: "A escola confirma o benefício e faz a entrega/aplicação do desconto." },
    checklist: {
      titulo: "Entrega dos benefícios · checklist interno",
      blocos: [
        {
          titulo: "Fardamentos",
          itens: [
            "Confirmar matrícula + nível do indicador.",
            "Confirmar itens do benefício (Educação Física / Teóricas).",
            "Separar e registrar entrega (retirada/entrega combinada com a família).",
          ],
        },
        {
          titulo: "Desconto de mensalidade · a partir do Nível 3+",
          itens: [
            "Confirmar matrícula(s) e quantidade de indicações válidas.",
            "Aplicar **R$ 100,00 de desconto** na **primeira mensalidade** para cada indicação válida a partir da 3ª.",
          ],
        },
      ],
    },
    mensagem: `_Notícia boa!_

Você pode participar do programa de indicação do Colégio e ganhar benefícios conforme suas indicações virarem matrícula.

Confira e faça suas indicações por aqui:

https://links.cppem.com.br/colegio-indique`,
  },
  {
    slug: "concursos",
    nome: "CPPEM Concursos",
    curto: "Concursos",
    resumo: "Indicações para produtos elegíveis do preparatório.",
    link: "https://links.cppem.com.br/cppem-indique",
    niveis: [
      { nome: "Bronze", quantidade: "1", legenda: "compra confirmada", premio: "Material Digital + R$ 50 em Créditos CPPEM" },
      { nome: "Prata", quantidade: "2", legenda: "compras confirmadas", premio: "R$ 100 em Créditos CPPEM" },
      { nome: "Ouro", quantidade: "3", legenda: "compras confirmadas", premio: "15% OFF qualquer produto + Descontão em cursos de nível superior" },
    ],
    notaNiveis: { destaque: "Créditos CPPEM", texto: "é o valor que a pessoa tem para utilizar de desconto em nossos produtos." },
    indicado: [{ destaque: "10% OFF", texto: "na primeira compra de qualquer produto." }],
    fluxo: [
      { titulo: "Receber indicação", texto: "Envio pelo link do programa." },
      { titulo: "Validar o lead", texto: "Liderança verifica os sistemas do CPPEM." },
      { titulo: "Confirmar compra", texto: "Somente compra confirmada entra no placar." },
      { titulo: "Conceder benefício", texto: "Conferir o nível e os benefícios da campanha." },
    ],
    produtos: "Turma Presencial · Curso Online · Mentorias",
    regras: [
      "Se o indicado **já estiver em algum formulário, sistema, CRM ou WhatsApp do CPPEM**, o indicador não é apto ao prêmio (evita falsas indicações).",
      "A verificação deve ser feita por um coordenador ou liderança (Tecnologia, CRM ou Vendas).",
      "Somente a compra confirmada entra no placar. Os benefícios podem variar conforme campanha vigente.",
    ],
    entrega: {
      texto: "Conferir o nível após a compra confirmada e os benefícios da campanha vigente.",
      observacao: "O documento original não especifica o responsável nem o procedimento de liberação dos créditos e demais benefícios.",
    },
    mensagem: `_Notícia boa!_

Você pode participar do programa de indicação do CPPEM e alguns prêmios e benefícios para você e pra quem indicar.

Clique nesse link e veja como funciona:

https://links.cppem.com.br/cppem-indique`,
  },
  {
    slug: "unicive",
    nome: "UNICIVE",
    curto: "UNICIVE",
    resumo: "Indicações para matrícula em cursos elegíveis.",
    link: "https://links.cppem.com.br/unicv-indique",
    niveis: [
      { nome: "Bronze", quantidade: "1", legenda: "matrícula confirmada", premio: "R$ 50,00" },
      { nome: "Prata", quantidade: "2", legenda: "matrículas confirmadas", premio: "R$ 100,00" },
      { nome: "Ouro", quantidade: "3", legenda: "matrículas confirmadas", premio: "R$ 150,00" },
    ],
    indicado: [
      { destaque: "60% de desconto na matrícula:", texto: "de R$ 250 por R$ 99,90." },
      { destaque: "73% de desconto na mensalidade:", texto: "de R$ 649,90 por R$ 149,90." },
    ],
    fluxo: [
      { titulo: "Receber indicação", texto: "Envio dos contatos pelo link do programa." },
      { titulo: "Validar e atender", texto: "Liderança verifica elegibilidade; equipe atende." },
      { titulo: "Confirmar matrícula", texto: "Somente matrícula confirmada entra no placar." },
      { titulo: "Pagar o prêmio", texto: "Encaminhar a chave Pix ao gestor financeiro." },
    ],
    regras: [
      "O indicado precisa se matricular em algum curso com **matrícula acima de R$ 99**.",
      "Se o indicado **já estiver em algum formulário, sistema, CRM ou WhatsApp**, o indicador não é apto ao prêmio (evita falsas indicações).",
      "A verificação deve ser feita por um coordenador ou liderança (Tecnologia, CRM ou Vendas).",
      "A premiação é por quantidade de matrículas confirmadas (1ª, 2ª, 3ª).",
    ],
    entrega: {
      destaque: "Como pagamos o prêmio:",
      texto: "enviar a chave Pix do indicador para o gestor financeiro. O gestor financeiro realiza o pagamento.",
    },
    mensagem: `_Notícia boa!_

Você pode participar do programa de indicação da *Unicive Caruaru* e alguns prêmios e benefícios para você e pra quem indicar.

Clique nesse link e veja como funciona:

https://links.cppem.com.br/unicv-indique`,
  },
];

/** Chave da tabela settings com as mensagens editadas: { colegio, concursos, unicive }. */
export const CHAVE_MENSAGENS = "indicacao_mensagens";
