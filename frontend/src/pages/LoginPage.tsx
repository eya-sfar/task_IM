
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFFDF9] flex items-center justify-center p-6">
      <div className="w-full max-w-5xl grid md:grid-cols-2 overflow-hidden rounded-3xl border border-[#F2ECE3] shadow-xl">

        {/* Left visual panel */}
        <section className="bg-[#F07832] text-white p-10 md:p-14 flex flex-col justify-between min-h-[560px]">
          <div>
            <p className="text-sm font-semibold tracking-[0.25em] uppercase">
              AIESEC · Bardo
            </p>

            <div className="mt-24">
              <p className="text-sm uppercase tracking-widest text-orange-100">
                Relationships matter.
              </p>

              <h1 className="mt-4 text-5xl font-bold leading-tight">
                Every partner
                <br />
                has a story.
              </h1>

              <p className="mt-6 max-w-sm text-orange-50 leading-relaxed">
                Keep every connection, conversation and collaboration
                in one shared space.
              </p>
            </div>
          </div>

          <p className="text-sm text-orange-100">
            Partner360 · Local Chapter Bardo
          </p>
        </section>

        {/* Login form */}
        <section className="p-10 md:p-14 flex flex-col justify-center">
          <div className="mb-10">
            <p className="text-sm font-semibold text-[#F07832] uppercase tracking-widest">
              Welcome back
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#29251F]">
              Sign in to Partner360
            </h2>

            <p className="mt-3 text-sm text-[#81786D]">
              Access your chapter's partner intelligence workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#29251F] mb-2">
                Email address
              </label>

              <div className="flex items-center gap-3 border border-[#E8DED2] rounded-xl px-4 py-3 focus-within:border-[#F07832]">
                <Mail size={18} className="text-[#A69A8B]" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  className="w-full outline-none bg-transparent text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#29251F] mb-2">
                Password
              </label>

              <div className="flex items-center gap-3 border border-[#E8DED2] rounded-xl px-4 py-3 focus-within:border-[#F07832]">
                <LockKeyhole size={18} className="text-[#A69A8B]" />

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full outline-none bg-transparent text-sm"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-[#F07832] hover:bg-[#D96827] disabled:opacity-60 text-white rounded-xl py-3.5 font-semibold transition-colors"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-8 text-xs text-[#A69A8B] text-center">
            Authorized AIESEC Bardo members only.
          </p>
        </section>
      </div>
    </main>
  );
}
