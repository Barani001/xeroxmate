import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Clock3, Eye, LoaderCircle, RefreshCw, Search, X } from "lucide-react";
import { supabase } from "../lib/supabase";

type Application = {
  id: string;
  reference_code: string;
  applicant_user_id: string | null;
  owner_name: string;
  shop_name: string;
  mobile: string;
  email: string;
  address_line: string;
  area: string | null;
  city: string;
  district: string | null;
  state: string;
  postal_code: string | null;
  business_details: string | null;
  services_requested: string[];
  opening_time: string | null;
  closing_time: string | null;
  weekly_holidays: string[];
  status: "pending" | "under_review" | "approved" | "rejected" | "needs_information";
  review_notes: string | null;
  rejection_reason: string | null;
  created_at: string;
};

const statusLabel: Record<Application["status"], string> = {
  pending: "Pending", under_review: "Under review", approved: "Approved",
  rejected: "Rejected", needs_information: "Needs information",
};

export function ShopApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selected, setSelected] = useState<Application | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [notes, setNotes] = useState("");

  const loadApplications = useCallback(async () => {
    if (!supabase) { setError("Supabase is not configured."); setLoading(false); return; }
    setLoading(true); setError("");
    const { data, error: queryError } = await supabase
      .from("shop_applications")
      .select("id,reference_code,applicant_user_id,owner_name,shop_name,mobile,email,address_line,area,city,district,state,postal_code,business_details,services_requested,opening_time,closing_time,weekly_holidays,status,review_notes,rejection_reason,created_at")
      .order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setApplications((data || []) as Application[]);
    setLoading(false);
  }, []);

  useEffect(() => { void loadApplications(); }, [loadApplications]);

  const visible = applications.filter((a) => {
    const matchesFilter = filter === "all" || a.status === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || [a.shop_name, a.owner_name, a.city, a.reference_code, a.email].some(v => (v || "").toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  async function updateStatus(next: "under_review" | "rejected" | "needs_information") {
    if (!supabase || !selected) return;
    if (next === "rejected" && !notes.trim()) { setError("Please enter a reason before rejecting an application."); return; }
    setBusy(true); setError(""); setNotice("");
    const { data: { user } } = await supabase.auth.getUser();
    const patch = {
      status: next,
      reviewed_by: user?.id ?? null,
      review_notes: notes.trim() || null,
      rejection_reason: next === "rejected" ? notes.trim() : null,
      reviewed_at: new Date().toISOString(),
    };
    const { error: updateError } = await supabase.from("shop_applications").update(patch).eq("id", selected.id);
    if (updateError) setError(updateError.message);
    else { setNotice(`Application ${statusLabel[next].toLowerCase()}.`); setSelected(null); setNotes(""); await loadApplications(); }
    setBusy(false);
  }

  async function approve() {
    if (!supabase || !selected) return;
    if (!selected.applicant_user_id) {
      setError("This application was submitted without a signed-in XeroxMate account. Ask the owner to create an account and submit again before approval.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    const { error: rpcError } = await supabase.rpc("approve_shop_application", {
      p_application_id: selected.id,
      admin_notes: notes.trim() || null,
    });
    if (rpcError) setError(rpcError.message);
    else { setNotice("Shop approved and shop-admin access assigned."); setSelected(null); setNotes(""); await loadApplications(); }
    setBusy(false);
  }

  return <main className="admin-page">
    <div className="admin-heading">
      <div><Link className="admin-back" to="/dashboard"><ArrowLeft size={15}/> Back to dashboard</Link>
        <span className="section-kicker">SUPER ADMIN / SHOPS</span>
        <h1>Shop applications</h1><p>Review applications submitted by Xerox shop owners.</p>
      </div>
      <button className="btn btn-outline" onClick={() => void loadApplications()} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </div>

    <div className="admin-stats">
      {(["pending","under_review","approved","rejected"] as const).map(status =>
        <button key={status} className={`admin-stat ${filter === status ? "active" : ""}`} onClick={() => setFilter(filter === status ? "all" : status)}>
          <span>{statusLabel[status]}</span><strong>{applications.filter(a => a.status === status).length}</strong>
        </button>
      )}
    </div>

    <div className="admin-toolbar">
      <div className="admin-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search shop, owner, city or reference"/></div>
      <select className="admin-filter" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="all">All applications</option><option value="pending">Pending</option><option value="under_review">Under review</option><option value="needs_information">Needs information</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
      </select>
    </div>

    {error && <div className="admin-alert error">{error}</div>}
    {notice && <div className="admin-alert success">{notice}</div>}
    {loading ? <div className="admin-empty"><LoaderCircle className="spin"/> Loading applications...</div> :
      visible.length === 0 ? <div className="admin-empty"><Clock3 size={24}/><strong>No applications found</strong><span>New shop applications will appear here.</span></div> :
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Shop / Reference</th><th>Owner</th><th>Location</th><th>Submitted</th><th>Status</th><th></th></tr></thead>
        <tbody>{visible.map(a => <tr key={a.id}><td><strong>{a.shop_name}</strong><small>{a.reference_code}</small></td><td>{a.owner_name}<small>{a.mobile}</small></td><td>{a.city}{a.state ? `, ${a.state}` : ""}</td><td>{new Date(a.created_at).toLocaleDateString("en-IN")}</td><td><span className={`application-status ${a.status}`}>{statusLabel[a.status]}</span></td><td><button className="btn btn-outline btn-small" onClick={() => {setSelected(a);setNotes(a.review_notes || "");setError("");setNotice("");}}><Eye size={14}/> Review</button></td></tr>)}</tbody>
      </table></div>
    }

    {selected && <div className="admin-modal-backdrop" role="presentation" onMouseDown={e => {if(e.target===e.currentTarget)setSelected(null);}}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="application-title">
        <div className="admin-modal-head"><div><span className="section-kicker">APPLICATION {selected.reference_code}</span><h2 id="application-title">{selected.shop_name}</h2></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="Close"><X size={20}/></button></div>
        <div className="application-details">
          <div><label>Owner</label><strong>{selected.owner_name}</strong></div><div><label>Phone</label><strong>{selected.mobile}</strong></div>
          <div><label>Email</label><strong>{selected.email}</strong></div><div><label>Applicant account</label><strong>{selected.applicant_user_id ? "Linked" : "Not linked"}</strong></div>
          <div className="wide"><label>Address</label><strong>{[selected.address_line,selected.area,selected.city,selected.district,selected.state,selected.postal_code].filter(Boolean).join(", ")}</strong></div>
          <div><label>Business hours</label><strong>{selected.opening_time || "Not given"} – {selected.closing_time || "Not given"}</strong></div>
          <div><label>Weekly holidays</label><strong>{selected.weekly_holidays?.join(", ") || "Not specified"}</strong></div>
          <div className="wide"><label>Services requested</label><strong>{selected.services_requested?.join(", ") || "Not specified"}</strong></div>
          <div className="wide"><label>Business details</label><p>{selected.business_details || "No additional details."}</p></div>
        </div>
        <label className="admin-notes-label">Review notes / rejection reason</label>
        <textarea className="admin-notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add notes for this application..."/>
        <div className="admin-modal-actions">
          <button className="btn btn-outline" disabled={busy} onClick={() => void updateStatus("under_review")}><Clock3 size={15}/> Mark reviewing</button>
          <button className="btn btn-outline danger-outline" disabled={busy} onClick={() => void updateStatus("rejected")}><X size={15}/> Reject</button>
          <button className="btn btn-primary" disabled={busy || selected.status === "approved"} onClick={() => void approve()}><Check size={15}/> {busy ? "Please wait..." : "Approve shop"}</button>
        </div>
      </section>
    </div>}
  </main>;
}
