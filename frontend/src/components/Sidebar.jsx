import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/tutor", label: "AI Tutor", icon: "🤖" },
  { to: "/quiz", label: "Quiz Generator", icon: "❓" },
  { to: "/flashcards", label: "Flashcards", icon: "🗂️" },
  { to: "/progress", label: "Progress", icon: "📈" },
  { to: "/notes", label: "Notes", icon: "📝" },
  { to: "/profile", label: "Profile", icon: "👤" },
];

function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-20">
      <div className="px-6 py-6 border-b border-gray-100">
        <h1 className="text-xl font-bold text-blue-600">📚 StudyBuddy AI</h1>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`
            }
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
