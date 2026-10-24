"use client";
import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { library, summary } from "@aeternova/component-catalog";
import { useEditor } from "../stores/editor";
import { DeviceArt } from "./nodes/device-art";
export function ComponentLibrary() {
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All");
  return (
    <>
      <div className="panel-title">
        <h2>Components</h2>
        <span>{library.length}</span>
      </div>
      <div className="search-field">
        <Search size={16} />
        <input
          aria-label="Search components"
          placeholder="Search components…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="library-filters" aria-label="Component categories">
        {[
          "All",
          "Generation",
          "Conversion",
          "Storage",
          "Grid",
          "Electrical",
          "Loads",
        ].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="panel-hint">Drag to the canvas or click to add.</p>
      <div className="library-items">
        {library
          .map((d, index) => ({ d, index }))
          .filter(
            ({ d }) =>
              (category === "All" || d.category === category) &&
              d.label.toLowerCase().includes(query.toLowerCase()),
          )
          .map(({ d, index }) => (
            <button
              key={d.type + d.label}
              className={`library-card category-${d.category.toLowerCase()}`}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData(
                  "application/aeternova-component",
                  String(index),
                )
              }
              onClick={() => useEditor.getState().add(d)}
              aria-label={`Add ${d.label}`}
            >
              <span className="library-device-preview">
                <DeviceArt
                  node={{
                    id: "preview",
                    type: d.type,
                    data: d.defaults,
                    position: { x: 0, y: 0 },
                  }}
                />
              </span>
              <span>
                <strong>{d.label}</strong>
                <small>
                  {summary({
                    id: "preview",
                    type: d.type,
                    data: d.defaults,
                    position: { x: 0, y: 0 },
                  })}
                </small>
              </span>
              <Plus size={14} />
            </button>
          ))}
      </div>
      <div className="library-footnote">
        Appliance values are editable estimates. Verify equipment specifications
        for your project.
      </div>
    </>
  );
}
