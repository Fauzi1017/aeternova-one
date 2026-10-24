"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderOpen, Trash2, ArrowUpRight, LogOut } from "lucide-react";
import { browserAuth } from "../lib/auth";
import { AuthModal } from "./auth-modal";
import { Modal } from "./common";
export function ProjectDashboard() {
  const [items, setItems] = useState<
      { id: string; name: string; updated_at: string }[]
    >([]),
    [message, setMessage] = useState("Loading your projects…"),
    [auth, setAuth] = useState(false),
    [remove, setRemove] = useState(""),
    [refresh, setRefresh] = useState(0),
    [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      const client = browserAuth();
      if (!client) {
        setMessage(
          "Cloud accounts are not connected yet. You can still design and save locally.",
        );
        return;
      }
      const {
        data: { user },
      } = await client.auth.getUser();
      if (!active) return;
      if (!user) {
        setSignedIn(false);
        setMessage(
          "Sign in to view your cloud designs. Your local draft remains in the studio.",
        );
        return;
      }
      setSignedIn(true);
      try {
        const r = await fetch("/api/projects");
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (active) {
          setItems(data.projects);
          setMessage(
            data.projects.length
              ? ""
              : "No cloud projects yet. Start a design and choose Save.",
          );
        }
      } catch (error) {
        if (active)
          setMessage(
            error instanceof Error ? error.message : "Could not load projects.",
          );
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [refresh]);
  return (
    <>
      <div className="dashboard-actions">
        <Link className="button primary" href="/simulator">
          Open studio <ArrowUpRight size={16} />
        </Link>
        {signedIn ? (
          <button
            className="button"
            onClick={async () => {
              await browserAuth()?.auth.signOut();
              setItems([]);
              setRefresh((v) => v + 1);
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
        ) : (
          <button className="button" onClick={() => setAuth(true)}>
            Sign in
          </button>
        )}
        <button className="button" onClick={() => setRefresh((v) => v + 1)}>
          Refresh
        </button>
      </div>
      {message && (
        <div className="dashboard-empty">
          <FolderOpen size={32} />
          <p role="status">{message}</p>
        </div>
      )}
      <div className="project-grid">
        {items.map((p) => (
          <div className="project-tile" key={p.id}>
            <FolderOpen />
            <h2>{p.name}</h2>
            <p>Updated {new Date(p.updated_at).toLocaleDateString()}</p>
            <div className="button-row">
              <Link className="text-link" href={`/simulator/${p.id}`}>
                Open design ↗
              </Link>
              <button
                className="icon-button danger"
                aria-label={`Delete ${p.name}`}
                onClick={() => setRemove(p.id)}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {auth && (
        <AuthModal onClose={() => setAuth(false)} next="/account/projects" />
      )}
      {remove && (
        <Modal title="Delete this cloud project?" onClose={() => setRemove("")}>
          <p>
            This deletes the saved project, its versions, and shared links.
            Download any required backup first.
          </p>
          <button
            className="button danger"
            onClick={async () => {
              try {
                const r = await fetch(`/api/projects/${remove}`, {
                  method: "DELETE",
                });
                if (!r.ok) throw new Error("Deletion failed. Please retry.");
                setRemove("");
                setRefresh((v) => v + 1);
              } catch (error) {
                setMessage(
                  error instanceof Error ? error.message : "Deletion failed.",
                );
                setRemove("");
              }
            }}
          >
            Delete project
          </button>
        </Modal>
      )}
    </>
  );
}
