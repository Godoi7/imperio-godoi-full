import { MapPin, Clock, UserSquare2, Sparkles } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";

// Vitrine: informações da barbearia e a galeria de fotos, organizada
// por barbeiro — cada barbeiro tem sua própria "seção" de trabalhos,
// além de uma seção "Geral" para fotos do salão como um todo.
export default function ClientVitrine({ shopInfo, gallery, barbers }) {
  const hasInfo = shopInfo?.address || shopInfo?.hours || shopInfo?.about;

  const generalPhotos = gallery.filter((g) => !g.barberId);
  const byBarber = barbers.map((b) => ({
    barber: b,
    photos: gallery.filter((g) => g.barberId === b.id),
  }));

  return (
    <div className="fade-up">
      <PageHeader eyebrow="Conheça o salão" title="Vitrine" />

      {hasInfo && (
        <div className="ticket p-4 mb-8 flex flex-col gap-2">
          {shopInfo.about && <p className="text-sm" style={{ color: "var(--text-dim)" }}>{shopInfo.about}</p>}
          <div className="flex flex-wrap gap-4 text-xs" style={{ color: "var(--text-dim)" }}>
            {shopInfo.address && <span className="flex items-center gap-1.5"><MapPin size={13} color="var(--gold)" /> {shopInfo.address}</span>}
            {shopInfo.hours && <span className="flex items-center gap-1.5"><Clock size={13} color="var(--gold)" /> {shopInfo.hours}</span>}
          </div>
        </div>
      )}

      {generalPhotos.length === 0 && byBarber.every((b) => b.photos.length === 0) ? (
        <EmptyState text="Nenhuma foto na vitrine ainda." />
      ) : (
        <div className="flex flex-col gap-8">
          {generalPhotos.length > 0 && (
            <div>
              <h3 className="bb-display text-xl mb-3 flex items-center gap-2" style={{ color: "var(--gold)" }}>
                <Sparkles size={16} /> Trabalhos do salão
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {generalPhotos.map((g) => (
                  <div key={g.id} className="rounded-lg overflow-hidden ticket p-0">
                    <img src={g.imageBase64} alt={g.caption || "Trabalho realizado"} className="w-full h-28 sm:h-32 object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {byBarber.filter((b) => b.photos.length > 0).map(({ barber, photos }) => (
            <div key={barber.id}>
              <h3 className="bb-display text-xl mb-3 flex items-center gap-2" style={{ color: "var(--gold)" }}>
                <UserSquare2 size={16} /> {barber.name}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((g) => (
                  <div key={g.id} className="rounded-lg overflow-hidden ticket p-0">
                    <img src={g.imageBase64} alt={g.caption || `Trabalho de ${barber.name}`} className="w-full h-28 sm:h-32 object-cover" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
