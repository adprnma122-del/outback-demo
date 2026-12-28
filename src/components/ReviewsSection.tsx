'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

function QuoteIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </svg>
  );
}

const reviews = [
  {
    id: 1,
    name: 'Liam T.',
    location: 'Subiaco, WA',
    rating: 5,
    text: "Mate, this is hands-down the best smash burger in Perth. Ordered the Outback BBQ Stack on my phone while walking in — by the time I hit the counter it was ready. No queue, no drama. Absolute legend of a burger.",
    item: 'Outback BBQ Stack',
    date: '2 weeks ago',
    avatar: 'LT',
  },
  {
    id: 2,
    name: 'Chloe M.',
    location: 'Perth CBD, WA',
    rating: 5,
    text: "I'm obsessed with the Truffle Parmesan fries. Ordered dine-in from my table, food came out in like 12 minutes flat. The app is super easy to use and the cart shows exactly what you're paying including GST. No surprises at the till!",
    item: 'Truffle Parmesan Fries',
    date: '1 month ago',
    avatar: 'CM',
  },
  {
    id: 3,
    name: 'Jack R.',
    location: 'Fremantle, WA',
    rating: 5,
    text: "Ordered the Salted Caramel Shake with extra bacon on my Classic Smash — adding it was dead simple, price updated straight away. Way better than waiting in line at other places. Already recommended it to the whole footy team.",
    item: 'Classic Smash + Salted Caramel Shake',
    date: '3 weeks ago',
    avatar: 'JR',
  },
];

export default function ReviewsSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-[#D4A843] text-xs uppercase tracking-widest font-medium mb-2"
        >
          Real Customers · Google Reviews
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl sm:text-4xl font-bold"
        >
          What the Locals Say
        </motion.h2>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-1.5 mt-3"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={18} className="text-[#D4A843]" fill="#D4A843" />
          ))}
          <span className="text-white/40 text-sm ml-2">4.9 · 340+ reviews</span>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#1A1A1A] rounded-2xl p-6 border border-white/5 hover:border-[#D4A843]/20 transition-all flex flex-col gap-4"
          >
            <span className="text-[#D4A843]/40"><QuoteIcon /></span>
            <p className="text-white/70 text-sm leading-relaxed flex-1">"{r.text}"</p>
            <div className="text-xs text-[#D4A843]/60 font-medium border-t border-white/5 pt-3">
              Ordered: {r.item}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#D4A843]/15 border border-[#D4A843]/30 flex items-center justify-center text-[#D4A843] text-xs font-bold">
                  {r.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">{r.name}</p>
                  <p className="text-white/35 text-xs">{r.location}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex gap-0.5">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} size={12} className="text-[#D4A843]" fill="#D4A843" />
                  ))}
                </div>
                <p className="text-white/25 text-xs mt-0.5">{r.date}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
