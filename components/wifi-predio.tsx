import QRCode from "qrcode";
import { CopyButton } from "@/components/copy-button";
import { EquipeForm } from "@/components/equipe-form";
import { SecretField } from "@/components/secret-field";
import { wifiQrPayload, type Predio, type WifiInterna, type WifiVisitantes } from "@/config/wifi";

/** Wi-Fi de um prédio: rede de clientes (senha e QR Code à vista) e redes da equipe (só com a senha da equipe). */
export async function WifiPredio({
  predio,
  clientes,
  equipe,
  liberado,
}: {
  predio: Predio;
  clientes: WifiVisitantes;
  equipe: WifiInterna[];
  liberado: boolean;
}) {
  const qr = clientes.nome
    ? await QRCode.toString(wifiQrPayload(clientes.nome, clientes.senha), { type: "svg", margin: 0, errorCorrectionLevel: "M" })
    : "";

  return (
    <>
      <section aria-labelledby={`clientes-${predio.slug}`} className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <h2 id={`clientes-${predio.slug}`} className="ui-label text-sm text-gold-light">
          Rede para clientes
        </h2>

        {clientes.nome ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="space-y-4">
              <div>
                <p className="ui-label text-[11px] text-muted">Nome da rede</p>
                <p className="mt-1 break-words font-display text-xl font-bold text-ink sm:text-2xl">{clientes.nome}</p>
                <CopyButton value={clientes.nome} label="Copiar nome" className="mt-2" />
              </div>
              <div>
                <p className="ui-label text-[11px] text-muted">Senha</p>
                <p className="mt-1 break-all font-mono text-lg text-gold-pale sm:text-xl">{clientes.senha}</p>
                <CopyButton value={clientes.senha} label="Copiar senha" className="mt-2" />
              </div>
            </div>

            <figure className="mx-auto w-full max-w-[260px] sm:mx-0">
              <div
                role="img"
                aria-label={`QR Code para conectar na rede ${clientes.nome}`}
                className="rounded-xl bg-white p-4 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: qr }}
              />
              <figcaption className="mt-2 text-center text-xs text-soft">Aponte a câmera do celular para se conectar</figcaption>
            </figure>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">Rede de clientes ainda não cadastrada.</p>
        )}
      </section>

      <section aria-labelledby={`equipe-${predio.slug}`} className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <h2 id={`equipe-${predio.slug}`} className="ui-label text-sm text-gold-light">
          Redes da equipe
        </h2>
        <p className="mt-1 text-sm text-soft">Só para a equipe. Não passe estas senhas para clientes.</p>
        {liberado ? (
          <div className="mt-4 space-y-3">
            {equipe.map((rede) => (
              <SecretField key={rede.id} label={`Wi-Fi ${rede.nome}`} value={rede.senha} />
            ))}
            {equipe.length === 0 && <p className="text-sm text-muted">Nenhuma rede da equipe cadastrada neste prédio.</p>}
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-ink-soft">Digite a senha da equipe para ver as senhas.</p>
            <EquipeForm />
          </>
        )}
      </section>
    </>
  );
}
