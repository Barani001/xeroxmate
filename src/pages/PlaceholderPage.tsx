import { ArrowLeft, Construction } from "lucide-react";
import { Link } from "react-router-dom";

type Props = { title: string; description: string };

export function PlaceholderPage({ title, description }: Props) {
  return (
    <main className="placeholder">
      <section className="placeholder-card">
        <div className="feature-icon" style={{ margin: "0 auto" }}><Construction size={22} /></div>
        <div className="section-kicker" style={{ marginTop: 20 }}>Coming in a later phase</div>
        <h1>{title}</h1>
        <p>{description}</p>
        <p style={{ fontSize: 12 }}>This route is part of the application foundation. It is not presented as a working backend feature yet.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 12 }}><ArrowLeft size={15} /> Back to home</Link>
      </section>
    </main>
  );
}