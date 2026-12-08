import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock3, Store, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";

const serviceOptions = [
  "Black & white printing", "Colour printing", "Photocopying", "Scanning",
  "Binding", "Lamination", "Photo printing", "Project printing",
];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function ShopRegistrationPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [ownerName, setOwnerName] = useState("");
  const [shopName, setShopName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("Tamil Nadu");
  const [postalCode, setPostalCode] = useState("");
  const [details, setDetails] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [opening, setOpening] = useState("09:00");
  const [closing, setClosing] = useState("20:00");
  const [holidays, setHolidays] = useState<string[]>(["Sunday"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [existingApplicationId, setExistingApplicationId] = useState<string | null>(null);
  const [existingStatus, setExistingStatus] = useState<string | null>(null);
  const [loadingApplication, setLoadingApplication] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkUser() {
      if (!supabase) { setCheckingAuth(false); return; }
      const { data } = await supabase.auth.getUser();
      if (active) {
        const currentUserId = data.user?.id ?? null;
        setUserId(currentUserId);
        setEmail(data.user?.email ?? "");
        setCheckingAuth(false);
        if (currentUserId && supabase) {
          setLoadingApplication(true);
          const { data: application, error: applicationError } = await supabase
            .from("shop_applications")
            .select("id,status,owner_name,shop_name,mobile,email,address_line,area,city,district,state,postal_code,business_details,services_requested,opening_time,closing_time,weekly_holidays")
            .eq("applicant_user_id", currentUserId)
            .in("status", ["rejected", "needs_information"])
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (active && application && !applicationError) {
            setExistingApplicationId(application.id);
            setExistingStatus(application.status);
            setOwnerName(application.owner_name || "");
            setShopName(application.shop_name || "");
            setMobile(application.mobile || "");
            setEmail(application.email || data.user?.email || "");
            setAddress(application.address_line || "");
            setArea(application.area || "");
            setCity(application.city || "");
            setDistrict(application.district || "");
            setState(application.state || "Tamil Nadu");
            setPostalCode(application.postal_code || "");
            setDetails(application.business_details || "");
            setServices(application.services_requested || []);
            setOpening((application.opening_time || "09:00").slice(0,5));
            setClosing((application.closing_time || "20:00").slice(0,5));
            setHolidays(application.weekly_holidays || []);
          } else if (applicationError) {
            setError(applicationError.message);
          }
          if (active) setLoadingApplication(false);
        }
      }
    }
    void checkUser();
    return () => { active = false; };
  }, []);

  function toggleItem(value: string, list: string[], setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter(x => x !== value) : [...list, value]);
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!supabase) { setError("Supabase is not configured. Check your .env.local file."); return; }
    if (!userId) { setError("Please log in before submitting your shop application."); return; }
    if (services.length === 0) { setError("Select at least one service offered by your shop."); return; }
    if (mobile.replace(/\D/g, "").length < 10) { setError("Enter a valid 10-digit mobile number."); return; }
    setBusy(true);
    const applicationValues = {
      owner_name: ownerName.trim(),
      shop_name: shopName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      address_line: address.trim(),
      area: area.trim() || null,
      city: city.trim(),
      district: district.trim() || null,
      state: state.trim(),
      postal_code: postalCode.trim() || null,
      business_details: details.trim() || null,
      services_requested: services,
      opening_time: opening || null,
      closing_time: closing || null,
      weekly_holidays: holidays,
    };
    const result = existingApplicationId
      ? await supabase.from("shop_applications").update({
          ...applicationValues,
          status: "pending",
          reviewed_by: null,
          reviewed_at: null,
          review_notes: null,
          rejection_reason: null,
          resulting_shop_id: null,
        }).eq("id", existingApplicationId).eq("applicant_user_id", userId).select("reference_code").single()
      : await supabase.from("shop_applications").insert({
          ...applicationValues,
          applicant_user_id: userId,
          status: "pending",
        }).select("reference_code").single();
    if (result.error) setError(result.error.message);
    else setReference(result.data.reference_code);
    setBusy(false);
  }

  if (checkingAuth) return <main className="registration-page"><div className="registration-card registration-message">Checking your account...</div></main>;
  if (!supabase) return <main className="registration-page"><div className="registration-card registration-message"><h1>Connect XeroxMate first</h1><p>Supabase is not configured. Add your project URL and publishable key to the root .env.local file, then restart the app.</p></div></main>;
  if (!userId) return <main className="registration-page"><div className="registration-card registration-message"><Store size={30}/><h1>Log in to register your shop</h1><p>You need a XeroxMate account so the Super Admin can link the approved shop to its owner account.</p><Link className="btn btn-primary" to="/login">Log in / Create account</Link><Link className="registration-back" to="/">Back to home</Link></div></main>;
  if (loadingApplication) return <main className="registration-page"><div className="registration-card registration-message">Loading your previous application...</div></main>;
  if (reference) return <main className="registration-page"><section className="registration-card registration-success"><CheckCircle2 size={44} color="#16834b"/><span className="section-kicker">APPLICATION SUBMITTED</span><h1>{existingApplicationId ? "Your application has been resubmitted" : "Your shop application is received"}</h1><p>Our Super Admin team will review your updated details. You can use this reference number when contacting support.</p><div className="reference-box"><small>APPLICATION REFERENCE</small><strong>{reference}</strong></div><div className="registration-status"><Clock3 size={16}/> Status: Pending review</div><Link className="btn btn-primary" to="/dashboard">Go to dashboard</Link></section></main>;

  return <main className="registration-page">
    <div className="registration-container">
      <Link className="admin-back" to="/"><ArrowLeft size={15}/> Back to home</Link>
      <div className="registration-intro"><span className="section-kicker">XEROXMATE FOR BUSINESS</span><h1>{existingApplicationId ? "Update and resubmit your application" : "Register your Xerox shop"}</h1><p>{existingApplicationId ? "Your previous details are pre-filled. Correct the details based on the admin feedback and resubmit for review." : "Submit your shop details. After verification and approval, your shop can be listed on XeroxMate."}</p>{existingStatus === "rejected" && <div className="admin-alert error">Your previous application was rejected. Update the details and resubmit below.</div>}{existingStatus === "needs_information" && <div className="admin-alert">The admin requested more information. Update the details and submit again.</div>}</div>
      {error && <div className="admin-alert error">{error}</div>}
      <form className="registration-card registration-form" onSubmit={submitApplication}>
        <section className="registration-section"><h2>Owner information</h2><div className="registration-grid">
          <label>Owner full name *<input required value={ownerName} onChange={e=>setOwnerName(e.target.value)} placeholder="Enter owner name"/></label>
          <label>Mobile number *<input required type="tel" inputMode="numeric" maxLength={15} value={mobile} onChange={e=>setMobile(e.target.value)} placeholder="10-digit mobile number"/></label>
          <label className="full">Email address *<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="owner@example.com"/></label>
        </div></section>
        <section className="registration-section"><h2>Shop details</h2><div className="registration-grid">
          <label className="full">Shop name *<input required value={shopName} onChange={e=>setShopName(e.target.value)} placeholder="Your Xerox shop name"/></label>
          <label className="full">Shop address *<input required value={address} onChange={e=>setAddress(e.target.value)} placeholder="Door no, street and landmark"/></label>
          <label>Area / locality<input value={area} onChange={e=>setArea(e.target.value)} placeholder="Area"/></label>
          <label>City *<input required value={city} onChange={e=>setCity(e.target.value)} placeholder="City"/></label>
          <label>District<input value={district} onChange={e=>setDistrict(e.target.value)} placeholder="District"/></label>
          <label>State *<input required value={state} onChange={e=>setState(e.target.value)} /></label>
          <label>PIN code<input inputMode="numeric" maxLength={6} value={postalCode} onChange={e=>setPostalCode(e.target.value)} placeholder="6-digit PIN code"/></label>
        </div></section>
        <section className="registration-section"><h2>Services offered *</h2><p className="registration-help">Select all services available at your shop.</p><div className="service-check-grid">
          {serviceOptions.map(item=><label className="service-check" key={item}><input type="checkbox" checked={services.includes(item)} onChange={()=>toggleItem(item,services,setServices)}/><span>{item}</span></label>)}
        </div></section>
        <section className="registration-section"><h2>Business hours</h2><div className="registration-grid">
          <label>Opening time<input type="time" value={opening} onChange={e=>setOpening(e.target.value)}/></label>
          <label>Closing time<input type="time" value={closing} onChange={e=>setClosing(e.target.value)}/></label>
        </div><p className="registration-help">Weekly holidays</p><div className="service-check-grid holiday-grid">
          {weekdays.map(day=><label className="service-check" key={day}><input type="checkbox" checked={holidays.includes(day)} onChange={()=>toggleItem(day,holidays,setHolidays)}/><span>{day}</span></label>)}
        </div></section>
        <section className="registration-section"><h2>About your business</h2><label className="registration-textarea">Additional details (optional)<textarea rows={4} maxLength={1200} value={details} onChange={e=>setDetails(e.target.value)} placeholder="Tell us about your shop, equipment or special services..."/></label></section>
        <div className="registration-submit"><p>By submitting, you confirm that the details provided are accurate. Your shop will remain hidden until approved.</p><button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Submitting application..." : existingApplicationId ? "Resubmit application" : "Submit shop application"}</button></div>
      </form>
    </div>
  </main>;
}
