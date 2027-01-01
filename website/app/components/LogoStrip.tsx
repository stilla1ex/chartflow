export function LogoStrip() {
  const logos = [
    { id: 1, name: 'Mercer FX' },
    { id: 2, name: 'PropFlow' },
    { id: 3, name: 'Alpha Traders' },
    { id: 4, name: 'London Trader Labs' },
    { id: 5, name: 'Vertex FX' },
    { id: 6, name: 'SMC Academy' },
  ];

  return (
    <section className="py-16 px-6" style={{ backgroundColor: 'rgba(11, 14, 20, 0.5)' }}>
      <div className="max-w-6xl mx-auto">
        <p className="text-center text-cf-muted text-sm mb-12">Powering content for trading educators and academies</p>

        <div className="flex flex-wrap justify-center items-center gap-12">
          {logos.map((logo) => (
            <div
              key={logo.id}
              className="px-6 py-3 text-cf-muted/60 font-medium text-sm hover:text-cf-muted transition-colors"
            >
              {logo.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
