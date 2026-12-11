import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Signup({ onLogin }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      return setError("Fill all fields");
    }

    setLoading(true);
    try {
      const res = await fetch(
        "https://field-notes-staging.up.railway.app/api/v1/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        }
      );

      const data = await res.json();
      console.log(data);

      if (!res.ok) {
        return setError(data.message || "Signup failed");
      }

      const token = data.token || data.accessToken || data.data?.token;
      if (token) localStorage.setItem("token", token);

      // Build user object - same as SignIn
      const apiUser = data.user || data.data?.user || {};
      const userToSave = {
        name: apiUser.name || name,
        email: apiUser.email || email.trim().toLowerCase(),
        avatar: apiUser.avatar || "https://i.pravatar.cc/100?img=12",
        id: apiUser._id || apiUser.id,
      };

      // ✅ MUST match App.jsx key: "blog_user"
      localStorage.setItem("blog_user", JSON.stringify(userToSave));

      // ✅ Tell App.jsx we are logged in
      if (onLogin) onLogin(userToSave);

      // ✅ Go to profile, not /create
      navigate("/profile", { replace: true });
    } catch (err) {
      console.error("Signup error:", err);
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e8eaee] p-5 font-sans flex justify-center items-center">
      <div className="bg-white w-full max-w-400px p-7 rounded-2xl shadow-xl">
        <h1 className="text-[22px] font-bold mt-3 text-center">
          Create your account
        </h1>
        <p className="text-gray-500 text-[13px] text-center mt-1 mb-5">
          Sign up to start writing
        </p>

        <form onSubmit={handleSignup}>
          <label className="block text-[13px] font-bold mb-1.5">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full p-3 border border-gray-300 rounded-lg outline-none mb-4"
          />

          <label className="block text-[13px] font-bold mb-1.5">Email</label>
          <input
            type="email"
            value={email}
            autoComplete="username"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full p-3 border border-gray-300 rounded-lg outline-none mb-4"
          />

          <label className="block text-[13px] font-bold mb-1.5">Password</label>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full p-3 border border-gray-300 rounded-lg outline-none mb-4"
          />

          {error && <p className="text-red-500 text-[13px] mb-3">{error}</p>}

          <button
            disabled={loading}
            className="w-full bg-black text-white p-3 rounded-lg text-[13px] font-bold disabled:opacity-60"
          >
            {loading ? "Please wait..." : "SIGN UP"}
          </button>
        </form>

        <p className="text-center text-[13px] text-gray-500 mt-4">
          Already have account?{" "}
          <Link to="/signin" className="text-black font-bold underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}