import { Link } from 'react-router-dom';
import { Shield, Activity, FlaskConical, BarChart3, AlertTriangle, CheckCircle2, Microscope, Wheat, Heart, ArrowRight, Zap, Globe, Lock, TrendingUp, Users, FileCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center gradient-hero dark:gradient-hero-dark overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary-400/10 rounded-full blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-3xl" />
          {/* Grid pattern overlay */}
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 mb-6">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-sm text-white/90 font-medium">Live Monitoring Active — 2025</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
                Ensuring Safe Livestock Products Through{' '}
                <span className="bg-gradient-to-r from-green-300 to-emerald-300 bg-clip-text text-transparent">Smart AMU & MRL</span>{' '}
                Monitoring
              </h1>

              <p className="text-lg text-white/70 mb-8 max-w-xl leading-relaxed">
                A comprehensive platform for monitoring antimicrobial usage and ensuring livestock products meet safe Maximum Residue Limits before entering the market.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/register" className="group inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-700 font-bold rounded-2xl shadow-2xl shadow-black/20 hover:shadow-black/30 hover:scale-105 transition-all duration-300">
                  Get Started <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/30 text-white font-bold rounded-2xl hover:bg-white/10 backdrop-blur-sm transition-all duration-300">
                  Sign In
                </Link>
              </div>

              <div className="flex items-center gap-8 mt-10">
                {[{ num: '10K+', label: 'Products Monitored' }, { num: '95%', label: 'Compliance Rate' }, { num: '500+', label: 'Registered Farms' }].map((s, i) => (
                  <div key={i} className="text-center">
                    <p className="text-2xl font-black text-white">{s.num}</p>
                    <p className="text-xs text-white/50 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden lg:block animate-slide-up">
              <div className="relative">
                {/* Safe product card */}
                <div className="glass-card p-6 mb-4 border-l-4 border-green-400 animate-float">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-white/90">PRD-00142 — Milk</span>
                    <span className="safe-badge"><CheckCircle2 className="w-4 h-4" /> SAFE</span>
                  </div>
                  <div className="flex justify-between text-sm text-white/60">
                    <span>Oxytetracycline: 45 µg/kg</span>
                    <span>MRL: 100 µg/kg</span>
                  </div>
                  <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full" style={{ width: '45%' }} />
                  </div>
                </div>

                {/* Unsafe product card */}
                <div className="glass-card p-6 ml-12 border-l-4 border-red-400 animate-float-delayed">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-white/90">PRD-00287 — Meat</span>
                    <span className="unsafe-badge"><AlertTriangle className="w-4 h-4" /> BLOCKED</span>
                  </div>
                  <div className="flex justify-between text-sm text-white/60">
                    <span>Enrofloxacin: 380 µg/kg</span>
                    <span>MRL: 200 µg/kg</span>
                  </div>
                  <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is AMU Section */}
      <section id="amu" className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16 animate-fade-in">
            <span className="inline-block px-4 py-1.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full text-sm font-semibold mb-4">Understanding AMU</span>
            <h2 className="section-title mb-4">What is Antimicrobial Usage (AMU)?</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-lg">
              AMU refers to the use of antimicrobial drugs in livestock for treatment, prevention, and control of diseases. Monitoring AMU is critical for preventing antimicrobial resistance (AMR).
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: FlaskConical, title: 'Treatment', desc: 'Antimicrobials used to treat bacterial infections in sick animals to restore health and prevent suffering.', color: 'from-blue-500 to-blue-600' },
              { icon: Shield, title: 'Prevention', desc: 'Prophylactic use to prevent disease outbreaks in livestock, especially during high-risk periods.', color: 'from-green-500 to-green-600' },
              { icon: Activity, title: 'Growth Promotion', desc: 'Sub-therapeutic doses previously used for growth (now banned in many countries due to AMR risks).', color: 'from-red-500 to-red-600' }
            ].map((item, i) => (
              <div key={i} className="glass-card-hover p-8 text-center group">
                <div className={`w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What is MRL Section */}
      <section id="mrl" className="py-20 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-4 py-1.5 bg-secondary-100 dark:bg-secondary-900/30 text-secondary-600 dark:text-secondary-400 rounded-full text-sm font-semibold mb-4">Understanding MRL</span>
              <h2 className="section-title mb-6">Maximum Residue Limits (MRL)</h2>
              <p className="text-slate-600 dark:text-slate-300 text-lg mb-6 leading-relaxed">
                MRL is the maximum concentration of a veterinary drug residue that is legally permitted in food products derived from treated animals. These limits are set to ensure consumer safety.
              </p>
              <div className="space-y-4">
                {[
                  { label: 'Set by regulatory authorities (FSSAI, Codex, EU)', icon: Globe },
                  { label: 'Based on toxicological studies and ADI calculations', icon: Microscope },
                  { label: 'Different limits for different food types & drugs', icon: BarChart3 },
                  { label: 'Ensures consumer safety from harmful residues', icon: Lock }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-700/50 shadow-sm">
                    <div className="w-10 h-10 rounded-lg bg-secondary-100 dark:bg-secondary-900/30 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-8">
              <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><FlaskConical className="w-5 h-5 text-secondary-500" /> Sample MRL Thresholds</h3>
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-700">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">Antimicrobial</th>
                      <th className="px-4 py-3 text-left font-semibold">Milk (µg/kg)</th>
                      <th className="px-4 py-3 text-left font-semibold">Meat (µg/kg)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {[
                      ['Oxytetracycline', '100', '200'],
                      ['Amoxicillin', '4', '50'],
                      ['Enrofloxacin', '100', '200'],
                      ['Gentamicin', '200', '100'],
                      ['Chloramphenicol', 'BANNED', 'BANNED']
                    ].map(([drug, milk, meat], i) => (
                      <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 font-medium">{drug}</td>
                        <td className={`px-4 py-3 ${milk === 'BANNED' ? 'text-danger-500 font-bold' : 'text-primary-600 dark:text-primary-400'}`}>{milk}</td>
                        <td className={`px-4 py-3 ${meat === 'BANNED' ? 'text-danger-500 font-bold' : 'text-primary-600 dark:text-primary-400'}`}>{meat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full text-sm font-semibold mb-4">How It Works</span>
            <h2 className="section-title mb-4">Smart MRL Validation Process</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-lg">Our automated system ensures no unsafe product reaches the market</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Farmer Submits', desc: 'Farmer registers livestock product with antimicrobial usage details', icon: Wheat, color: 'from-green-500 to-emerald-600' },
              { step: '02', title: 'Lab Tests', desc: 'Laboratory tests the product and submits residue analysis results', icon: Microscope, color: 'from-blue-500 to-blue-600' },
              { step: '03', title: 'MRL Validation', desc: 'System automatically compares residue values against safe MRL thresholds', icon: Zap, color: 'from-purple-500 to-purple-600' },
              { step: '04', title: 'Market Decision', desc: 'Safe products get green approval; unsafe products are blocked from market', icon: FileCheck, color: 'from-orange-500 to-orange-600' }
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="glass-card-hover p-6 text-center h-full">
                  <span className="text-5xl font-black text-slate-100 dark:text-slate-800 absolute top-4 right-4">{item.step}</span>
                  <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg relative z-10`}>
                    <item.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold mb-2 relative z-10">{item.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 relative z-10">{item.desc}</p>
                </div>
                {i < 3 && <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-slate-300 dark:bg-slate-600" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Food Safety & Health Risks */}
      <section id="food-safety" className="py-20 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-danger-100 dark:bg-danger-900/30 text-danger-600 dark:text-danger-400 rounded-full text-sm font-semibold mb-4">Why It Matters</span>
            <h2 className="section-title mb-4">Food Safety & Public Health Risks</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Antimicrobial Resistance', desc: 'Overuse of antimicrobials in livestock contributes to the global AMR crisis, making infections harder to treat in humans.', icon: AlertTriangle, severity: 'critical' },
              { title: 'Allergic Reactions', desc: 'Residues in food products can trigger severe allergic reactions in sensitive consumers, particularly with penicillin.', icon: Heart, severity: 'high' },
              { title: 'Carcinogenic Risks', desc: 'Some banned antimicrobials like Chloramphenicol are carcinogenic — even trace amounts are unacceptable.', icon: Shield, severity: 'critical' },
              { title: 'Gut Microbiome Disruption', desc: 'Antimicrobial residues in food can disturb the natural gut microbiome, leading to digestive disorders.', icon: Activity, severity: 'medium' },
              { title: 'Withdrawal Period Violations', desc: 'Products entering the market before the withdrawal period ends may contain dangerously high residue levels.', icon: TrendingUp, severity: 'high' },
              { title: 'Economic Impact', desc: 'Countries face trade bans and export restrictions when antimicrobial residues exceed international MRL standards.', icon: Globe, severity: 'medium' }
            ].map((item, i) => (
              <div key={i} className={`glass-card-hover p-6 border-l-4 ${item.severity === 'critical' ? 'border-red-500' : item.severity === 'high' ? 'border-orange-500' : 'border-yellow-500'}`}>
                <div className="flex items-center gap-3 mb-3">
                  <item.icon className={`w-6 h-6 ${item.severity === 'critical' ? 'text-red-500' : item.severity === 'high' ? 'text-orange-500' : 'text-yellow-500'}`} />
                  <h3 className="font-bold">{item.title}</h3>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles CTA */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">For Every Stakeholder</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg">Specialized dashboards for each role in the food safety chain</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { role: 'Farmers', desc: 'Upload livestock product details and track antimicrobial usage history', icon: Wheat, color: 'from-green-500 to-green-600' },
              { role: 'Laboratories', desc: 'Submit residue test results and monitor testing queues', icon: FlaskConical, color: 'from-blue-500 to-blue-600' },
              { role: 'Authorities', desc: 'Verify product safety, approve market entry, investigate violations', icon: Shield, color: 'from-purple-500 to-purple-600' },
              { role: 'Administrators', desc: 'Full system oversight, user management, and compliance analytics', icon: Users, color: 'from-orange-500 to-orange-600' }
            ].map((item, i) => (
              <div key={i} className="glass-card-hover p-6 text-center group">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-lg mb-2">{item.role}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-lg px-10 py-4">
              Join the Platform <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
