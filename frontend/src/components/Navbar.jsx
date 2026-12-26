import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-orange-100 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-[var(--color-terracotta)]">
          <span>🍲</span>
          <span>Recipe Book</span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
          <Link to="/feed" className="text-gray-600 hover:text-[var(--color-terracotta)] transition">
            Discover
          </Link>

          {user && (
            <>
              <Link to="/" className="text-gray-600 hover:text-[var(--color-terracotta)] transition">
                Recipes
              </Link>
              <Link to="/recipes/new" className="text-gray-600 hover:text-[var(--color-terracotta)] transition">
                Add Recipe
              </Link>
              <Link to="/shopping-list" className="text-gray-600 hover:text-[var(--color-terracotta)] transition">
                Shopping List
              </Link>
              <span className="hidden sm:inline text-gray-400">|</span>
              <Link
                to={`/users/${user._id}`}
                className="hidden sm:inline text-gray-500 hover:text-[var(--color-terracotta)] transition"
              >
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="bg-[var(--color-terracotta)] text-white px-3 py-1.5 rounded-full hover:bg-[var(--color-terracotta-dark)] transition"
              >
                Logout
              </button>
            </>
          )}

          {!user && (
            <Link
              to="/login"
              className="bg-[var(--color-terracotta)] text-white px-3 py-1.5 rounded-full hover:bg-[var(--color-terracotta-dark)] transition"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
