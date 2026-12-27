import { motion } from 'motion/react';
import { Layers, Truck, Users } from 'lucide-react';
import { CONCEPT_FEATURES, type FeatureCardItem } from '../data/content';

function FeatureIcon({ kind }: { kind: FeatureCardItem['icon'] }) {
  const cls = 'h-6 w-6 text-[#0E3B2C]';
  if (kind === 'surface') return <Layers className={cls} />;
  if (kind === 'putters') return <Users className={cls} />;
  return <Truck className={cls} />;
}

export function ConceptSection() {
  return (
    <section id="concept" className="relative bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
            The Concept
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-[#0E3B2C] sm:text-4xl lg:text-[2.65rem]">
            What Makes It Work
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A5D54]">
            Engineered to drop cleanly onto almost any flat venue—zero pegs, zero damage, and every putter size covered in one kit.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {CONCEPT_FEATURES.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="card-lift flex h-full flex-col rounded-3xl border border-[#E5DFD2] bg-[#F7F4EC]/70 p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8A838]/25 ring-1 ring-[#E8A838]/40">
                  <FeatureIcon kind={item.icon} />
                </span>
                <span className="font-[var(--font-mono)] text-xs font-semibold text-[#4A5D54]/70">
                  0{idx + 1}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#0E3B2C]">{item.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A5D54] sm:text-[0.95rem]">
                {item.description}
              </p>

              <div className="mt-6 flex flex-wrap content-start gap-2 border-t border-[#E5DFD2] pt-5 md:min-h-[4.25rem]">
                {item.chips.map((chip) => (
                  <span
                    key={chip}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.icon === 'service'
                        ? chip.includes('Full-Service')
                          ? 'bg-[#0E3B2C] text-[#F7F4EC]'
                          : 'bg-white text-[#0E3B2C] ring-1 ring-[#E5DFD2]'
                        : 'bg-white text-[#0E3B2C] ring-1 ring-[#E5DFD2]'
                    }`}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
