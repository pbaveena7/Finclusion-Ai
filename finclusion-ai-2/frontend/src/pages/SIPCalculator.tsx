import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator, TrendingUp, Wallet, IndianRupee, Target,
  Zap, ArrowUpRight, PiggyBank, BarChart3, Sparkles, Star
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import Sidebar from '../components/Sidebar';
import ThemeSelector from '../components/ThemeSelector';
import { useStore } from '../store/useStore';
import ScrollReveal from '../components/animations/ScrollReveal';
import FloatingParticles from '../components/animations/FloatingParticles';

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] } }
};

export default function SIPCalculator() {
  const { user } = useStore();

  // SIP inputs
  const [monthlySip, setMonthlySip] = useState(10000);
  const [expectedReturn, setExpectedReturn] = useState(12);
  const [durationYears, setDurationYears] = useState(15);
  const [stepUp, setStepUp] = useState(10); // annual step-up %

  // Standard SIP calculations
  const i = expectedReturn / 100 / 12;
  const n = durationYears * 12;
  const totalInvested = monthlySip * 12 * durationYears;
  const totalValue = Math.round(monthlySip * ((Math.pow(1 + i, n) - 1) / i) * (1 + i));
  const totalReturns = totalValue - totalInvested;
  const wealthMultiplier = totalInvested > 0 ? (totalValue / totalInvested).toFixed(2) : '0';

  // Step-up SIP calculation
  const stepUpValue = useMemo(() => {
    let total = 0;
    let currentSip = monthlySip;
    for (let yr = 0; yr < durationYears; yr++) {
      const monthlyRate = expectedReturn / 100 / 12;
      const months = (durationYears - yr) * 12;
      const fv = currentSip * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
      total = currentSip * ((Math.pow(1 + monthlyRate, 12) - 1) / monthlyRate) * (1 + monthlyRate);
      currentSip = Math.round(currentSip * (1 + stepUp / 100));
    }
    // Simplified step-up: compound each year's increased SIP
    let stepTotal = 0;
    let sip = monthlySip;
    for (let yr = 0; yr < durationYears; yr++) {
      const remainMonths = (durationYears - yr) * 12;
      for (let m = 0; m < 12; m++) {
        const monthsLeft = remainMonths - m;
        stepTotal += sip * Math.pow(1 + i, monthsLeft);
      }
      sip = Math.round(sip * (1 + stepUp / 100));
    }
    return Math.round(stepTotal);
  }, [monthlySip, expectedReturn, durationYears, stepUp, i]);

  const stepUpDiff = stepUpValue - totalValue;

  // Year-by-year projection
  const projectionData = useMemo(() => {
    return Array.from({ length: durationYears + 1 }).map((_, year) => {
      const months = year * 12;
      const invested = monthlySip * months;
      const val = months === 0 ? 0 : Math.round(monthlySip * ((Math.pow(1 + i, months) - 1) / i) * (1 + i));
      const returns = val - invested;
      return { year: `Yr ${year}`, invested, value: val, returns };
    });
  }, [monthlySip, i, durationYears]);

  // Pie data
  const pieData = [
    { name: 'Invested', value: totalInvested },
    { name: 'Returns', value: totalReturns },
  ];

  // Milestone data
  const milestones = useMemo(() => {
    const targets = [1000000, 2500000, 5000000, 10000000, 25000000, 50000000, 100000000];
    return targets
      .filter(t => t <= totalValue * 2)
      .map(target => {
        // Find years to reach target
        for (let yr = 1; yr <= 50; yr++) {
          const m = yr * 12;
          const v = Math.round(monthlySip * ((Math.pow(1 + i, m) - 1) / i) * (1 + i));
          if (v >= target) {
            return { label: `₹${(target / 100000).toFixed(0)}L`, years: yr, value: target };
          }
        }
        return null;
      })
      .filter(Boolean)
      .slice(0, 5);
  }, [monthlySip, i, totalValue]);

  const sliderConfig = [
    { label: 'Monthly SIP Amount', val: monthlySip, min: 500, max: 200000, step: 500, set: setMonthlySip, prefix: '₹', suffix: '', format: (v: number) => `₹${v.toLocaleString('en-IN')}` },
    { label: 'Expected Annual Return', val: expectedReturn, min: 1, max: 30, step: 0.5, set: setExpectedReturn, prefix: '', suffix: '%', format: (v: number) => `${v}% p.a.` },
    { label: 'Investment Period', val: durationYears, min: 1, max: 40, step: 1, set: setDurationYears, prefix: '', suffix: '', format: (v: number) => `${v} Years` },
    { label: 'Annual Step-Up', val: stepUp, min: 0, max: 25, step: 1, set: setStepUp, prefix: '', suffix: '%', format: (v: number) => `${v}%` },
  ];

  const recommendedFunds = useMemo(() => {
    if (expectedReturn >= 16) {
      return [
        { name: 'Quant Small Cap Fund', type: 'Small Cap • High Risk', cagr: '21.4%' },
        { name: 'Nippon India Small Cap', type: 'Small Cap • High Risk', cagr: '19.8%' },
      ];
    } else if (expectedReturn >= 12) {
      return [
        { name: 'Parag Parikh Flexi Cap', type: 'Flexi Cap • Mod Risk', cagr: '15.2%' },
        { name: 'HDFC Mid-Cap Opportunities', type: 'Mid Cap • High Risk', cagr: '14.8%' },
      ];
    } else {
      return [
        { name: 'SBI Nifty 50 Index Fund', type: 'Index • Low Risk', cagr: '11.5%' },
        { name: 'ICICI Pru Bluechip Fund', type: 'Large Cap • Low Risk', cagr: '10.8%' },
      ];
    }
  }, [expectedReturn]);

  return (
    <div className="flex bg-transparent text-[var(--text-main)] w-full">
      <Sidebar activeId="sip-calculator" />

      <main className="flex-1 lg:ml-64 relative min-h-screen flex flex-col z-10 overflow-y-auto w-full">
        <FloatingParticles count={35} className="opacity-50" />

        {/* Header */}
        <header className="px-8 py-5 flex justify-between items-center border-b backdrop-blur-md sticky top-0 z-30" style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-gradient)' }}>
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight text-[var(--text-main)]">SIP Calculator</h1>
              <p className="text-xs text-[var(--text-muted)]">Systematic Investment Plan • Wealth Projection</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeSelector />
            <div className="flex items-center gap-3 px-3 py-1.5 border rounded-full" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-card)' }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center overflow-hidden" style={{ background: 'var(--accent-gradient)' }}>
                <span className="text-white text-xs font-bold">{user?.name?.[0] || 'U'}</span>
              </div>
              <span className="text-xs font-bold text-[var(--text-main)]">{user?.name || 'User'}</span>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1600px] mx-auto w-full">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.12, delayChildren: 0.08 }
              }
            }}
            className="grid grid-cols-12 gap-6"
          >

            {/* ── CONTROLS PANEL ── */}
            <motion.div variants={cardVariants} className="col-span-12 lg:col-span-4 space-y-6">
              <div className="glass-card-lg p-6 card-hover">
                <h3 className="font-bold mb-6 flex items-center gap-2 text-lg">
                  <Target className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} /> Configure SIP
                </h3>

                {sliderConfig.map(ctrl => (
                  <div key={ctrl.label} className="mb-6">
                    <div className="flex justify-between items-center mb-3">
                      <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>{ctrl.label}</label>
                      <span className="text-sm font-extrabold px-3 py-1.5 rounded-lg border tabular-nums" style={{ background: 'var(--input-bg)', borderColor: 'var(--border-card)', color: 'var(--accent-primary)' }}>
                        {ctrl.format(ctrl.val)}
                      </span>
                    </div>
                    <input
                      type="range" min={ctrl.min} max={ctrl.max} step={ctrl.step}
                      value={ctrl.val} onChange={e => ctrl.set(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                ))}

                {/* Step-Up Benefit Box */}
                <div className="mt-4 rounded-xl p-4 border" style={{ background: 'var(--accent-glow-subtle)', borderColor: 'var(--accent-primary)' }}>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--accent-gradient)' }}>
                      <Zap className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-primary)' }}>Step-Up SIP Advantage</p>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-main)' }}>
                        With {stepUp}% annual step-up, your corpus grows to <strong className="tabular-nums" style={{ color: 'var(--accent-primary)' }}>₹{(stepUpValue / 100000).toFixed(2)}L</strong> — that's
                        <strong style={{ color: 'var(--accent-primary)' }}> ₹{(stepUpDiff / 100000).toFixed(2)}L extra</strong> compared to a flat SIP!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="glass-card p-5 card-hover">
                <h4 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-dim)' }}>Quick SIP Presets</h4>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '₹5K', sip: 5000, years: 20, ret: 12 },
                    { label: '₹10K', sip: 10000, years: 15, ret: 12 },
                    { label: '₹25K', sip: 25000, years: 10, ret: 14 },
                    { label: '₹50K', sip: 50000, years: 10, ret: 12 },
                    { label: '₹1L', sip: 100000, years: 15, ret: 10 },
                    { label: 'Max', sip: 200000, years: 20, ret: 15 },
                  ].map(preset => (
                    <button
                      key={preset.label}
                      onClick={() => { setMonthlySip(preset.sip); setDurationYears(preset.years); setExpectedReturn(preset.ret); }}
                      className="px-3 py-2.5 rounded-xl border text-xs font-bold transition-all hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]"
                      style={{ background: 'var(--bg-card)', borderColor: 'var(--border-card)', color: 'var(--text-main)' }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* ── RESULTS PANEL ── */}
            <motion.div variants={cardVariants} className="col-span-12 lg:col-span-8 space-y-6">

              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Wealth', value: `₹${(totalValue / 100000).toFixed(2)}L`, icon: Wallet, highlight: true },
                  { label: 'Amount Invested', value: `₹${(totalInvested / 100000).toFixed(2)}L`, icon: PiggyBank, highlight: false },
                  { label: 'Est. Returns', value: `₹${(totalReturns / 100000).toFixed(2)}L`, icon: TrendingUp, highlight: false },
                  { label: 'Wealth Multiplier', value: `${wealthMultiplier}x`, icon: Sparkles, highlight: false },
                ].map((card, idx) => (
                  <motion.div
                    key={card.label}
                    variants={cardVariants}
                    className="glass-card p-5 relative overflow-hidden group card-hover"
                    style={card.highlight ? { borderColor: 'var(--accent-primary)', boxShadow: '0 0 20px var(--accent-glow-subtle)' } : {}}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>{card.label}</span>
                      <card.icon className="w-4 h-4" style={{ color: card.highlight ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                    </div>
                    <p className="text-2xl font-extrabold tabular-nums" style={card.highlight ? { color: 'var(--accent-primary)' } : { color: 'var(--text-main)' }}>
                      {card.value}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Wealth Projection Chart */}
              <div className="glass-card-lg p-6 card-hover">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} /> Wealth Growth Projection
                  </h3>
                  <div className="flex items-center gap-4 text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-1 rounded-full" style={{ background: 'var(--accent-primary)' }} /> Total Value
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-1 rounded-full" style={{ background: 'var(--text-dim)' }} /> Invested
                    </div>
                  </div>
                </div>
                <div className="h-[300px] -ml-4 w-[calc(100%+16px)]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={projectionData}>
                      <defs>
                        <linearGradient id="sipColorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="sipColorInv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--text-dim)" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="var(--text-dim)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="year" stroke="var(--text-dim)" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="var(--text-dim)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                      <Tooltip
                        cursor={{ stroke: 'var(--text-dim)', strokeWidth: 1, strokeDasharray: '4 4' }}
                        formatter={(val: any, name: string) => [
                          `₹${Number(val).toLocaleString('en-IN')}`,
                          name === 'value' ? 'Total Value' : name === 'invested' ? 'Invested' : 'Returns'
                        ]}
                      />
                      <Area type="monotone" dataKey="value" stroke="var(--accent-primary)" strokeWidth={3} fillOpacity={1} fill="url(#sipColorVal)" />
                      <Area type="monotone" dataKey="invested" stroke="var(--text-muted)" strokeWidth={2} fillOpacity={1} fill="url(#sipColorInv)" strokeDasharray="5 5" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bottom Row: Pie + Milestones */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="glass-card p-6 card-hover">
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-dim)' }}>Investment vs Returns</h4>
                  <div className="h-48 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie data={pieData} innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                          <Cell fill="var(--accent-primary)" />
                          <Cell fill="var(--accent-secondary)" />
                        </Pie>
                        <Tooltip formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']} />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center justify-center gap-6 mt-2 text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: 'var(--accent-primary)' }} /> Invested ({((totalInvested / totalValue) * 100).toFixed(0)}%)
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: 'var(--accent-secondary)' }} /> Returns ({((totalReturns / totalValue) * 100).toFixed(0)}%)
                    </div>
                  </div>
                </div>

                {/* Milestones */}
                <div className="glass-card p-6 card-hover">
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-dim)' }}>Wealth Milestones</h4>
                  <div className="space-y-3">
                    {milestones.map((m: any) => (
                      <div key={m.label} className="flex items-center justify-between p-3 rounded-xl border transition-colors hover:bg-[var(--bg-card-hover)]" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-card)' }}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-glow-subtle)' }}>
                            <Target className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--text-main)]">{m.label}</p>
                            <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>milestone</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-extrabold tabular-nums" style={{ color: 'var(--accent-primary)' }}>{m.years} yrs</p>
                          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>to reach</p>
                        </div>
                      </div>
                    ))}
                    {milestones.length === 0 && (
                      <p className="text-xs text-center py-6" style={{ color: 'var(--text-muted)' }}>Increase SIP amount to see wealth milestones</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Recommended Funds */}
              <div className="glass-card p-6 card-hover">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>Recommended Funds for {expectedReturn}% Target</h4>
                  <div className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-md" style={{ background: 'var(--accent-glow-subtle)', color: 'var(--accent-primary)' }}>
                    <Sparkles className="w-3 h-3" /> AI Picked
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendedFunds.map((fund, idx) => (
                    <div key={idx} className="p-4 rounded-xl border transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-card-hover)] cursor-pointer group" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-card)' }}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-[var(--text-main)] mb-1 group-hover:text-[var(--accent-primary)] transition-colors">{fund.name}</p>
                          <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-dim)' }}>{fund.type}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: 'var(--bg-base)' }}>
                          <TrendingUp className="w-4 h-4 text-[var(--accent-primary)]" />
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t flex justify-between items-center" style={{ borderColor: 'var(--border-card)' }}>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Historic CAGR</span>
                        <span className="text-sm font-bold text-emerald-400">{fund.cagr}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disclaimer */}
              <div className="text-[10px] text-center py-2" style={{ color: 'var(--text-dim)' }}>
                * Returns are estimated based on assumed rate. Actual mutual fund returns vary. Past performance ≠ future results.
              </div>
            </motion.div>

          </motion.div>
        </div>
      </main>
    </div>
  );
}
