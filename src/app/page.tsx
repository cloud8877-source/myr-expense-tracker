import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wallet, ChartPie, Sparkles, ArrowRight, ShieldCheck, Zap, Globe, Lock } from "lucide-react";

export default async function Home() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  } catch {
    // Supabase not configured yet
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#000000] selection:bg-blue-500/20 overflow-hidden font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/20 bg-white/50 backdrop-blur-2xl dark:bg-black/50 dark:border-white/10 supports-[backdrop-filter]:bg-white/20">
        <div className="container mx-auto flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-2 font-semibold tracking-tight">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
              <span className="text-[10px] font-bold">RM</span>
            </div>
            <span className="text-sm font-medium text-slate-900 dark:text-white">Expenses</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
              Log in
            </Link>
            <Link href="/login">
              <Button size="sm" className="rounded-full bg-slate-900 px-5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-200 shadow-md">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
          {/* Background Aurora */}
          <div className="absolute inset-0 -z-10 overflow-hidden">
             <div className="absolute top-[-20%] left-[20%] h-[500px] w-[500px] rounded-full bg-purple-400/30 blur-[120px] mix-blend-multiply filter animate-aurora dark:bg-purple-900/20 dark:mix-blend-normal"></div>
             <div className="absolute top-[-20%] right-[20%] h-[500px] w-[500px] rounded-full bg-blue-400/30 blur-[120px] mix-blend-multiply filter animate-aurora animation-delay-2000 dark:bg-blue-900/20 dark:mix-blend-normal"></div>
             <div className="absolute bottom-[-20%] left-[30%] h-[500px] w-[500px] rounded-full bg-indigo-400/30 blur-[120px] mix-blend-multiply filter animate-aurora animation-delay-4000 dark:bg-indigo-900/20 dark:mix-blend-normal"></div>
          </div>

          <div className="container mx-auto px-6 text-center">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="inline-flex items-center rounded-full border border-blue-200/50 bg-blue-50/50 px-3 py-1 text-[11px] font-medium text-blue-700 backdrop-blur-md mb-8 dark:border-blue-800/50 dark:bg-blue-900/30 dark:text-blue-300">
                <Sparkles className="mr-1.5 h-3 w-3" />
                <span>Reimagined for macOS</span>
              </div>
              
              <h1 className="mx-auto max-w-5xl text-6xl font-bold tracking-tighter text-slate-900 dark:text-white md:text-8xl lg:text-9xl mb-8">
                Master your money. <br />
                <span className="text-transparent bg-clip-text bg-linear-to-b from-blue-500 to-indigo-600 dark:from-blue-400 dark:to-indigo-500">
                  Beautifully.
                </span>
              </h1>
              
              <p className="mx-auto max-w-2xl text-xl text-slate-500 dark:text-slate-400 md:text-2xl leading-relaxed mb-10">
                The native-feeling expense tracker that helps you save smarter. 
                Powerful insights, wrapped in a design you'll love.
              </p>

              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row mb-20">
                <Link href="/login">
                  <Button size="lg" className="h-14 rounded-full px-8 text-base shadow-xl shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 transition-all hover:scale-105 active:scale-95">
                    Start Tracking Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <div className="flex items-center gap-4 px-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> Secure</span>
                  <span className="flex items-center gap-1"><Zap className="h-4 w-4" /> Fast</span>
                  <span className="flex items-center gap-1"><Globe className="h-4 w-4" /> RM Support</span>
                </div>
              </div>
            </div>

            {/* 3D App Preview */}
            <div className="relative mx-auto max-w-6xl perspective-1000 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 group">
              <div className="relative transform transition-all duration-700 ease-out group-hover:rotate-x-2 rotate-x-6 scale-90 md:scale-100">
                <div className="absolute -inset-4 rounded-[40px] bg-linear-to-r from-blue-500 to-indigo-500 opacity-20 blur-3xl group-hover:opacity-30 transition-opacity"></div>
                <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/80 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#1c1c1e]/90 ring-1 ring-black/5 dark:ring-white/10">
                  {/* Window Controls */}
                  <div className="flex h-12 items-center justify-between border-b border-black/5 bg-gray-50/50 px-5 dark:border-white/5 dark:bg-white/5">
                    <div className="flex gap-2">
                      <div className="h-3 w-3 rounded-full bg-[#FF5F57] shadow-inner"></div>
                      <div className="h-3 w-3 rounded-full bg-[#FEBC2E] shadow-inner"></div>
                      <div className="h-3 w-3 rounded-full bg-[#28C840] shadow-inner"></div>
                    </div>
                    <div className="text-xs font-medium text-gray-400">Expense Tracker</div>
                    <div className="w-16"></div>
                  </div>
                  
                  {/* Mockup Content */}
                  <div className="flex h-[500px] md:h-[700px] bg-white/50 dark:bg-transparent overflow-hidden">
                     {/* Sidebar */}
                     <div className="w-64 flex-none border-r border-black/5 bg-gray-50/50 flex flex-col dark:border-white/5 dark:bg-white/5 hidden md:flex backdrop-blur-xl">
                        <div className="p-4 pt-6">
                           <div className="flex items-center gap-2 mb-6 px-2">
                             <div className="h-6 w-6 rounded bg-blue-500 flex items-center justify-center text-white text-[10px] font-bold shadow-sm">RM</div>
                             <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">Expense Tracker</span>
                           </div>
                           <div className="space-y-1">
                              <div className="flex items-center gap-3 px-3 py-2 bg-blue-50 text-blue-600 rounded-md text-sm font-medium dark:bg-blue-500/20 dark:text-blue-300">
                                 <ChartPie className="h-4 w-4" />
                                 Dashboard
                              </div>
                              <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-black/5 rounded-md text-sm font-medium transition-colors dark:text-slate-400 dark:hover:bg-white/5">
                                 <Wallet className="h-4 w-4" />
                                 Expenses
                              </div>
                              <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-black/5 rounded-md text-sm font-medium transition-colors dark:text-slate-400 dark:hover:bg-white/5">
                                 <Sparkles className="h-4 w-4" />
                                 Budgets
                              </div>
                              <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-black/5 rounded-md text-sm font-medium transition-colors dark:text-slate-400 dark:hover:bg-white/5">
                                 <ShieldCheck className="h-4 w-4" />
                                 Settings
                              </div>
                           </div>
                        </div>
                        <div className="mt-auto p-4 border-t border-black/5 dark:border-white/5">
                           <div className="flex items-center gap-3 px-3 py-2 text-slate-500 text-sm font-medium">
                              <ArrowRight className="h-4 w-4 rotate-180" />
                              Sign out
                           </div>
                        </div>
                     </div>
                     
                     {/* Dashboard */}
                     <div className="flex-1 flex flex-col min-w-0 bg-white/40 dark:bg-transparent backdrop-blur-sm">
                        {/* Header */}
                        <div className="h-14 border-b border-black/5 flex items-center justify-between px-6 dark:border-white/5">
                           <span className="font-semibold text-slate-800 dark:text-white">Dashboard</span>
                           <div className="h-8 w-8 rounded-full bg-slate-200 border border-white shadow-sm dark:bg-slate-700 dark:border-slate-600"></div>
                        </div>
                        
                        {/* Content */}
                        <div className="p-6 overflow-hidden">
                           <div className="grid grid-cols-3 gap-4 mb-6">
                              <div className="bg-white p-4 rounded-xl border border-black/5 shadow-sm dark:bg-[#252525] dark:border-white/5">
                                 <div className="text-xs text-slate-500 mb-1">Total Spent</div>
                                 <div className="text-lg font-semibold text-slate-900 dark:text-white">RM 1,240</div>
                              </div>
                              <div className="bg-white p-4 rounded-xl border border-black/5 shadow-sm dark:bg-[#252525] dark:border-white/5">
                                 <div className="text-xs text-slate-500 mb-1">Budget Status</div>
                                 <div className="text-lg font-semibold text-emerald-600">75%</div>
                              </div>
                              <div className="bg-white p-4 rounded-xl border border-black/5 shadow-sm dark:bg-[#252525] dark:border-white/5">
                                 <div className="text-xs text-slate-500 mb-1">Remaining</div>
                                 <div className="text-lg font-semibold text-blue-600">RM 800</div>
                              </div>
                           </div>
                           
                           <div className="bg-white rounded-xl border border-black/5 shadow-sm p-4 h-64 mb-6 dark:bg-[#252525] dark:border-white/5">
                              <div className="flex items-center justify-between mb-4">
                                 <div className="text-sm font-medium">Monthly Spending</div>
                              </div>
                              <div className="h-48 flex items-end gap-2 px-2 pb-2">
                                 {[40, 65, 30, 85, 50, 60, 45, 90, 55, 70, 40, 60].map((h, i) => (
                                    <div key={i} className="flex-1 bg-blue-500/10 rounded-t-sm relative group" style={{ height: `${h}%` }}>
                                       <div 
                                          className="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-t-sm" 
                                          style={{ 
                                             height: '100%', 
                                             animation: `grow-y 1s ease-out forwards ${i * 0.05}s`,
                                             transformOrigin: 'bottom',
                                             transform: 'scaleY(0)',
                                             animationFillMode: 'forwards'
                                          }}
                                       ></div>
                                    </div>
                                 ))}
                              </div>
                           </div>

                           <div className="space-y-3">
                              <div className="text-sm font-medium text-slate-500 px-1">Recent</div>
                              {[1, 2].map((i) => (
                                 <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border border-black/5 shadow-sm dark:bg-[#252525] dark:border-white/5">
                                    <div className="flex items-center gap-3">
                                       <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                                          <ChartPie className="h-4 w-4" />
                                       </div>
                                       <div>
                                          <div className="text-sm font-medium text-slate-900 dark:text-white">Groceries</div>
                                          <div className="text-xs text-slate-500">Today, 2:30 PM</div>
                                       </div>
                                    </div>
                                    <div className="text-sm font-medium text-slate-900 dark:text-white">-RM 156.00</div>
                                 </div>
                              ))}
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

          {/* Bento Grid Features */}
          <section id="features" className="py-32 bg-slate-50 dark:bg-[#000000] relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
              <div className="mb-24 text-center max-w-3xl mx-auto">
                <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl mb-6">
                  Everything you need. <br/>
                  <span className="text-slate-400">Nothing you don't.</span>
                </h2>
                <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
                  Powerful features designed to help you understand your spending habits without the clutter.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-2 gap-6 h-auto md:h-[800px]">
                {/* Main Feature - Visual Insights */}
                <div className="md:col-span-4 md:row-span-2 group relative overflow-hidden rounded-[2.5rem] bg-white dark:bg-[#1c1c1e] p-10 border border-black/5 dark:border-white/10 shadow-sm transition-all hover:shadow-2xl hover:shadow-blue-500/10 duration-500">
                   <div className="relative z-10 h-full flex flex-col">
                      <div className="h-14 w-14 rounded-2xl bg-blue-500 text-white flex items-center justify-center mb-8 shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-500">
                        <ChartPie className="h-7 w-7" />
                      </div>
                      <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">Visual Spending Insights</h3>
                      <p className="text-lg text-slate-500 dark:text-slate-400 max-w-md mb-12 leading-relaxed">
                        Interactive charts that break down your spending by category. Spot trends instantly and make smarter decisions.
                      </p>
                      
                      {/* CSS Bar Chart Visualization */}
                      <div className="flex-1 w-full bg-slate-50 dark:bg-[#2c2c2e] rounded-2xl p-8 flex items-end justify-around gap-4 relative overflow-hidden border border-black/5 dark:border-white/5">
                         {/* Floating Tooltip Card */}
                         <div className="absolute top-8 left-8 bg-white dark:bg-[#3a3a3c] p-4 rounded-xl shadow-xl border border-black/5 dark:border-white/10 z-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
                            <div className="flex items-center gap-3 mb-2">
                               <div className="h-3 w-3 rounded-full bg-purple-500"></div>
                               <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Entertainment</span>
                            </div>
                            <div className="text-xl font-bold text-slate-900 dark:text-white">RM 450.00</div>
                         </div>

                         {/* Bars */}
                         {[40, 70, 45, 90, 60, 80, 50].map((h, i) => (
                            <div key={i} className="w-full bg-slate-200/50 dark:bg-white/5 rounded-t-xl relative h-full flex items-end group/bar">
                               <div 
                                  className={`w-full rounded-t-xl transition-all duration-700 ease-out group-hover/bar:brightness-110 ${
                                    i === 3 ? 'bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.5)]' : 
                                    i === 5 ? 'bg-purple-500' : 'bg-slate-300 dark:bg-slate-600'
                                  }`}
                                  style={{ height: `${h}%` }}
                               ></div>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>

                {/* Secondary Feature - AI Coach */}
                <div className="md:col-span-2 md:row-span-1 group relative overflow-hidden rounded-[2.5rem] bg-[#1c1c1e] dark:bg-blue-900 p-8 text-white border border-white/10 shadow-sm transition-all hover:shadow-2xl hover:shadow-purple-500/20 duration-500">
                   <div className="absolute top-0 right-0 -mr-10 -mt-10 h-64 w-64 rounded-full bg-purple-500/20 blur-[60px]"></div>
                   <div className="relative z-10 h-full flex flex-col">
                      <div className="h-12 w-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6 border border-white/10">
                        <Sparkles className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2">AI Coach</h3>
                      <p className="text-white/60 text-sm leading-relaxed mb-6">
                        Personalized tips to help you save more.
                      </p>
                      
                      {/* Chat Bubble Mockup */}
                      <div className="mt-auto bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 transform transition-transform group-hover:-translate-y-2 duration-500">
                         <div className="flex gap-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-xs">🤖</div>
                            <div className="space-y-1">
                               <div className="h-2 w-24 bg-white/20 rounded-full"></div>
                               <div className="h-2 w-16 bg-white/20 rounded-full"></div>
                            </div>
                         </div>
                         <div className="mt-3 text-xs text-white/90 font-medium">
                            "You saved RM 150 on dining out this week! 🎉"
                         </div>
                      </div>
                   </div>
                </div>

                {/* Tertiary Feature - Security */}
                <div className="md:col-span-2 md:row-span-1 group relative overflow-hidden rounded-[2.5rem] bg-white dark:bg-[#1c1c1e] p-8 border border-black/5 dark:border-white/10 shadow-sm transition-all hover:shadow-xl duration-500">
                   <div className="relative z-10 h-full flex flex-col">
                      <div className="h-12 w-12 rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 flex items-center justify-center mb-6">
                        <Lock className="h-6 w-6" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Private & Secure</h3>
                      <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
                        Bank-level encryption. Your financial data stays yours.
                      </p>
                      
                      {/* Shield Graphic */}
                      <div className="mt-auto flex justify-center">
                         <div className="relative">
                            <div className="absolute inset-0 bg-orange-500/20 blur-[30px] rounded-full"></div>
                            <ShieldCheck className="h-24 w-24 text-orange-500 dark:text-orange-400 relative z-10 drop-shadow-lg" strokeWidth={1} />
                         </div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-32 bg-white dark:bg-[#000000] border-t border-black/5 dark:border-white/5">
             <div className="container mx-auto px-6 text-center">
                <h2 className="text-5xl md:text-6xl font-bold tracking-tighter text-slate-900 dark:text-white mb-8">
                   Ready to take control?
                </h2>
                <p className="text-xl text-slate-500 dark:text-slate-400 mb-10 max-w-2xl mx-auto">
                   Join thousands of users who are mastering their finances with MYR Expense Tracker.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                   <Link href="/login">
                      <Button size="lg" className="h-14 rounded-full px-10 text-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-200 shadow-xl shadow-slate-900/10 transition-transform hover:scale-105">
                         Get Started Now
                      </Button>
                   </Link>
                </div>
             </div>
          </section>

          {/* Footer */}
          <footer className="bg-[#FAFAFA] dark:bg-[#111111] border-t border-black/5 dark:border-white/5 py-16">
            <div className="container mx-auto px-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
                 <div className="col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 font-semibold mb-6">
                       <div className="h-6 w-6 rounded-md bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-black text-[10px] font-bold">RM</div>
                       <span className="text-slate-900 dark:text-white">Expenses</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                       Beautifully designed financial tools for the modern Malaysian.
                    </p>
                 </div>
                 
                 <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm">Product</h4>
                    <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</Link></li>
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Pricing</Link></li>
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Updates</Link></li>
                    </ul>
                 </div>
                 
                 <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm">Company</h4>
                    <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">About</Link></li>
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Careers</Link></li>
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Contact</Link></li>
                    </ul>
                 </div>
                 
                 <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm">Legal</h4>
                    <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy</Link></li>
                       <li><Link href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms</Link></li>
                    </ul>
                 </div>
              </div>
              
              <div className="pt-8 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                 <p className="text-xs text-slate-400">
                    © 2026 MYR Expense Tracker. All rights reserved.
                 </p>
                 <div className="flex gap-6">
                    {/* Social placeholders */}
                    <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                    <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                    <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                 </div>
              </div>
            </div>
          </footer>
      </main>
    </div>
  );
}


