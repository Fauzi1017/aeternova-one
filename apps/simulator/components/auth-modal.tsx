"use client";
import { useState } from "react";
import { browserAuth } from "../lib/auth";
import { Modal } from "./common";
export function AuthModal({
  onClose,
  next = "/simulator",
}: {
  onClose: () => void;
  next?: string;
}) {
  const [email, setEmail] = useState(""),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState("");
  const configured =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  async function signIn(provider: "email" | "google") {
    const client = browserAuth();
    if (!client) return;
    setPending(true);
    setMessage("");
    try {
      const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
      const { error } =
        provider === "google"
          ? await client.auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo },
            })
          : await client.auth.signInWithOtp({
              email,
              options: { emailRedirectTo: redirectTo },
            });
      if (error) throw error;
      if (provider === "email")
        setMessage(
          "Check your email for a secure sign-in link. Your design remains on this device.",
        );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Sign-in failed. Please retry.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <Modal title="Save your solar design" onClose={onClose}>
      <p>
        Create an account to save this project and access it anywhere. Your
        guest design will only be uploaded after your explicit save request and
        sign-in.
      </p>
      {configured ? (
        <>
          <button
            className="button full"
            disabled={pending}
            onClick={() => void signIn("google")}
          >
            Continue with Google
          </button>
          <div className="auth-separator">or use email</div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void signIn("email");
            }}
          >
            <label className="form-field">
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <button className="button primary full" disabled={pending}>
              {pending ? "Connecting…" : "Continue with Email"}
            </button>
          </form>
        </>
      ) : (
        <div className="configuration-notice">
          <strong>Cloud accounts are not connected yet.</strong>
          <p>
            You can continue designing, simulate, and export your project
            locally. Cloud save and sharing will become available when the
            Aeternova account service is configured.
          </p>
        </div>
      )}
      {message && (
        <p role="status" className="modal-message">
          {message}
        </p>
      )}
      <button className="text-button" onClick={onClose}>
        Keep designing locally
      </button>
    </Modal>
  );
}
