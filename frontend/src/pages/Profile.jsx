import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Layout title="Profile">
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow border border-gray-100 text-center">
        <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold mx-auto">
          {user.fullname?.[0]?.toUpperCase() || "?"}
        </div>
        <h2 className="text-xl font-bold mt-4">{user.fullname}</h2>
        <p className="text-gray-500 text-sm">{user.email}</p>
        <p className="text-gray-400 text-xs mt-2">
          Member since {new Date(user.created_at).toLocaleDateString()}
        </p>
      </div>
    </Layout>
  );
}

export default Profile;
