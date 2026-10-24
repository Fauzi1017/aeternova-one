"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Undo2,
  Redo2,
  Save,
  Share2,
  Play,
  Pause,
  Download,
  Upload,
  Settings2,
  Sparkles,
  Plus,
  PanelLeft,
  SlidersHorizontal,
  ChartNoAxesCombined,
  X,
  Maximize,
  RotateCcw,
  ChevronLeft,
} from "lucide-react";
import { emptyProject, type ProjectDocument } from "@aeternova/schema";
import { simulate, type SimulationResult } from "@aeternova/simulation-engine";
import { useEditor } from "../stores/editor";
import { loadGuest, saveGuest, migrationKey } from "../lib/persistence";
import { exampleProject, normalizeDocument } from "../lib/example";
import { browserAuth } from "../lib/auth";
import { CanvasAdapter } from "./canvas-adapter";
import { ComponentLibrary } from "./library";
import { Inspector } from "./inspector";
import { Results } from "./results";
import { Brand, Modal } from "./common";
import { AuthModal } from "./auth-modal";
import { Settings } from "./settings";
import { AutoDesign } from "./auto-design";
import { Report } from "./report";
import { Sharing } from "./sharing";
export function Editor({
  projectId,
  shareToken,
}: {
  projectId?: string;
  shareToken?: string;
}) {
  const router = useRouter();
  const readOnly = !!shareToken;
  const project = useEditor((s) => s.project),
    running = useEditor((s) => s.running),
    notice = useEditor((s) => s.notice),
    past = useEditor((s) => s.past),
    future = useEditor((s) => s.future);
  const [ready, setReady] = useState(false),
    [loadError, setLoadError] = useState(""),
    [storage, setStorage] = useState("Opening your workspace…"),
    [result, setResult] = useState<SimulationResult | null>(null),
    [modal, setModal] = useState(""),
    [shareId, setShareId] = useState(""),
    [saving, setSaving] = useState(false),
    [mobilePanel, setMobilePanel] = useState("canvas"),
    [replacement, setReplacement] = useState<ProjectDocument | null>(null),
    [versions, setVersions] = useState<
      { id: string; created_at: string; document: ProjectDocument }[]
    >([]);
  const cloud = useRef(projectId || ""),
    revision = useRef(0),
    saveId = useRef(""),
    fileInput = useRef<HTMLInputElement>(null),
    saveChain = useRef(Promise.resolve());
  const saveCloud = useCallback(async (): Promise<string | null> => {
    if (readOnly) return null;
    const snapshot = useEditor.getState().project;
    try {
      await saveChain.current;
      await saveGuest(snapshot);
      setStorage("Saved on this device");
    } catch {
      useEditor
        .getState()
        .notify(
          "Local storage is unavailable. Export JSON before closing this page.",
        );
      return null;
    }
    const auth = browserAuth();
    const user = auth ? (await auth.auth.getUser()).data.user : null;
    if (!user) {
      try {
        sessionStorage.setItem(
          migrationKey,
          JSON.stringify({ action: "save" }),
        );
      } catch {
        /* Current in-memory design remains available. */
      }
      setModal("auth");
      return null;
    }
    setSaving(true);
    try {
      saveId.current ||= crypto.randomUUID();
      const response = await fetch(
        cloud.current ? `/api/projects/${cloud.current}` : "/api/projects",
        {
          method: cloud.current ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: saveId.current,
            document: snapshot,
            revision: revision.current,
          }),
        },
      );
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      cloud.current = body.id;
      revision.current = body.revision;
      sessionStorage.removeItem(migrationKey);
      useEditor.setState({ dirty: false });
      useEditor
        .getState()
        .notify(
          "Project saved to your account. A local recovery copy is retained.",
        );
      if (!projectId) router.replace(`/simulator/${body.id}`);
      return body.id;
    } catch (error) {
      useEditor
        .getState()
        .notify(
          error instanceof Error
            ? error.message
            : "Cloud save failed. Your local design remains available.",
        );
      return null;
    } finally {
      setSaving(false);
    }
  }, [projectId, readOnly, router]);
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setReady(false);
      setLoadError("");
      try {
        let doc: ProjectDocument;
        let rev = 0;
        if (shareToken || projectId) {
          const response = await fetch(
            shareToken
              ? `/api/share/${shareToken}`
              : `/api/projects/${projectId}`,
            { cache: "no-store" },
          );
          const body = await response.json();
          if (!response.ok) throw new Error(body.error);
          doc = normalizeDocument(body.document);
          rev = body.revision || 0;
        } else {
          const local = await loadGuest();
          if (cancelled) return;
          doc = local || emptyProject();
          const params = new URLSearchParams(location.search);
          if (params.has("example")) {
            if (local && local.nodes.length) setReplacement(exampleProject());
            else doc = exampleProject();
            window.history.replaceState(window.history.state, "", "/simulator");
          }
          if (params.has("auth_error"))
            useEditor
              .getState()
              .notify(
                "Sign-in could not be completed. Your local design is still available.",
              );
        }
        if (cancelled) return;
        useEditor.setState({
          project: doc,
          past: [],
          future: [],
          selectedId: null,
          selectedIds: [],
          running: false,
          dirty: false,
        });
        cloud.current = projectId || "";
        revision.current = rev;
        setStorage(
          readOnly
            ? "Read-only shared snapshot"
            : "Saved locally · no account needed",
        );
        setReady(true);
        setTimeout(() => window.dispatchEvent(new Event("aeternova:fit")), 700);
        if (!readOnly) {
          const auth = browserAuth();
          const user = auth ? (await auth.auth.getUser()).data.user : null;
          let raw: string | null = null;
          try {
            raw = sessionStorage.getItem(migrationKey);
          } catch {
            /* Storage restrictions must not block the guest editor. */
          }
          if (user && raw) {
            const pending = JSON.parse(raw);
            if (pending.action === "save") await saveCloud();
            else if (
              pending.action === "duplicate" &&
              /^[a-f0-9]{48}$/.test(pending.token)
            ) {
              const r = await fetch(`/api/share/${pending.token}/duplicate`, {
                method: "POST",
              });
              const data = await r.json();
              if (!r.ok) throw new Error(data.error);
              sessionStorage.removeItem(migrationKey);
              router.replace(`/simulator/${data.id}`);
            }
          }
        }
      } catch (error) {
        if (!cancelled)
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not restore your project. Your stored document has not been overwritten.",
          );
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, [projectId, shareToken, readOnly, saveCloud, router]);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      try {
        setResult(simulate(project));
      } catch (error) {
        useEditor
          .getState()
          .notify(
            error instanceof Error
              ? error.message
              : "Simulation failed. Check component settings.",
          );
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [project, ready]);
  useEffect(() => {
    if (!ready || readOnly || loadError) return;
    const timer = setTimeout(() => {
      saveChain.current = saveChain.current
        .catch(() => {})
        .then(async () => {
          await saveGuest(project);
          setStorage("Saved on this device");
        })
        .catch(() =>
          setStorage(
            "Storage unavailable — export JSON to preserve your work.",
          ),
        );
    }, 650);
    return () => clearTimeout(timer);
  }, [project, ready, readOnly, loadError]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const state = useEditor.getState();
      state.setTime((state.timeIndex + 1) % 96);
    }, 450);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!ready || loadError) return;
      if ((e.target as HTMLElement).closest("input,textarea,select,dialog"))
        return;
      const state = useEditor.getState();
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === "r"
      ) {
        e.preventDefault();
        state.setRunning(!state.running);
      }
      if (readOnly) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveCloud();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) state.redo();
        else state.undo();
      }
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "d" &&
        state.selectedId
      ) {
        e.preventDefault();
        state.duplicate(state.selectedIds);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [readOnly, saveCloud, ready, loadError]);
  async function share() {
    const id = await saveCloud();
    if (id) {
      setShareId(id);
      setModal("share");
    }
  }
  async function duplicateShared() {
    try {
      sessionStorage.setItem(
        migrationKey,
        JSON.stringify({ action: "duplicate", token: shareToken }),
      );
      const auth = browserAuth();
      const user = auth ? (await auth.auth.getUser()).data.user : null;
      if (!user) {
        setModal("auth");
        return;
      }
      const r = await fetch(`/api/share/${shareToken}/duplicate`, {
        method: "POST",
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      sessionStorage.removeItem(migrationKey);
      router.push(`/simulator/${data.id}`);
    } catch (error) {
      useEditor
        .getState()
        .notify(
          error instanceof Error
            ? error.message
            : "Could not duplicate this design.",
        );
    }
  }
  function exportJson() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(project, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "aeternova-solar-design.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  async function history() {
    if (!cloud.current) {
      useEditor
        .getState()
        .notify("Save to your account to start version history.");
      return;
    }
    try {
      const r = await fetch(`/api/projects/${cloud.current}/versions`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setVersions(data.versions);
      setModal("history");
    } catch (error) {
      useEditor
        .getState()
        .notify(
          error instanceof Error ? error.message : "Could not load history.",
        );
    }
  }
  function closeAuth() {
    try {
      sessionStorage.removeItem(migrationKey);
    } catch {
      /* Storage may be restricted. */
    }
    setModal("");
  }
  if (!ready && !loadError)
    return (
      <div className="canvas-loading" role="status">
        Opening your solar workspace…
      </div>
    );
  if (loadError)
    return (
      <div className="workspace-error">
        <Brand />
        <h1>We could not open this design.</h1>
        <p role="alert">{loadError}</p>
        <p>Existing device storage has not been overwritten.</p>
        <div className="button-row">
          <button className="button" onClick={() => location.reload()}>
            Retry
          </button>
          <Link className="button" href="/">
            Back to home
          </Link>
          <button
            className="button"
            onClick={() => {
              setModal("auth");
            }}
          >
            Sign in
          </button>
        </div>
        {modal === "auth" && (
          <AuthModal
            onClose={closeAuth}
            next={projectId ? `/simulator/${projectId}` : "/simulator"}
          />
        )}
      </div>
    );
  return (
    <div className="studio">
      <header className="studio-header">
        <Brand />
        <span className="header-divider" />
        <input
          className="project-name"
          aria-label="Project name"
          value={project.metadata.name}
          readOnly={readOnly}
          maxLength={120}
          onChange={(e) => {
            if (e.target.value.trim())
              useEditor.getState().setProject({
                ...project,
                metadata: { ...project.metadata, name: e.target.value },
              });
          }}
        />
        <span className="local-badge">
          {readOnly ? "READ ONLY" : "LOCAL DRAFT"}
        </span>
        <div className="header-actions">
          {!readOnly && (
            <>
              <button
                className="icon-button"
                aria-label="Undo"
                disabled={!past.length}
                onClick={() => useEditor.getState().undo()}
              >
                <Undo2 size={17} />
              </button>
              <button
                className="icon-button"
                aria-label="Redo"
                disabled={!future.length}
                onClick={() => useEditor.getState().redo()}
              >
                <Redo2 size={17} />
              </button>
              <button
                className="button compact"
                onClick={() => void saveCloud()}
                disabled={saving}
              >
                <Save size={15} />
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                className="button compact"
                onClick={() => void share()}
                disabled={saving}
              >
                <Share2 size={15} />
                Share
              </button>
            </>
          )}
          {readOnly && (
            <button
              className="button compact"
              onClick={() => void duplicateShared()}
            >
              Duplicate to edit
            </button>
          )}
          <button
            className="button primary compact"
            disabled={!ready || !result}
            onClick={() => useEditor.getState().setRunning(!running)}
          >
            {running ? <Pause size={15} /> : <Play size={15} />}
            <span>{running ? "Pause" : "Run simulation"}</span>
          </button>
        </div>
      </header>
      <div className="studio-toolbar">
        <div className="toolbar-left">
          <Link href="/examples" aria-label="Back to examples">
            <ChevronLeft size={16} />
          </Link>
          <span className="status-dot" />
          <span>{storage}</span>
        </div>
        <div className="toolbar-actions">
          {!readOnly && (
            <>
              <button onClick={() => setReplacement(exampleProject())}>
                Example
              </button>
              <button onClick={() => setReplacement(emptyProject())}>
                <Plus size={14} />
                New
              </button>
              <button onClick={() => setModal("auto")}>
                <Sparkles size={14} />
                Auto-design
              </button>
              <button onClick={() => setModal("settings")}>
                <Settings2 size={14} />
                Assumptions
              </button>
              <button onClick={() => fileInput.current?.click()}>
                <Upload size={14} />
                Import
              </button>
              <button onClick={() => void history()}>
                <RotateCcw size={14} />
                History
              </button>
            </>
          )}
          <button onClick={exportJson}>
            <Download size={14} />
            JSON
          </button>
          <button onClick={() => setModal("report")}>Report</button>
          <button
            aria-label="Fit canvas"
            onClick={() => window.dispatchEvent(new Event("aeternova:fit"))}
          >
            <Maximize size={14} />
          </button>
        </div>
      </div>
      <nav className="mobile-tabs" aria-label="Workspace panels">
        {[
          ["canvas", Maximize],
          ["library", PanelLeft],
          ["inspector", SlidersHorizontal],
          ["results", ChartNoAxesCombined],
        ]
          .filter(([key]) => !readOnly || key !== "library")
          .map(([key, Icon]) => {
            const Symbol = Icon as typeof Maximize;
            return (
              <button
                key={String(key)}
                aria-pressed={mobilePanel === key}
                onClick={() => setMobilePanel(String(key))}
              >
                <Symbol size={16} />
                {String(key)}
              </button>
            );
          })}
      </nav>
      {notice && (
        <div className="studio-notice" role="status">
          <span>{notice}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => useEditor.getState().notify("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
      <div
        className={`studio-body mobile-${mobilePanel} ${readOnly ? "read-only" : ""}`}
      >
        {!readOnly && (
          <aside className="library-panel">
            <ComponentLibrary />
          </aside>
        )}
        <div className="studio-center">
          {ready ? (
            <CanvasAdapter readOnly={readOnly} />
          ) : (
            <div className="canvas-loading" role="status">
              Opening your solar workspace…
            </div>
          )}
          {result && <Results result={result} />}
        </div>
        <aside className="inspector-panel">
          <Inspector readOnly={readOnly} />
        </aside>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            if (file.size > 512000)
              throw new Error("File exceeds the 500 KB limit.");
            setReplacement(normalizeDocument(JSON.parse(await file.text())));
          } catch (error) {
            useEditor
              .getState()
              .notify(
                error instanceof Error
                  ? error.message
                  : "Could not import this file.",
              );
          }
          e.target.value = "";
        }}
      />
      {replacement && (
        <Modal
          title="Replace this canvas?"
          onClose={() => setReplacement(null)}
        >
          <p>
            This loads “{replacement.metadata.name}” in place of the current
            design. Export your current JSON first if you want a separate
            backup. Undo can restore the current canvas during this session.
          </p>
          <div className="button-row">
            <button className="button" onClick={exportJson}>
              Export current JSON
            </button>
            <button
              className="button primary"
              onClick={async () => {
                try {
                  await saveChain.current;
                  await saveGuest(replacement);
                } catch {
                  useEditor
                    .getState()
                    .notify(
                      "Could not save the replacement locally. Export your current design and retry.",
                    );
                  return;
                }
                useEditor.getState().setProject(replacement);
                cloud.current = "";
                revision.current = 0;
                saveId.current = "";
                setReplacement(null);
                if (projectId) router.replace("/simulator");
                setTimeout(
                  () => window.dispatchEvent(new Event("aeternova:fit")),
                  100,
                );
              }}
            >
              Replace canvas
            </button>
          </div>
        </Modal>
      )}
      {modal === "auth" && (
        <AuthModal
          onClose={closeAuth}
          next={
            readOnly
              ? "/simulator"
              : projectId
                ? `/simulator/${projectId}`
                : "/simulator"
          }
        />
      )}
      {modal === "settings" && <Settings onClose={() => setModal("")} />}
      {modal === "auto" && result && (
        <AutoDesign result={result} onClose={() => setModal("")} />
      )}
      {modal === "report" && result && (
        <Report
          project={project}
          result={result}
          onClose={() => setModal("")}
        />
      )}
      {modal === "share" && shareId && (
        <Sharing id={shareId} onClose={() => setModal("")} />
      )}
      {modal === "history" && (
        <Modal title="Version history" onClose={() => setModal("")}>
          {versions.length ? (
            versions.map((v) => (
              <div className="version-row" key={v.id}>
                <span>{new Date(v.created_at).toLocaleString()}</span>
                <button
                  className="button"
                  onClick={() => {
                    setReplacement(normalizeDocument(v.document));
                    setModal("");
                  }}
                >
                  Restore as local draft
                </button>
              </div>
            ))
          ) : (
            <p>
              No previous versions yet. Updates to saved projects create
              snapshots automatically.
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
