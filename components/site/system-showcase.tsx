"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { Project } from "@/content/site";

type ShowcaseContextValue = {
  activeId: string;
  setActiveId: (id: string) => void;
};

const ShowcaseContext = createContext<ShowcaseContextValue>({
  activeId: "",
  setActiveId: () => {},
});

type Diagram = {
  caption: string;
  nodes: Array<{ x: number; y: number; label: string; hot?: boolean }>;
  links: Array<[number, number]>;
};

const diagrams: Record<string, Diagram> = {
  abi: {
    caption: "models → scheduler → tools → memory",
    nodes: [
      { x: 66, y: 76, label: "models" },
      { x: 202, y: 54, label: "scheduler", hot: true },
      { x: 334, y: 82, label: "tools" },
      { x: 148, y: 182, label: "memory", hot: true },
      { x: 292, y: 188, label: "plugins" },
    ],
    links: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]],
  },
  wdbx: {
    caption: "record → provenance → retrieval",
    nodes: [
      { x: 66, y: 92, label: "record" },
      { x: 196, y: 62, label: "provenance", hot: true },
      { x: 326, y: 104, label: "retrieval" },
      { x: 144, y: 202, label: "episodes" },
      { x: 292, y: 208, label: "evidence", hot: true },
    ],
    links: [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4]],
  },
  abbey: {
    caption: "operator → personas → backends",
    nodes: [
      { x: 68, y: 142, label: "operator", hot: true },
      { x: 194, y: 68, label: "personas" },
      { x: 332, y: 92, label: "skills" },
      { x: 190, y: 202, label: "plugins" },
      { x: 330, y: 208, label: "backends", hot: true },
    ],
    links: [[0, 1], [0, 3], [1, 2], [3, 4], [2, 4]],
  },
  gama: {
    caption: "one tree → many hosts",
    nodes: [
      { x: 74, y: 146, label: "gama", hot: true },
      { x: 206, y: 68, label: "retained tree" },
      { x: 334, y: 84, label: "Apple" },
      { x: 208, y: 202, label: "web / WASM", hot: true },
      { x: 332, y: 212, label: "embedded" },
    ],
    links: [[0, 1], [1, 2], [1, 3], [1, 4]],
  },
  string: {
    caption: "window → workspace → document",
    nodes: [
      { x: 72, y: 92, label: "window" },
      { x: 198, y: 66, label: "workspace", hot: true },
      { x: 328, y: 104, label: "document" },
      { x: 126, y: 206, label: "source" },
      { x: 284, y: 214, label: "metadata", hot: true },
    ],
    links: [[0, 1], [1, 2], [0, 3], [3, 2], [2, 4]],
  },
  mixed: {
    caption: "facility → scene → validation",
    nodes: [
      { x: 72, y: 84, label: "AURORA-6" },
      { x: 204, y: 60, label: "scene", hot: true },
      { x: 328, y: 110, label: "RealityKit" },
      { x: 140, y: 208, label: "spatial" },
      { x: 292, y: 212, label: "evidence", hot: true },
    ],
    links: [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4]],
  },
  hydrocycle: {
    caption: "proposal → model limit → validated run",
    nodes: [
      { x: 70, y: 82, label: "proposals" },
      { x: 204, y: 58, label: "model limits", hot: true },
      { x: 332, y: 94, label: "Cantera" },
      { x: 136, y: 210, label: "test runs" },
      { x: 294, y: 216, label: "evidence", hot: true },
    ],
    links: [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4]],
  },
  "cell-state": {
    caption: "scenario → WebGPU loop → record",
    nodes: [
      { x: 66, y: 94, label: "scenario" },
      { x: 198, y: 58, label: "simulation", hot: true },
      { x: 334, y: 94, label: "solver" },
      { x: 138, y: 212, label: "WebGPU" },
      { x: 296, y: 216, label: "record", hot: true },
    ],
    links: [[0, 1], [1, 2], [0, 3], [3, 1], [2, 4], [3, 4]],
  },
};

