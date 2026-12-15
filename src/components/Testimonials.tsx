export const SHOW_TESTIMONIALS = false;

// TODO: substituir por depoimentos reais de alunos antes de ativar SHOW_TESTIMONIALS = true
const sampleTestimonials = [
  {
    name: "Aluno(a) da Escola",
    course: "Sertanejo / Forró",
    quote: "Depoimento de exemplo — substituir por relato real autorizado antes de publicar.",
  },
];

export function Testimonials() {
  if (!SHOW_TESTIMONIALS) return null;

  return (
    <section className="section-space bg-surface text-foreground">
      <div className="page-shell">
        <p className="eyebrow text-primary">QUEM JÁ DANÇOU</p>
        <h2 className="section-title mt-4">Histórias da pista.</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {sampleTestimonials.map((item) => (
            <blockquote key={item.name} className="rounded-2xl border border-border bg-card p-6">
              <p className="text-[15px] leading-relaxed text-muted-foreground">“{item.quote}”</p>
              <footer className="mt-4 text-sm font-semibold text-foreground">
                {item.name} · <span className="text-primary">{item.course}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
