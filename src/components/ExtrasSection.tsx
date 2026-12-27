import { motion } from 'motion/react';
import { Check, Dices, Plus, Shield, Trophy } from 'lucide-react';
import { EXTRAS_ITEMS, type ExtraItem } from '../data/content';

interface ExtrasSectionProps {
  suddenDeath: boolean;
  backyardGames: boolean;
  indoorFoam: boolean;
  onToggleExtra: (id: ExtraItem['id']) => void;
}

export function ExtrasSection({
  suddenDeath,
  backyardGames,
  indoorFoam,
  onToggleExtra,
}: ExtrasSectionProps) {
  const isSelected = (id: ExtraItem['id']) => {
    if (id === 'sudden-death') return suddenDeath;
    if (id === 'backyard-games') return backyardGames;
    return indoorFoam;
  };

  return (
    <section id="extras" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
            Extras
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-[#0E3B2C] sm:text-4xl lg:text-[2.65rem]">
            Extras to Round Out the Day
          </h2>
          <p className="mt-3 text-base text-[#4A5D54]">
            Add a dramatic tie-breaker green, pair classic lawn games, or swap to soft indoor foam balls at zero cost.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {EXTRAS_ITEMS.map((item, idx) => {
            const active = isSelected(item.id);
            const Icon =
              item.id === 'sudden-death'
                ? Trophy
                : item.id === 'backyard-games'
                  ? Dices
                  : Shield;

            const badgeClasses =
              item.badgeTone === 'coral'
                ? 'bg-[#D95D39]/12 text-[#A13B1E]'
                : item.badgeTone === 'marigold'
                  ? 'bg-[#FDF3DC] text-[#805509]'
                  : 'bg-[#2CA567]/15 text-[#1F6E4A]';

            const iconBgClasses =
              item.badgeTone === 'coral'
                ? 'bg-[#D95D39]/12 text-[#D95D39]'
                : item.badgeTone === 'marigold'
                  ? 'bg-[#E8A838]/22 text-[#805509]'
                  : 'bg-[#2CA567]/15 text-[#1F6E4A]';

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`card-lift flex h-full flex-col rounded-3xl border p-7 transition-colors ${
                  active
                    ? 'border-[#1F6E4A] bg-[#F7F4EC] ring-1 ring-[#1F6E4A]/35'
                    : 'border-[#E5DFD2] bg-[#F7F4EC]/55'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBgClasses}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${badgeClasses}`}>
                    {item.badge}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#0E3B2C]">{item.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5D54]">
                  {item.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {item.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0E3B2C] ring-1 ring-[#E5DFD2]"
                    >
                      {h}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center justify-between border-t border-[#E5DFD2] pt-5">
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-[#0E3B2C]">
                    {item.priceText === '$0' ? 'No Charge ($0)' : item.priceText}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleExtra(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-[#1F6E4A] text-white'
                        : 'bg-[#0E3B2C] text-[#F7F4EC] hover:bg-[#1F6E4A]'
                    }`}
                  >
                    {active ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add to Quote</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
