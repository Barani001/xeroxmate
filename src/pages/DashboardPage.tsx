import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LogOut, ShieldCheck, Store, Users, UserRound, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";

type Profile = { id: string; full_name: string; email: string | null; role: string; phone: string | null };
type ShopApplication = {
  id: string;
  reference_code: string;
  shop_name: string;
  status: "pending" | "under_review" | "approved" | "rejected" | "needs_information";
  review_notes: string | null;
  rejection_reason: string | null;
  created_at: string;
  reviewed_at: string | null;
};
const labels: Record<string, string> = {
  super_admin: "Super Admin", shop_admin: "Shop Admin", shop_owner: "Shop Owner",
  student: "Student", staff: "Staff",
};
const statusLabels: Record<ShopApplication["status"], string> = {
  pending: "Pending review", under_review: "Under review", approved: "Approved",
  rejected: "Rejected", needs_information: "Needs information",
};

export function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [application, setApplication] = useState<ShopApplication | null>(null);
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function loadApplication(userId: string) {
    if (!supabase) return;
    setApplicationLoading(true);
    setApplicationError("");
    const { data, error: queryError } = await supabase
      .from("shop_applications")
      .select("id,reference_code,shop_name,status,review_notes,rejection_reason,created_at,reviewed_at")
      .eq("applicant_user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (queryError) {
      setApplicationError(queryError.message);
      setApplication(null);
    } else {
      setApplication(data as ShopApplication | null);
    }
    setApplicationLoading(false);
  }

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) { navigate("/login"); return; }
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) { navigate("/login"); return; }
      const { data, error: profileError } = await supabase
        .from("profiles").select("id,full_name,email,role,phone").eq("id", user.id).single();
      if (!alive) return;
      if (profileError) setError(profileError.message);
      else {
        setProfile(data as Profile);
        if (data.role === "shop_owner" || data.role === "shop_admin") void loadApplication(user.id);
      }
      setProfileLoading(false);
    }
    void load();
    const { data: { subscription } } = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate("/login");
    }) ?? { data: { subscription: { unsubscribe: () => {} } } };
    return () => { alive = false; subscription.unsubscribe(); };
  }, [navigate]);

  async function logout() {
    await supabase?.auth.signOut();
    navigate("/login");
  }

  if (profileLoading) return <main className="dashboard-wrap"><div className="dashboard-loading">Loading your XeroxMate workspace...</div></main>;
  if (error || !profile) return <main className="dashboard-wrap"><div className="dashboard-panel"><h2>Could not load your profile</h2><p>{error || "Profile not found."}</p><button className="btn btn-outline" onClick={logout}>Sign out</button></div></main>;

  const desc: Record<string, string> = {
    shop_owner: "Submit your shop for verification and track the onboarding process.",
    super_admin: "Review shop applications and oversee the XeroxMate platform.",
    shop_admin: "Manage your approved shop, orders and team.",
    student: "Find a print shop, place document orders and track collection.",
    staff: "View assigned work and help process print orders.",
  };
  const items = profile.role === "shop_owner"
    ? [[Store, "Register your shop", "Submit shop details for Super Admin approval"]] as const
    : profile.role === "super_admin"
      ? [[Store, "Shop applications", "Review and approve registered shops"], [Users, "Platform users", "Manage customer and shop access"], [ShieldCheck, "Platform controls", "Audit and platform settings"]] as const
      : profile.role === "shop_admin"
        ? [[Store, "Shop workspace", "Shop profile, services and pricing"], [Users, "Orders and team", "Process orders and manage staff"]] as const
        : [[Store, "Find print shops", "Discover available Xerox shops"], [UserRound, "My orders", "Your print orders and order history"]] as const;

  return <main className="dashboard-wrap">
    <div className="dashboard-top">
      <div><span className="section-kicker">XEROXMATE WORKSPACE</span><h1>Hello, {profile.full_name || "there"} 👋</h1><p>{desc[profile.role] || "Welcome to your XeroxMate workspace."}</p></div>
      <button className="btn btn-outline" onClick={logout}><LogOut size={16}/> Sign out</button>
    </div>
    <section className="profile-strip">
      <div className="profile-avatar">{(profile.full_name || "X").charAt(0).toUpperCase()}</div>
      <div><strong>{profile.full_name}</strong><span>{profile.email}</span></div>
      <span className="role-chip">{labels[profile.role] || profile.role}</span>
    </section>

    {(profile.role === "shop_owner" || profile.role === "shop_admin") && <section className="owner-application-panel">
      <div className="owner-application-heading">
        <div><span className="section-kicker">SHOP ONBOARDING</span><h2>Your shop application</h2><p>Track the latest decision made by the XeroxMate Super Admin.</p></div>
        <button className="btn btn-outline btn-small" onClick={() => void loadApplication(profile.id)} disabled={applicationLoading}><RefreshCw size={14}/> Refresh</button>
      </div>
      {applicationLoading ? <p className="owner-application-muted">Loading your application...</p>
        : applicationError ? <div className="admin-alert error">{applicationError}</div>
        : !application ? <div className="owner-application-empty"><strong>No shop application found</strong><span>Submit your shop details to start the verification process.</span>{profile.role === "shop_owner" && <Link className="btn btn-primary" to="/register-shop">Register your shop</Link>}</div>
        : <div className="owner-application-content">
          <div className="owner-application-meta"><div><small>SHOP NAME</small><strong>{application.shop_name}</strong></div><div><small>REFERENCE</small><strong>{application.reference_code}</strong></div><div><small>SUBMITTED</small><strong>{new Date(application.created_at).toLocaleDateString("en-IN")}</strong></div></div>
          <div className="owner-application-status-row"><span className="owner-application-label">Application status</span><span className={`application-status ${application.status}`}>{statusLabels[application.status]}</span></div>
          {application.status === "rejected" && <div className="owner-rejection-reason"><strong>Reason for rejection</strong><p>{application.rejection_reason || application.review_notes || "No rejection reason was provided. Please contact XeroxMate support."}</p></div>}
          {application.status === "needs_information" && <div className="owner-rejection-reason"><strong>Additional information requested</strong><p>{application.review_notes || "Please contact XeroxMate support for details."}</p></div>}
          {application.status === "approved" && <p className="owner-application-success">Your shop application has been approved.</p>}
          {(application.status === "rejected" || application.status === "needs_information") && (profile.role === "shop_owner" || profile.role === "shop_admin") && <div className="owner-application-resubmit"><p>Update the requested details and send your application for review again.</p><Link className="btn btn-primary" to="/register-shop"><RefreshCw size={15}/> {application.status === "rejected" ? "Update & resubmit application" : "Provide information & resubmit"}</Link></div>}
        </div>}
    </section>}

    <div className="dashboard-section-head"><h2>Your workspace</h2><p>Tools available for your account</p></div>
    <div className="workspace-grid">{items.map(([Icon, title, itemDesc]) => {
      const target = profile.role === "super_admin" && title === "Shop applications" ? "/admin/shop-applications"
        : profile.role === "shop_owner" && title === "Register your shop" ? "/register-shop" : null;
      const content = <><div className="workspace-icon"><Icon size={20}/></div><h3>{title}</h3><p>{itemDesc}</p><span className="module-status">{target ? "Open module" : "Next module"}</span></>;
      return target ? <Link className="workspace-card workspace-card-link" key={title} to={target}>{content}</Link>
        : <article className="workspace-card" key={title}>{content}</article>;
    })}</div>
    <div className="dashboard-footnote">Supabase authentication and the shop-application review module are connected.</div>
  </main>;
}
