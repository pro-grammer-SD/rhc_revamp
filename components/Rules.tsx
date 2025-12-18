import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { GlassCard, PageTitle } from './ui/GlassComponents';

const ruleList = [
  { title: "General", content: "Players must know how to play Handcricket (HC) to register. Rank is based on ELO points." },
  { title: "ELO Tiers", content: `
    <1000 → 😵 Get Lost (GL)
    1000-3000 → 🟢 Newbie
    3000-5000 → 🔵 Pro
    5000-7000 → 🟣 Hacker
    7000-9000 → 🏅 God
    9000+ → 👑 Legend
  ` },
  { title: "Scoring & Conduct", content: "Runs scored between r and r+10 → + (r+10) ELO points. Misconduct by a player → -500 ELO." },
  { title: "Aided Wickets (AW)", content: "For Aided Wickets (AW), the player who delivered the ball gets +20 ELO and the player who helped the bowler for the numerical decision gets +10 ELO." },
  { title: "Game Play", content: "No passes allowed in batting, unless the player is unwell. No 6-limit matches allowed. Only 10-limit matches." },
  { title: "Wickets & Awards", content: "Each wicket taken → +20 ELO. Player with the highest added ELO in a match is POTM. Team ELO is the average of playing members' ELOs." },
];

const Rules = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      <PageTitle title="Ranked HC Rules" icon={BookOpen} />
      
      <div className="space-y-4">
        {ruleList.map((rule, idx) => (
          <GlassCard key={idx} className="p-0 overflow-hidden group">
            <button 
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full text-left p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
            >
              <span className="font-semibold text-lg">{rule.title}</span>
              {openIdx === idx ? <ChevronUp className="text-white/50" /> : <ChevronDown className="text-white/50" />}
            </button>
            {openIdx === idx && (
               <div className="p-4 pt-0 text-white/70 whitespace-pre-line border-t border-white/5 bg-black/10">
                 {rule.content}
               </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default Rules;
