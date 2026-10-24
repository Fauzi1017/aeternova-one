"use client";
import { useEffect, useState } from "react";
import { Modal } from "./common";
export function Sharing({ id, onClose }: { id: string; onClose: () => void }) {
  const [url, setUrl] = useState(""),
    [message, setMessage] = useState(""),
    [pending, setPending] = useState(false),
    [days, setDays] = useState(7),
    [confirm, setConfirm] = useState(false);
  useEffect(() => {
    fetch(`/api/projects/${id}/share`)
      .then((r) => r.json())
      .then((data) => {
        const active = data.shares?.find(
          (s: { enabled: boolean; expires_at: string | null }) =>
            s.enabled && (!s.expires_at || new Date(s.expires_at) > new Date()),
        );
        if (active) setUrl(`${location.origin}/share/${active.token}`);
      })
      .catch(() => setMessage("Could not load existing links."));
  }, [id]);
  async function action(remove = false) {
    setPending(true);
    setMessage("");
    try {
      const r = await fetch(`/api/projects/${id}/share`, {
        method: remove ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        ...(!remove
          ? { body: JSON.stringify({ confirm, expiresDays: days }) }
          : {}),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setUrl(remove ? "" : data.url);
      setMessage(
        remove
          ? "All existing links are disabled."
          : "Read-only snapshot created. Future edits do not change this snapshot.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Sharing failed. Please retry.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <Modal title="Share your solar design" onClose={onClose}>
      <p>
        Anyone with this link can view this simulation. Sharing publishes a
        read-only snapshot, including component notes. Review the document
        before publishing.
      </p>
      <label className="form-field">
        Link expires
        <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>After 7 days</option>
          <option value={30}>After 30 days</option>
          <option value={0}>No expiry</option>
        </select>
      </label>
      <label className="check-field">
        <input
          type="checkbox"
          checked={confirm}
          onChange={(e) => setConfirm(e.target.checked)}
        />
        I confirm this design is ready to be shared publicly by link.
      </label>
      <button
        className="button primary full"
        disabled={pending || !confirm}
        onClick={() => void action()}
      >
        Create read-only link
      </button>
      {url && (
        <>
          <label className="form-field">
            Share URL
            <input readOnly value={url} />
          </label>
          <div className="button-row">
            <button
              className="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  setMessage("Link copied.");
                } catch {
                  setMessage("Select and copy the link manually.");
                }
              }}
            >
              Copy link
            </button>
            <button
              className="button danger"
              disabled={pending}
              onClick={() => void action(true)}
            >
              Disable all links
            </button>
          </div>
        </>
      )}
      {message && (
        <p role="status" className="modal-message">
          {message}
        </p>
      )}
    </Modal>
  );
}
