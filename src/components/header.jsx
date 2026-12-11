import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("blog_user");
    if (onLogout) onLogout();
    navigate("/signin");
  };

  const linkStyle = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-sm font-medium ${
      isActive ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link to="/" className="font-bold text-lg whitespace-nowrap">
           Blog
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" className={linkStyle}>Home</NavLink>
          {user && (
            <>
              <NavLink to="/create" className={linkStyle}>+ Create</NavLink>
              <NavLink to="/profile" className={linkStyle}>Profile</NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <img
                src={user.avatar || "https://i.pravatar.cc/100?img=12"}
                alt=""
                className="w-8 h-8 rounded-full object-cover hidden sm:block"
              />
              <span className="text-sm font-semibold hidden sm:block max-w-80px truncate">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-sm font-semibold"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="text-sm font-semibold px-3 py-1.5">Sign In</Link>
              <Link to="/signup" className="bg-black text-white px-3 py-1.5 rounded-full text-sm font-semibold">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}