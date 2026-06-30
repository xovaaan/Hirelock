import Link from "next/link";
import {
  Briefcase,
  Users,
  LayoutDashboard,
  FileText,
  ArrowRight,
  CheckCircle,
  Star,
  Zap,
  BarChart2,
  Globe,
  Mail,
  Bell,
  Shield,
  PieChart,
  Code2,
  ChevronRight,
  Menu
} from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getCompanyForUser } from "@/app/actions";

export const metadata = {
  title: "Hirelock — Applicant tracking for more efficient teams",
  description:
    "Launch a custom career page, manage candidates with a visual pipeline, and collaborate with your team.",
};

export default async function LandingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  let dashboardUrl = "/auth/sign-in";
  if (session?.user) {
    const userCompany = await getCompanyForUser();
    dashboardUrl = userCompany
      ? `/dashboard/${userCompany.slug}/candidates`
      : "/onboarding";
  }

  return (
    <div className="bg-[#fdfbf7] text-[#0a0a0a] min-h-screen font-sans selection:bg-[#ffa780]">
      {/* NAVBAR */}
      <header className="px-6 py-5 flex items-center justify-between max-w-[1400px] mx-auto">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="bg-[#0a0a0a] text-white p-1.5 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">Hirelock</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="#" className="hover:text-black transition-colors">Product</Link>
            <Link href="#" className="hover:text-black transition-colors">Solutions</Link>
            <Link href="#" className="hover:text-black transition-colors">Pricing</Link>
            <Link href="#" className="hover:text-black transition-colors">Resources</Link>
          </nav>
        </div>
        <div className="hidden md:flex items-center gap-4">
          {session?.user ? (
            <Link href={dashboardUrl} className="text-sm font-medium hover:text-gray-600 transition-colors">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/auth/sign-in" className="text-sm font-medium hover:text-gray-600 transition-colors">
                Log in
              </Link>
              <Link
                href="/auth/sign-up"
                className="bg-[#0a0a0a] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                Start free
              </Link>
            </>
          )}
        </div>
        <button className="md:hidden">
          <Menu className="w-6 h-6" />
        </button>
      </header>

      <main>
        {/* HERO TYPOGRAPHY */}
        <section className="max-w-[1400px] mx-auto px-6 pt-12 pb-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <h1 className="text-[4rem] md:text-[5.5rem] leading-[1.05] font-semibold tracking-[-0.04em] max-w-4xl">
            Applicant tracking<br />for more efficient teams
          </h1>
          <div className="flex flex-col gap-6 max-w-sm lg:pb-4">
            <p className="text-lg text-gray-700 font-medium">
              Launch a custom career page, manage candidates with a visual pipeline, and collaborate with your team.
            </p>
            <div className="flex items-center gap-3">
              <Link
                href={dashboardUrl}
                className="bg-[#0a0a0a] text-white px-6 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2"
              >
                Start free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="#"
                className="px-6 py-3 rounded-full font-medium border border-gray-300 hover:bg-gray-100 transition-colors"
              >
                Book a demo
              </Link>
            </div>
          </div>
        </section>

        {/* HERO IMAGE CONTAINER */}
        <section className="px-4 md:px-6 mb-32">
          <div className="max-w-[1400px] mx-auto rounded-[2rem] overflow-hidden relative h-[500px] md:h-[700px] bg-[#f5f5f5]">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/images/ss2.jpg')" }}
            />
            {/* Mockup Overlay */}
            <div className="absolute inset-x-8 bottom-0 md:inset-x-20 top-20 bg-white/95 backdrop-blur-sm rounded-t-2xl shadow-2xl border border-white/20 p-2 overflow-hidden flex flex-col">
               <div className="flex items-center gap-2 p-3 border-b border-gray-100">
                 <div className="w-3 h-3 rounded-full bg-red-400" />
                 <div className="w-3 h-3 rounded-full bg-yellow-400" />
                 <div className="w-3 h-3 rounded-full bg-green-400" />
               </div>
               <div className="flex-1 bg-gray-50/50 relative overflow-hidden">
                 <img src="/images/ss.png" alt="Dashboard Mockup" className="w-full h-full object-cover object-top" />
               </div>
            </div>
          </div>
        </section>

        {/* SECTION: Increase Efficiency */}
        <section className="max-w-[1400px] mx-auto px-6 py-20 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 text-xs font-semibold uppercase tracking-wider mb-8">
            <Zap className="w-4 h-4" /> Visual Pipeline
          </div>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight max-w-2xl mb-6">
            Increase your efficiency by 20% with Visual Pipelines
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mb-10">
            Stop losing candidates in messy spreadsheets. Drag and drop applicants through custom hiring stages, and let automations handle the busywork.
          </p>
          <Link
            href={dashboardUrl}
            className="bg-[#0a0a0a] text-white px-8 py-3.5 rounded-full font-medium hover:bg-gray-800 transition-colors"
          >
            Explore features
          </Link>
        </section>

        {/* FEATURE GRID */}
        <section className="max-w-[1400px] mx-auto px-6 py-10 pb-32">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-10 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between h-[400px]">
              <div>
                <h3 className="text-2xl font-semibold mb-3">Custom Application Forms</h3>
                <p className="text-gray-600">Gather exactly the information you need with role-specific intake forms and required document uploads.</p>
              </div>
              <div className="bg-white rounded-xl p-6 border border-gray-100 mt-6 shadow-sm flex flex-col gap-4 relative z-10">
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Full Name *</label>
                  <input type="text" className="w-full h-9 bg-gray-50 border border-gray-200 rounded-md px-3 text-sm outline-none focus:border-black transition-colors" placeholder="Jane Doe" readOnly />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Portfolio URL</label>
                  <input type="text" className="w-full h-9 bg-gray-50 border border-gray-200 rounded-md px-3 text-sm outline-none focus:border-black transition-colors" placeholder="https://" readOnly />
                </div>
                <button className="w-full h-9 bg-[#0a0a0a] text-white rounded-md text-sm font-medium mt-2 hover:bg-gray-800 transition-colors">Submit Application</button>
              </div>
            </div>
            
            <div className="bg-white p-10 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between h-[400px]">
              <div>
                <h3 className="text-2xl font-semibold mb-3">Branded Career Pages</h3>
                <p className="text-gray-600">Generate a beautiful, SEO-optimized job board that matches your brand in minutes, completely code-free.</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-0 border border-gray-100 mt-6 overflow-hidden relative flex flex-col shadow-inner z-10">
                <div className="h-12 bg-white border-b border-gray-100 flex items-center px-4 justify-between">
                   <div className="flex items-center gap-2">
                     <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center text-white text-[10px] font-bold">AC</div>
                     <span className="text-xs font-bold">Acme Corp</span>
                   </div>
                   <div className="text-[10px] font-medium text-gray-500">Careers</div>
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full mb-3 inline-block">Engineering</span>
                  <h4 className="text-sm font-bold mb-1">Senior Frontend Engineer</h4>
                  <p className="text-[10px] text-gray-500 mb-4">San Francisco, CA • Full-time</p>
                  <button className="bg-black text-white text-[11px] px-4 py-2 rounded-full font-medium hover:bg-gray-800 transition-colors">Apply Now</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BRIGHT ORANGE TESTIMONIAL */}
        <section className="bg-[#ffa780] py-24 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-[#0a0a0a] leading-tight mb-10">
              "Hirelock completely transformed how we build our team. The visual pipeline is so intuitive that our hiring managers actually want to use it. It's the most beautiful ATS we've ever tried."
            </h2>
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 bg-black rounded-full" />
              <div className="text-left text-[#0a0a0a]">
                <p className="font-semibold text-lg">Sarah Jenkins</p>
                <p className="opacity-80">VP of People, TechFlow</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: Modernize Productivity */}
        <section className="max-w-[1400px] mx-auto px-6 py-32 flex flex-col md:flex-row items-center justify-between gap-16">
          <div className="max-w-xl">
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
              Modernize hiring<br />with collaborative tools
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Leave candidate reviews, tag your teammates, and score applicants directly on their profiles. Keep all interview feedback in one centralized location.
            </p>
            <Link
              href={dashboardUrl}
              className="bg-[#0a0a0a] text-white px-6 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-block"
            >
              Start collaborating
            </Link>
          </div>
          <div className="flex-1 w-full bg-white border border-gray-100 shadow-lg rounded-[2rem] p-8 min-h-[400px] flex items-center justify-center relative overflow-hidden">
            {/* Abstract wireframe/illustration */}
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
            <div className="relative z-10 w-full max-w-md flex flex-col gap-5">
              {/* Review 1 */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xl shadow-black/5 flex flex-col gap-4 transform -rotate-1 hover:rotate-0 transition-transform duration-300">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <img src="https://i.pravatar.cc/150?u=a042581f4e29026024d" alt="Reviewer" className="w-11 h-11 rounded-full border-2 border-white shadow-sm object-cover" />
                    <div>
                      <div className="text-sm font-bold text-gray-900">Michael Chen</div>
                      <div className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Engineering Manager</div>
                    </div>
                  </div>
                  <div className="flex text-yellow-400 gap-0.5">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 text-gray-200 fill-current" />
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Great technical skills. Handled the system design interview perfectly. <span className="text-blue-700 font-semibold bg-blue-50 px-1.5 py-0.5 rounded cursor-pointer hover:bg-blue-100 transition-colors">@sarah</span> what did you think of his frontend test?
                </p>
              </div>
              
              {/* Review 2 */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xl shadow-black/5 flex flex-col gap-4 ml-10 transform rotate-2 hover:rotate-0 transition-transform duration-300">
                <div className="flex items-center gap-3">
                  <img src="https://i.pravatar.cc/150?u=a04258a2462d826712d" alt="Reviewer" className="w-11 h-11 rounded-full border-2 border-white shadow-sm object-cover" />
                  <div>
                    <div className="text-sm font-bold text-gray-900">Sarah Jenkins</div>
                    <div className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Lead Designer</div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Solid UI fundamentals and great communication. I vote <span className="font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs ml-1 border border-green-200">Strong Hire</span>!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CYAN BLOCK */}
        <section className="bg-[#00e5c0] py-20 px-6 my-20">
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-[#0a0a0a] leading-tight max-w-2xl">
              Stop juggling dozens of hiring tools. Bring your entire recruiting process into one unified platform today.
            </h2>
            <Link
              href={dashboardUrl}
              className="bg-[#0a0a0a] text-white px-8 py-4 rounded-full font-semibold hover:bg-gray-800 transition-colors text-lg flex-shrink-0"
            >
              Get Started Free
            </Link>
          </div>
        </section>

        {/* FINAL CTA WITH BLUE LANDSCAPE */}
        <section className="px-4 md:px-6 pb-6">
          <div className="max-w-[1400px] mx-auto rounded-[2rem] overflow-hidden relative min-h-[500px] flex items-center justify-center p-10 text-center">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/images/ss1.jpg')" }}
            />
            <div className="absolute inset-0 bg-black/20" /> {/* Dark overlay for text readability */}
            
            <div className="relative z-10 max-w-2xl text-white">
              <h2 className="text-4xl md:text-6xl font-medium tracking-tight mb-8 drop-shadow-lg">
                The new era of<br />efficient hiring starts here
              </h2>
              <Link
                href={dashboardUrl}
                className="bg-white text-black px-8 py-4 rounded-full font-semibold hover:bg-gray-100 transition-colors inline-block text-lg shadow-xl"
              >
                Sign up for free
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#1a1816] text-[#fdfbf7] pt-20 pb-10 px-6">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-5 gap-10 border-b border-white/10 pb-16 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-6 text-white">
              <Briefcase className="w-6 h-6" />
              <span className="font-bold text-2xl tracking-tight">Hirelock</span>
            </div>
            <p className="text-white/60 max-w-xs mb-8">
              A visually stunning applicant tracking system designed for modern, efficient teams.
            </p>
            <div className="flex gap-4">
              <div className="w-24 h-24 bg-white/5 rounded-xl overflow-hidden border border-white/10 p-2 relative">
                 <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: "url('/images/floral-hero.png')" }} />
                 <span className="relative z-10 text-[10px] font-bold text-white bg-black/50 px-1 rounded absolute bottom-2 left-2">@hirelock_hq</span>
              </div>
              <div className="w-24 h-24 bg-white/5 rounded-xl overflow-hidden border border-white/10 p-2 relative">
                 <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: "url('/images/blue-landscape.png')" }} />
                 <span className="relative z-10 text-[10px] font-bold text-white bg-black/50 px-1 rounded absolute bottom-2 left-2">@hirelock_app</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-6">Product</h4>
            <ul className="flex flex-col gap-4 text-white/60">
              <li><Link href="#" className="hover:text-white transition-colors">Career Pages</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Applicant Tracking</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Collaborative Hiring</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Integrations</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Pricing</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-6">Resources</h4>
            <ul className="flex flex-col gap-4 text-white/60">
              <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Customer Stories</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Hiring Guides</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-6">Company</h4>
            <ul className="flex flex-col gap-4 text-white/60">
              <li><Link href="#" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/40">
          <p>© 2026 Hirelock Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-white transition-colors">Twitter</Link>
            <Link href="#" className="hover:text-white transition-colors">LinkedIn</Link>
            <Link href="#" className="hover:text-white transition-colors">GitHub</Link>
          </div>
        </div>
        
        {/* GIANT HIRELOCK TEXT */}
        <div className="mt-20 pt-10 border-t border-white/10 flex items-center justify-center overflow-hidden">
          <h1 className="text-[15vw] leading-none font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500/20 select-none pb-4">
            HIRELOCK
          </h1>
        </div>
      </footer>
    </div>
  );
}