function SystemFigure({ project }: { project: Project }) {
  const diagram = diagrams[project.id] ?? diagrams.abi;
  return (
    <svg
      viewBox="0 0 400 276"
      role="img"
      aria-label={`${project.name} schematic: ${diagram.caption}`}
      className="figure-svg"
    >
      <title>{project.name}</title>
      <desc>{diagram.caption}</desc>
      <rect x="1" y="1" width="398" height="274" className="figure-frame" />
      {diagram.links.map(([fromIndex, toIndex]) => {
        const from = diagram.nodes[fromIndex];
        const to = diagram.nodes[toIndex];
        return (
          <line
            key={`${fromIndex}-${toIndex}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            className={from.hot || to.hot ? "figure-link figure-link-hot" : "figure-link"}
          />
        );
      })}
      {diagram.nodes.map((node) => (
        <g key={node.label} className={node.hot ? "figure-node figure-node-hot" : "figure-node"}>
          <circle cx={node.x} cy={node.y} r={node.hot ? 5 : 3.5} />
          <text x={node.x} y={node.y - 14} textAnchor="middle">
            {node.label}
          </text>
        </g>
      ))}
      <text x="22" y="248" className="figure-caption">{diagram.caption}</text>
    </svg>
  );
}

export function SystemShowcase({
  projects,
  children,
}: {
  projects: Project[];
  children: ReactNode;
}) {
  const [activeId, setActiveId] = useState(projects[0]?.id ?? "");
  const active = projects.find((project) => project.id === activeId) ?? projects[0];
  const index = Math.max(0, projects.indexOf(active));

  return (
    <ShowcaseContext.Provider value={{ activeId: active.id, setActiveId }}>
      <div className="system-showcase">
        <ol className="system-list">{children}</ol>
        <aside className="system-figure" aria-label="Selected system schematic">
          <div className="figure-meta">
            <span>
              <span className="figure-hot">Fig. {String(index + 1).padStart(2, "0")}</span> /{" "}
              {String(projects.length).padStart(2, "0")}
            </span>
            <span>schematic</span>
          </div>
          <div className="figure-box">
            <span className="corner corner-tl" aria-hidden="true" />
            <span className="corner corner-tr" aria-hidden="true" />
            <span className="corner corner-bl" aria-hidden="true" />
            <span className="corner corner-br" aria-hidden="true" />
            <div className="figure-in">
              <SystemFigure project={active} />
            </div>
          </div>
          <div className="figure-copy">
            <h3 translate="no">{active.name}</h3>
            <p>{active.summary}</p>
            <p className="figure-stack">{active.stack}</p>
            <div className="figure-links">
              {active.href ? (
                <a href={active.href} target="_blank" rel="noreferrer">Repository ↗</a>
              ) : (
                <span>Private work</span>
              )}
              {active.docs ? (
                <a href={active.docs} target="_blank" rel="noreferrer">Documentation ↗</a>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </ShowcaseContext.Provider>
  );
}

export function SystemRow({ project, index }: { project: Project; index: number }) {
  const { activeId, setActiveId } = useContext(ShowcaseContext);
  const active = activeId === project.id;
  return (
    <li
      id={project.id}
      className={active ? "system-row row-on" : "system-row"}
      onMouseEnter={() => setActiveId(project.id)}
      onFocusCapture={() => setActiveId(project.id)}
    >
      <div className="system-row-head">
        <span className="system-num">{String(index + 1).padStart(2, "0")}</span>
        <h3 className="system-name" translate="no">{project.name}</h3>
        <span className="system-stack" translate="no">{project.stack}</span>
      </div>
      <p className="system-summary">{project.summary}</p>
      <div className="system-row-foot">
        {project.href ? (
          <a href={project.href} target="_blank" rel="noreferrer">Repository ↗</a>
        ) : (
          <span className="system-private">Private work</span>
        )}
        {project.docs ? (
          <a href={project.docs} target="_blank" rel="noreferrer">Documentation ↗</a>
        ) : null}
        <a className="system-jump" href={`#${project.id}`} aria-label={`Show ${project.name} schematic`}>
          Fig. {String(index + 1).padStart(2, "0")}
        </a>
      </div>
    </li>
  );
}
