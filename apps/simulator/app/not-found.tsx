import Link from "next/link";
export default function NotFound() {
  return (
    <div className="workspace-error">
      <h1>Design not found.</h1>
      <p>This page is unavailable.</p>
      <Link className="button primary" href="/">
        Return to Solar Studio
      </Link>
    </div>
  );
}
