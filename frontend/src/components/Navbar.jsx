import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Navbar({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="flex items-center justify-between px-6 md:px-10 py-4 bg-white border-b border-gray-200">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500 hidden sm:inline">
          Hi, {user?.fullname?.split(" ")[0] || "there"}
        </span>
        <button
          onClick={handleLogout}
          className="text-sm font-medium text-red-500 hover:text-red-600"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
