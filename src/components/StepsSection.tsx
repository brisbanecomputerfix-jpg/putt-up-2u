import { motion } from 'motion/react';
import { STEPS } from '../data/content';

export function StepsSection() {
  return (
    <section
      id="steps"
      className="fairway-stripes relative overflow-hidden bg-[#0E3B2C] py-20 text-[#F7F4EC] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#E8A838]">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#F7F4EC] sm:text-4xl lg:text-[2.65rem]">
              Three Simple Steps
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#F7F4EC]/75">
            Fast quotes, zero hassle, and flexible setup or dry-hire options built around your schedule.
          </p>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-7">
          {/* Desktop dashed golf trajectory connector */}
          <svg
            aria-hidden="true"
            viewBox="0 0 900 40"
            className="pointer-events-none absolute left-0 right-0 top-9 hidden h-10 w-full md:block"
            fill="none"
          >
            <path
              d="M90 20 Q 270 0, 450 20 T 810 20"
              stroke="#E8A838"
              strokeOpacity="0.65"
              strokeWidth="2.5"
              strokeDasharray="7 8"
            />
          </svg>

          {STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="relative rounded-3xl border border-white/12 bg-white/[0.06] p-7 backdrop-blur-sm"
            >
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8A838] font-[var(--font-mono)] text-lg font-bold text-[#0E3B2C] shadow-md">
                {step.number}
              </span>
              <h3 className="mt-6 text-2xl font-bold text-[#F7F4EC]">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F7F4EC]/80 sm:text-[0.95rem]">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
