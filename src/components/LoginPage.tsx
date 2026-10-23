import React, { useState } from "react";
import {
  ShieldAlert,
  User,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  Info,
  Radio,
  CheckCircle2,
  Lock,
  BedDouble,
  Building2,
  AlertCircle
} from "lucide-react";

export interface AuthUser {
  role: "admin" | "user";
  username: string;
  displayName: string;
}

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [activeMode, setActiveMode] = useState<"user" | "admin">("user");

  // Citizen input (optional name, no password)
  const [citizenName, setCitizenName] = useState("");

  // Admin credentials
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");

  const handleCitizenLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onLogin({
      role: "user",
      username: "citizen",
      displayName: citizenName.trim() ? citizenName.trim() : "Citizen User"
    });
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError("");

    const cleanUsername = adminUsername.trim().toLowerCase();
    const cleanPassword = adminPassword.trim();

    if (cleanUsername === "admin" && cleanPassword === "abc") {
      onLogin({
        role: "admin",
        username: "admin",
        displayName: "Administrator"
      });
    } else {
      setAdminError("Invalid credentials. Please enter username: 'admin' and password: 'abc'.");
    }
  };

  const handleFillDemoAdmin = () => {
    setAdminUsername("admin");
    setAdminPassword("abc");
    setAdminError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 md:p-8 font-sans">
      {/* Top Bar Branding */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              AquaOptima
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Decision Support System
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Smart Water Resource &amp; Flood Management Platform
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-300 bg-slate-800/60 px-3 py-1.5 rounded-full border border-slate-700">
          <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Operational &bull; Krishna River Basin</span>
        </div>
      </div>

      {/* Main Login Card */}
      <div className="max-w-4xl w-full mx-auto my-auto py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Welcome to AquaOptima
          </h2>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-xl mx-auto">
            Choose your access role to enter the emergency decision support system.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden p-2 sm:p-4">
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-900/60 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveMode("user");
                setAdminError("");
              }}
              className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200 ${
                activeMode === "user"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Citizen / Normal User</span>
              <span className="hidden md:inline-block text-[11px] font-normal px-1.5 py-0.5 rounded bg-white/20 text-white">
                No Password Required
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveMode("admin");
                setAdminError("");
              }}
              className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200 ${
                activeMode === "admin"
                  ? "bg-amber-600 text-white shadow-lg shadow-amber-600/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Login</span>
              <span className="hidden md:inline-block text-[11px] font-normal px-1.5 py-0.5 rounded bg-amber-900/40 text-amber-200 border border-amber-500/30">
                Shelter &amp; Bed Control
              </span>
            </button>
          </div>

          <div className="p-4 sm:p-8">
            {/* CITIZEN LOGIN (NO PASSWORD) */}
            {activeMode === "user" && (
              <div className="space-y-6 max-w-lg mx-auto">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center justify-center text-blue-400 mx-auto">
                    <User className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Citizen &amp; Public Access</h3>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Instant access without credentials. View live flood risk maps, alerts, and real-time safe shelter bed vacancies.
                  </p>
                </div>

                {/* Citizen Permissions Info */}
                <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 text-xs text-slate-300 space-y-2">
                  <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Included Citizen Capabilities:</span>
                  </div>
                  <ul className="space-y-1.5 pl-6 list-disc text-slate-400">
                    <li>Real-time GIS flood hazard and risk maps (Krishna River Basin)</li>
                    <li>Live gauging station water levels and discharge stages</li>
                    <li>Interactive ML flood risk inference &amp; explainability</li>
                    <li>
                      <strong className="text-slate-200">View real-time shelter bed vacancies</strong>, relief provisions, and contact officers
                    </li>
                  </ul>
                </div>

                <form onSubmit={handleCitizenLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Your Name or Locality <span className="text-slate-500">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Citizen / Vijayawada Resident"
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 transition-all cursor-pointer"
                  >
                    <span>Enter as Citizen (No Password)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="text-center pt-2">
                  <p className="text-xs text-slate-400">
                    Need to update shelter bed vacancies or edit relief capacity?{" "}
                    <button
                      type="button"
                      onClick={() => setActiveMode("admin")}
                      className="text-amber-400 hover:underline font-semibold"
                    >
                      Switch to Admin Login
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* ADMIN LOGIN (USERNAME: admin, PASSWORD: abc) */}
            {activeMode === "admin" && (
              <div className="space-y-6 max-w-lg mx-auto">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400 mx-auto">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Administrator Portal</h3>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Authorized access to manage evacuation shelters, edit bed vacancy numbers, and modify relief capacity.
                  </p>
                </div>

                {/* Admin Role Highlight */}
                <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl p-3.5 flex items-start space-x-3 text-xs">
                  <BedDouble className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-amber-200">
                    <strong className="block text-amber-300 font-semibold mb-0.5">
                      Shelter &amp; Bed Vacancy Management Access
                    </strong>
                    Admins can update current occupancy, free up beds, edit total shelter capacities, change operational status, and register new relief camps.
                  </div>
                </div>

                {/* Error Banner */}
                {adminError && (
                  <div className="bg-red-500/15 border border-red-500/40 rounded-xl p-3.5 flex items-center space-x-2 text-xs text-red-300">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{adminError}</span>
                  </div>
                )}

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex justify-between items-center">
                      <span>Username</span>
                      <span className="text-[11px] text-amber-400 font-normal">Required: admin</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        autoFocus
                        placeholder="Enter username (admin)"
                        value={adminUsername}
                        onChange={(e) => {
                          setAdminUsername(e.target.value);
                          setAdminError("");
                        }}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex justify-between items-center">
                      <span>Password</span>
                      <span className="text-[11px] text-amber-400 font-normal">Required: abc</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type="password"
                        required
                        placeholder="Enter password (abc)"
                        value={adminPassword}
                        onChange={(e) => {
                          setAdminPassword(e.target.value);
                          setAdminError("");
                        }}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Quick Fill Demo Credentials */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Demo Credentials:</span>
                    <button
                      type="button"
                      onClick={handleFillDemoAdmin}
                      className="text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-all cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Auto-fill (admin / abc)</span>
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-amber-600/30 hover:shadow-amber-600/50 transition-all cursor-pointer"
                  >
                    <span>Sign In as Admin</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="text-center pt-2">
                  <p className="text-xs text-slate-400">
                    Are you a citizen or public visitor?{" "}
                    <button
                      type="button"
                      onClick={() => setActiveMode("user")}
                      className="text-blue-400 hover:underline font-semibold"
                    >
                      Continue without password
                    </button>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="max-w-6xl w-full mx-auto py-3 text-center text-xs text-slate-500 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AquaOptima Decision Support System &bull; Presidency University Mini-Project</span>
          <span>Department of Computer Science and Engineering</span>
        </div>
      </div>
    </div>
  );
};
