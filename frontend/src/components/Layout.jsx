import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function Layout({ children, title }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 md:ml-64">
        <Navbar title={title} />
        <main className="p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
