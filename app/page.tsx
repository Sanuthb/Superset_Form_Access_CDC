import Link from "next/link"
import { ArrowRight, User, Shield, Database } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white relative overflow-hidden">
      {/* Subtle background elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-50/50 blur-3xl rounded-full" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-100/30 blur-3xl rounded-full" />
      </div>

      <header className="border-b border-gray-100 px-6 py-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm font-medium text-gray-600">CDC Support</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 relative z-10">
        <div className="text-center mb-16 space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-gray-900">
            Complaint Management
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            Submit and manage institutional requests efficiently.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 w-full max-w-5xl animate-in fade-in slide-in-from-bottom-12 duration-700 delay-200">
          <Link href="/student" className="group">
            <div className="h-full p-8 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 bg-white relative overflow-hidden group-hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 blur-2xl group-hover:bg-blue-100/50 transition-colors" />
              <div className="h-14 w-14 mb-6 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110 transition-all duration-300 relative z-10 shadow-sm">
                <User className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2 relative z-10">Student Portal</h2>
              <p className="text-gray-600 mb-6 text-sm relative z-10">Submit requests and track their status.</p>
              <div className="flex items-center gap-2 text-sm font-medium text-blue-600 group-hover:gap-3 transition-all relative z-10">
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          <Link href="/dashboard/admin" className="group">
            <div className="h-full p-8 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 bg-white relative overflow-hidden group-hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 blur-2xl group-hover:bg-blue-100/50 transition-colors" />
              <div className="h-14 w-14 mb-6 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110 transition-all duration-300 relative z-10 shadow-sm">
                <Shield className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2 relative z-10">Admin Console</h2>
              <p className="text-gray-600 mb-6 text-sm relative z-10">Manage and review student requests.</p>
              <div className="flex items-center gap-2 text-sm font-medium text-blue-600 group-hover:gap-3 transition-all relative z-10">
                <span>Access Console</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          <Link href="/dashboard/super-admin" className="group">
            <div className="h-full p-8 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 bg-white relative overflow-hidden group-hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 blur-2xl group-hover:bg-blue-100/50 transition-colors" />
              <div className="h-14 w-14 mb-6 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110 transition-all duration-300 relative z-10 shadow-sm">
                <Database className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2 relative z-10">Super Admin</h2>
              <p className="text-gray-600 mb-6 text-sm relative z-10">System-wide oversight and analytics.</p>
              <div className="flex items-center gap-2 text-sm font-medium text-blue-600 group-hover:gap-3 transition-all relative z-10">
                <span>Enter Dashboard</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        </div>
      </main>

      <footer className="border-t border-gray-100 px-6 py-8 text-center relative z-10">
        <p className="text-sm text-gray-500">
          &copy; 2026 CDC Support. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
