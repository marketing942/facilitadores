// Transforma texto colado em Markdown. Usado no cadastro de prompts (roda no navegador e no servidor).

/** Texto simples colado: só arruma o que atrapalha, sem reescrever o prompt. */
export function limparMarkdown(texto: string): string {
  return texto
    .replace(/^﻿/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/ /g, " ")
    .replace(/^([ \t]*)[•●▪◦‣][ \t]*/gm, "$1- ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Nome sugerido: o primeiro título "#" ou, sem título, a primeira linha escrita. */
export function tituloDe(markdown: string): string {
  const linha = markdown.match(/^#{1,6}[ \t]+(.+)$/m)?.[1] ?? markdown.split("\n").find((l) => l.trim()) ?? "";
  return linha.replace(/^[\s#>*-]+/, "").replace(/\*\*|__|`/g, "").trim().slice(0, 120);
}

const BLOCOS = new Set(["P", "DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "BLOCKQUOTE", "FIGURE"]);

function converter(no: Node): string {
  if (no.nodeType === Node.TEXT_NODE) return (no.textContent ?? "").replace(/\s+/g, " ");
  if (!(no instanceof HTMLElement)) return "";
  const tag = no.tagName;
  if (tag === "STYLE" || tag === "SCRIPT" || tag === "META" || tag === "TITLE") return "";
  if (tag === "BR") return "\n";
  if (tag === "HR") return "\n\n---\n\n";
  if (tag === "PRE") return `\n\n\`\`\`\n${(no.textContent ?? "").replace(/\n+$/, "")}\n\`\`\`\n\n`;

  if (tag === "UL" || tag === "OL") {
    let n = 0;
    const itens = [...no.children].map((li) => {
      if (li.tagName !== "LI") return converter(li).trim();
      const marca = tag === "OL" ? `${++n}. ` : "- ";
      const corpo = converter(li).trim().replace(/\n{2,}/g, "\n").replace(/\n/g, "\n  ");
      return marca + corpo;
    });
    return `\n\n${itens.join("\n")}\n\n`;
  }

  if (tag === "TABLE") {
    const linhas = [...no.querySelectorAll("tr")].map(
      (tr) => `| ${[...tr.children].map((c) => converter(c).trim().replace(/\n+/g, " ").replace(/\|/g, "\\|")).join(" | ")} |`,
    );
    if (linhas.length) linhas.splice(1, 0, `|${" --- |".repeat(no.querySelector("tr")!.children.length)}`);
    return `\n\n${linhas.join("\n")}\n\n`;
  }

  const dentro = [...no.childNodes].map(converter).join("");
  const miolo = dentro.trim();
  if (/^H[1-6]$/.test(tag)) return miolo ? `\n\n${"#".repeat(Number(tag[1]))} ${miolo}\n\n` : "";

  // Google Docs embrulha tudo num <b> sem negrito; por isso o peso do estilo manda
  const peso = no.style.fontWeight;
  const negrito = peso ? peso === "bold" || Number(peso) >= 600 : tag === "B" || tag === "STRONG";
  const italico = tag === "I" || tag === "EM" || no.style.fontStyle === "italic";
  if ((negrito || italico) && miolo && !miolo.includes("\n")) {
    const marca = `${negrito ? "**" : ""}${italico ? "*" : ""}`;
    const fim = [...marca].reverse().join("");
    return dentro.replace(miolo, () => `${marca}${miolo}${fim}`);
  }

  return BLOCOS.has(tag) ? `\n\n${dentro}\n\n` : dentro;
}

/**
 * Texto formatado (Google Docs, Word, site, ChatGPT) vira Markdown, mantendo títulos, listas e negrito.
 * Devolve null quando não há formatação de verdade, para o texto simples ser colado como está.
 */
export function htmlParaMarkdown(html: string): string | null {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  const formatado =
    body.querySelector("h1,h2,h3,h4,h5,h6,ul,ol,table,strong,em") ||
    [...body.querySelectorAll<HTMLElement>("b,i,span")].some(
      (e) => (e.tagName !== "SPAN" && !e.id.startsWith("docs-internal")) || Number(e.style.fontWeight) >= 600,
    );
  // editores de código também mandam HTML (só cores): nesse caso o texto simples é o certo
  if (!formatado || body.querySelector('[style*="monospace"], [style*="Menlo"], [style*="Consolas"]')) return null;
  return limparMarkdown(converter(body).replace(/^[ \t]+(?=#|\*\*)/gm, ""));
}
