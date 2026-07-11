import { useState, useRef } from "react";
import { Trash2, Upload, UserSquare2 } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Field from "../../components/ui/Field";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import Badge from "../../components/ui/Badge";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

// Converte um arquivo de imagem escolhido pelo administrador em uma
// string base64, para guardar direto no banco de dados (sem precisar
// de um serviço externo de armazenamento de arquivos).
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Vitrine: endereço, horário, texto de apresentação e a galeria de
// fotos — aparece na página inicial (dados básicos) e, com mais
// detalhe, na aba "Vitrine" da área do cliente. Cada foto pode ser
// marcada como de um barbeiro específico (ou "Geral", do salão).
export default function Vitrine({ shopInfo, gallery, barbers, saveShopInfo, addGalleryPhoto, removeGalleryPhoto, notify }) {
  const [info, setInfo] = useState(shopInfo);
  const [uploadBarberId, setUploadBarberId] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const submitInfo = async (e) => {
    e.preventDefault();
    await saveShopInfo(info);
    notify("Informações da vitrine atualizadas");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      notify("Imagem muito grande — use uma foto de até 2MB");
      return;
    }
    setUploading(true);
    try {
      const imageBase64 = await fileToBase64(file);
      await addGalleryPhoto({ imageBase64, caption: "", barberId: uploadBarberId || null });
      notify("Foto adicionada à galeria");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removePhoto = async (id) => {
    await removeGalleryPhoto(id);
    notify("Foto removida");
  };

  const barberName = (id) => barbers.find((b) => b.id === id)?.name;

  return (
    <div className="fade-up">
      <PageHeader eyebrow="Cartão de visita" title="Vitrine" />
      <p className="text-sm mb-6" style={{ color: "var(--text-dim)" }}>
        Endereço, horário e apresentação aparecem na página inicial do site. A galeria completa,
        organizada por barbeiro, aparece na aba "Vitrine" que os clientes veem depois de entrar.
      </p>

      <form onSubmit={submitInfo} className="ticket p-5 flex flex-col gap-3 mb-8 max-w-lg">
        <Field label="Endereço">
          <Input value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} placeholder="Rua Exemplo, 123 — Centro, Sua Cidade" />
        </Field>
        <Field label="Horário de funcionamento">
          <Input value={info.hours} onChange={(e) => setInfo({ ...info, hours: e.target.value })} placeholder="Seg a Sáb, 9h às 19h" />
        </Field>
        <Field label="Sobre a barbearia">
          <textarea
            value={info.about}
            onChange={(e) => setInfo({ ...info, about: e.target.value })}
            placeholder="Um texto curto contando a história ou o diferencial do salão..."
            rows={3}
            className="rounded-md px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition-colors resize-none"
            style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }}
          />
        </Field>
        <Button className="mt-1 w-fit" type="submit">Salvar informações</Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h3 className="bb-display text-xl" style={{ color: "var(--gold)" }}>Galeria de fotos</h3>
        <div className="flex flex-wrap items-center gap-2">
          {barbers.length > 0 && (
            <Select value={uploadBarberId} onChange={(e) => setUploadBarberId(e.target.value)}>
              <option value="">Geral (sem barbeiro)</option>
              {barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload size={14} /> {uploading ? "Enviando..." : "Adicionar foto"}
          </Button>
        </div>
      </div>

      {gallery.length === 0 ? (
        <EmptyState text="Nenhuma foto na galeria ainda. Adicione fotos de cortes para atrair novos clientes." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {gallery.map((g) => (
            <div key={g.id} className="relative group rounded-lg overflow-hidden ticket p-0">
              <img src={g.imageBase64} alt={g.caption || "Foto do trabalho"} className="w-full h-32 object-cover" />
              {g.barberId && (
                <div className="absolute bottom-1.5 left-1.5">
                  <Badge color="var(--gold)"><UserSquare2 size={10} className="inline -mt-0.5 mr-0.5" />{barberName(g.barberId) || "—"}</Badge>
                </div>
              )}
              <button
                onClick={() => removePhoto(g.id)}
                className="absolute top-1.5 right-1.5 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: "#0a0908cc", color: "var(--rust)" }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
