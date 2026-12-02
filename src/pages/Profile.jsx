import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabaseClient";
import "./Profile.css";
import { updateSEO } from "../utils/seo";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const prevTitle = updateSEO({
      title: "My Profile | Eucrasia",
      description: "Manage your Eucrasia account details and view your order history."
    }, "/profile");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, email, role, created_at")
        .eq("id", user.id)
        .single();
      setProfile(data || {});
      setLoading(false);
    };
    fetchProfile();
  }, [user, navigate]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="profile-page">
        <section className="profile-section">
          <p className="text-slate-500">Loading profile...</p>
        </section>
      </div>
    );
  }

  return (
    <div className="profile-page bg-white text-slate-900">
      <section className="profile-section mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-emerald-900 mb-8">My Profile</h1>
        <div className="card-base p-6 space-y-6">
          <div>
            <label className="profile-label">Name</label>
            <p className="profile-value">{profile?.full_name || user.user_metadata?.full_name || "-"}</p>
          </div>
          <div>
            <label className="profile-label">Email</label>
            <p className="profile-value">{profile?.email || user.email || "-"}</p>
          </div>
          <div>
            <label className="profile-label">Account type</label>
            <p className="profile-value">{profile?.role === "admin" ? "Admin" : "Customer"}</p>
          </div>
          <div className="pt-4 border-t border-slate-200">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 text-emerald-700 font-medium hover:text-emerald-800"
            >
              View order history
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
