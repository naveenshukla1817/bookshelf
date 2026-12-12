import React from "react";

type Tone = "default" | "accent" | "amber" | "emerald" | "rose";

interface FlowNode {
  id?: string;
  label: string;
  sub?: string;
  tone?: Tone;
}

interface MemoryCell {
  id: string;
  addr?: string;
  label: string;
  value: string;
  tone?: Tone;
}

interface MemoryRegion {
  name: string;
  cells: MemoryCell[];
}

interface PositionedNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  tone?: Tone;
}

interface GraphEdge {
  from: string;
  to: string;
  label?: string;
  directed?: boolean;
  tone?: Tone;
}

interface LayerItem {
  label: string;
  sub?: string;
  tone?: Tone;
}

interface DiagramSpec {
  type: "flow" | "memory" | "tree" | "graph" | "layers";
  title: string;
  caption?: string;
  nodes?: (FlowNode | PositionedNode)[];
  edges?: (string | GraphEdge)[];
  regions?: MemoryRegion[];
  pointers?: { from: string; to: string; label?: string }[];
  badges?: { label: string; x: number; y: number; tone?: Tone }[];
  variant?: "nested" | "venn" | "slots";
  items?: LayerItem[];
  leftLabel?: string;
  rightLabel?: string;
  centerLabel?: string;
  mode?: "inner" | "left" | "full";
  pointersTop?: { index: number; label: string; tone?: Tone }[];
  highlightRange?: [number, number];
}

function tonePalette(tone: Tone | undefined, accentHex: string) {
  switch (tone) {
    case "accent":
      return {
        stroke: accentHex,
        fill: "rgba(255,255,255,0.04)",
        text: "#fafafa",
        sub: "#d4d4d8",
      };
    case "amber":
      return {
        stroke: "#f59e0b",
        fill: "rgba(245, 158, 11, 0.12)",
        text: "#fef3c7",
        sub: "#fcd34d",
      };
    case "emerald":
      return {
        stroke: "#10b981",
        fill: "rgba(16, 185, 129, 0.12)",
        text: "#d1fae5",
        sub: "#6ee7b7",
      };
    case "rose":
      return {
        stroke: "#f43f5e",
        fill: "rgba(244, 63, 94, 0.12)",
        text: "#ffe4e6",
        sub: "#fda4af",
      };
    default:
      return {
        stroke: "#3f3f46",
        fill: "#18181b",
        text: "#f4f4f5",
        sub: "#a1a1aa",
      };
  }
}

function FlowSvg({ spec, accentHex }: { spec: DiagramSpec; accentHex: string }) {
  const nodes = (spec.nodes || []) as FlowNode[];
  const edgeLabels = (spec.edges || []).map((e) => (typeof e === "string" ? e : e.label || ""));
  const count = Math.max(1, nodes.length);
  const perRow = count <= 4 ? count : Math.ceil(count / 2);
  const rows = Math.ceil(count / perRow);
  const boxW = 148;
  const boxH = 56;
  const gapX = 48;
  const gapY = 48;
  const padX = 20;
  const padY = 20;
  const width = padX * 2 + perRow * boxW + Math.max(0, perRow - 1) * gapX;
  const height = padY * 2 + rows * boxH + Math.max(0, rows - 1) * gapY;

  const coords = nodes.map((_, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    return {
      x: padX + col * (boxW + gapX),
      y: padY + row * (boxH + gapY),
    };
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="presentation">
      <defs>
        <marker id="flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#a1a1aa" />
        </marker>
      </defs>

      {coords.map((pt, i) => {
        if (i >= coords.length - 1) return null;
        const next = coords[i + 1];
        const sameRow = Math.floor(i / perRow) === Math.floor((i + 1) / perRow);
        const label = edgeLabels[i] || "";

        if (sameRow) {
          const x1 = pt.x + boxW + 2;
          const x2 = next.x - 4;
          const y = pt.y + boxH / 2;
          return (
            <g key={`e-${i}`}>
              <line x1={x1} y1={y} x2={x2} y2={y} stroke="#71717a" strokeWidth="1.6" markerEnd="url(#flow-arrow)" />
              {label && (
                <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="600">
                  {label}
                </text>
              )}
            </g>
          );
        }

        const x1 = pt.x + boxW / 2;
        const y1 = pt.y + boxH + 2;
        const x2 = next.x + boxW / 2;
        const y2 = next.y - 4;
        const midY = (y1 + y2) / 2;
        return (
          <g key={`e-${i}`}>
            <path
              d={`M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`}
              fill="none"
              stroke="#71717a"
              strokeWidth="1.6"
              markerEnd="url(#flow-arrow)"
            />
            {label && (
              <text x={(x1 + x2) / 2} y={midY - 6} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="600">
                {label}
              </text>
            )}
          </g>
        );
      })}

      {nodes.map((node, i) => {
        const pt = coords[i];
        const pal = tonePalette(node.tone, accentHex);
        return (
          <g key={`n-${i}`}>
            <rect x={pt.x} y={pt.y} width={boxW} height={boxH} rx={10} fill={pal.fill} stroke={pal.stroke} strokeWidth="1.6" />
            <text
              x={pt.x + boxW / 2}
              y={node.sub ? pt.y + 24 : pt.y + 32}
              textAnchor="middle"
              fill={pal.text}
              fontSize="12.5"
              fontWeight="700"
            >
              {node.label}
            </text>
            {node.sub && (
              <text x={pt.x + boxW / 2} y={pt.y + 41} textAnchor="middle" fill={pal.sub} fontSize="10.5">
                {node.sub}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function MemorySvg({ spec, accentHex }: { spec: DiagramSpec; accentHex: string }) {
  const regions = spec.regions || [];
  const pointers = spec.pointers || [];
  const regionW = 240;
  const colGap = 110;
  const padX = 24;
  const padY = 22;
  const cellH = 44;
  const cellGap = 10;
  const maxCells = Math.max(1, ...regions.map((r) => r.cells.length));
  const width = padX * 2 + Math.max(1, regions.length) * regionW + Math.max(0, regions.length - 1) * colGap;
  const height = padY * 2 + 28 + maxCells * (cellH + cellGap);

  const cellCoords = new Map<string, { x: number; y: number; w: number; h: number }>();
  regions.forEach((region, rIdx) => {
    const rx = padX + rIdx * (regionW + colGap);
    region.cells.forEach((cell, cIdx) => {
      const cy = padY + 26 + cIdx * (cellH + cellGap);
      cellCoords.set(cell.id, { x: rx, y: cy, w: regionW, h: cellH });
    });
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="presentation">
      <defs>
        <marker id="mem-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#f59e0b" />
        </marker>
      </defs>

      {regions.map((region, rIdx) => {
        const rx = padX + rIdx * (regionW + colGap);
        const rh = 24 + region.cells.length * (cellH + cellGap);
        return (
          <g key={region.name}>
            <rect x={rx - 8} y={padY - 4} width={regionW + 16} height={rh + 8} rx={12} fill="#111114" stroke="#27272a" strokeWidth="1.2" />
            <text x={rx + 2} y={padY + 13} fill="#a1a1aa" fontSize="11" fontWeight="700" letterSpacing="0.08em">
              {region.name.toUpperCase()}
            </text>
            {region.cells.map((cell, cIdx) => {
              const cy = padY + 26 + cIdx * (cellH + cellGap);
              const pal = tonePalette(cell.tone, accentHex);
              return (
                <g key={cell.id}>
                  <rect x={rx} y={cy} width={regionW} height={cellH} rx={8} fill={pal.fill} stroke={pal.stroke} strokeWidth="1.4" />
                  {cell.addr && (
                    <text x={rx + 10} y={cy + 16} fill="#71717a" fontSize="9.5" fontFamily="ui-monospace, monospace">
                      {cell.addr}
                    </text>
                  )}
                  <text x={rx + 10} y={cell.addr ? cy + 32 : cy + 26} fill={pal.sub} fontSize="11.5" fontWeight="600" fontFamily="ui-monospace, monospace">
                    {cell.label}
                  </text>
                  <text x={rx + regionW - 10} y={cy + 26} textAnchor="end" fill={pal.text} fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
                    {cell.value}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      {pointers.map((ptr, idx) => {
        const from = cellCoords.get(ptr.from);
        const to = cellCoords.get(ptr.to);
        if (!from || !to) return null;
        const x1 = from.x + from.w + 2;
        const y1 = from.y + from.h / 2;
        const x2 = to.x - 4;
        const y2 = to.y + to.h / 2;
        const cx = (x1 + x2) / 2;
        return (
          <g key={`ptr-${idx}`}>
            <path
              d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.8"
              markerEnd="url(#mem-arrow)"
            />
            {ptr.label && (
              <text x={cx} y={Math.min(y1, y2) - 8} textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="600">
                {ptr.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function TreeOrGraphSvg({ spec, accentHex }: { spec: DiagramSpec; accentHex: string }) {
  const nodes = (spec.nodes || []) as PositionedNode[];
  const edges = (spec.edges || []).filter((e): e is GraphEdge => typeof e !== "string");
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const maxY = Math.max(180, ...nodes.map((n) => n.y + 46));
  const maxX = Math.max(520, ...nodes.map((n) => n.x + 70));

  return (
    <svg viewBox={`0 0 ${maxX} ${maxY}`} className="h-auto w-full" role="presentation">
      <defs>
        <marker id="graph-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#a1a1aa" />
        </marker>
        <marker id="graph-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#f59e0b" />
        </marker>
      </defs>

      {edges.map((edge, idx) => {
        const from = nodeMap.get(edge.from);
        const to = nodeMap.get(edge.to);
        if (!from || !to) return null;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.hypot(dx, dy) || 1;
        const pad = 22;
        const x1 = from.x + (dx / dist) * pad;
        const y1 = from.y + (dy / dist) * pad;
        const x2 = to.x - (dx / dist) * (edge.directed ? pad + 4 : pad);
        const y2 = to.y - (dy / dist) * (edge.directed ? pad + 4 : pad);
        const stroke = edge.tone === "amber" ? "#f59e0b" : edge.tone === "accent" ? accentHex : "#52525b";
        const marker = edge.directed ? (edge.tone === "amber" ? "url(#graph-arrow-amber)" : "url(#graph-arrow)") : undefined;
        return (
          <g key={`ge-${idx}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth="1.8" markerEnd={marker} />
            {edge.label && (
              <g>
                <rect x={(x1 + x2) / 2 - 18} y={(y1 + y2) / 2 - 10} width="36" height="16" rx="4" fill="#0e0e11" />
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 2} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="600">
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {nodes.map((node) => {
        const pal = tonePalette(node.tone, accentHex);
        const w = Math.max(46, node.label.length * 8 + 22);
        return (
          <g key={node.id}>
            <rect x={node.x - w / 2} y={node.y - 18} width={w} height={36} rx={18} fill={pal.fill} stroke={pal.stroke} strokeWidth="1.7" />
            <text x={node.x} y={node.y + 4} textAnchor="middle" fill={pal.text} fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
              {node.label}
            </text>
            {node.sub && (
              <text x={node.x} y={node.y + 31} textAnchor="middle" fill={pal.sub} fontSize="10">
                {node.sub}
              </text>
            )}
          </g>
        );
      })}

      {(spec.badges || []).map((b, i) => {
        const pal = tonePalette(b.tone || "amber", accentHex);
        const w = Math.max(64, b.label.length * 7 + 16);
        return (
          <g key={`badge-${i}`}>
            <rect x={b.x - w / 2} y={b.y - 11} width={w} height={22} rx={6} fill={pal.fill} stroke={pal.stroke} strokeWidth="1.2" />
            <text x={b.x} y={b.y + 3.5} textAnchor="middle" fill={pal.text} fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace">
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function LayersSvg({ spec, accentHex }: { spec: DiagramSpec; accentHex: string }) {
  const variant = spec.variant || "nested";
  const items = spec.items || [];

  if (variant === "venn") {
    const mode = spec.mode || "inner";
    const fillLeft = mode === "left" || mode === "full" ? "rgba(245, 158, 11, 0.22)" : "rgba(255,255,255,0.03)";
    const fillRight = mode === "full" ? "rgba(245, 158, 11, 0.22)" : "rgba(255,255,255,0.03)";
    return (
      <svg viewBox="0 0 440 190" className="h-auto w-full max-w-md mx-auto" role="presentation">
        <defs>
          <clipPath id="venn-left">
            <circle cx="172" cy="95" r="68" />
          </clipPath>
        </defs>
        <circle cx="172" cy="95" r="68" fill={fillLeft} stroke="#f59e0b" strokeWidth="1.8" />
        <circle cx="268" cy="95" r="68" fill={fillRight} stroke={accentHex} strokeWidth="1.8" />
        <circle cx="268" cy="95" r="68" clipPath="url(#venn-left)" fill="rgba(245, 158, 11, 0.34)" />
        <text x="136" y="98" textAnchor="middle" fill="#e4e4e7" fontSize="12" fontWeight="700">{spec.leftLabel || "Table A"}</text>
        <text x="220" y="98" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="800">{spec.centerLabel || "Match"}</text>
        <text x="304" y="98" textAnchor="middle" fill="#e4e4e7" fontSize="12" fontWeight="700">{spec.rightLabel || "Table B"}</text>
      </svg>
    );
  }

  if (variant === "slots") {
    const slotW = 64;
    const gap = 6;
    const padX = 24;
    const width = padX * 2 + items.length * slotW + Math.max(0, items.length - 1) * gap;
    const height = 132;
    const [hlStart, hlEnd] = spec.highlightRange ?? [-1, -1];
    return (
      <svg viewBox={`0 0 ${Math.max(320, width)} ${height}`} className="h-auto w-full" role="presentation">
        {hlStart >= 0 && hlEnd >= hlStart && (
          <rect
            x={padX + hlStart * (slotW + gap) - 4}
            y={40}
            width={(hlEnd - hlStart + 1) * slotW + (hlEnd - hlStart) * gap + 8}
            height={54}
            rx={10}
            fill="rgba(245, 158, 11, 0.1)"
            stroke="#f59e0b"
            strokeDasharray="4 3"
            strokeWidth="1.5"
          />
        )}
        {items.map((item, i) => {
          const x = padX + i * (slotW + gap);
          const pal = tonePalette(item.tone, accentHex);
          return (
            <g key={`slot-${i}`}>
              <rect x={x} y={46} width={slotW} height={42} rx={8} fill={pal.fill} stroke={pal.stroke} strokeWidth="1.5" />
              <text x={x + slotW / 2} y={71} textAnchor="middle" fill={pal.text} fontSize="13" fontWeight="700" fontFamily="ui-monospace, monospace">
                {item.label}
              </text>
              <text x={x + slotW / 2} y={104} textAnchor="middle" fill="#71717a" fontSize="10" fontFamily="ui-monospace, monospace">
                {item.sub ?? `[${i}]`}
              </text>
            </g>
          );
        })}
        {(spec.pointersTop || []).map((p, idx) => {
          const x = padX + p.index * (slotW + gap) + slotW / 2;
          const pal = tonePalette(p.tone || "amber", accentHex);
          return (
            <g key={`pt-${idx}`}>
              <text x={x} y={24} textAnchor="middle" fill={pal.sub} fontSize="11" fontWeight="700" fontFamily="ui-monospace, monospace">
                {p.label}
              </text>
              <line x1={x} y1={28} x2={x} y2={42} stroke={pal.stroke} strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>
    );
  }

  // Nested concentric boxes (default, ideal for CSS Box Model, Scope, Middleware)
  const count = Math.max(1, items.length);
  const width = 520;
  const stepX = 34;
  const stepY = 26;
  const height = Math.max(180, count * stepY * 2 + 36);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="presentation">
      {items.map((item, i) => {
        const pal = tonePalette(item.tone, accentHex);
        const x = 16 + i * stepX;
        const y = 14 + i * stepY;
        const w = width - x * 2;
        const h = height - y * 2;
        return (
          <g key={`layer-${i}`}>
            <rect x={x} y={y} width={w} height={h} rx={10} fill={pal.fill} stroke={pal.stroke} strokeWidth="1.5" />
            <text x={x + 12} y={y + 18} fill={pal.text} fontSize="11.5" fontWeight="700">
              {item.label}
            </text>
            {item.sub && (
              <text x={x + w - 12} y={y + 18} textAnchor="end" fill={pal.sub} fontSize="10.5">
                {item.sub}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function MarkdownDiagram({ raw, accentHex }: { raw: string; accentHex: string }) {
  let spec: DiagramSpec | null = null;
  try {
    spec = JSON.parse(raw) as DiagramSpec;
  } catch {
    return (
      <pre className="my-6 overflow-x-auto rounded-2xl border border-zinc-800 bg-[#0e0e11] p-4 text-xs text-zinc-400">
        {raw}
      </pre>
    );
  }

  return (
    <figure
      role="img"
      aria-label={spec.title || "Visual diagram"}
      className="not-prose my-7 overflow-hidden rounded-2xl border border-zinc-800 bg-[#0e0e11]"
    >
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-2.5">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-400">Visual Diagram</span>
        <span className="text-xs font-medium text-zinc-400">{spec.title}</span>
      </div>
      <div className="p-4 sm:p-5">
        {spec.type === "flow" && <FlowSvg spec={spec} accentHex={accentHex} />}
        {spec.type === "memory" && <MemorySvg spec={spec} accentHex={accentHex} />}
        {(spec.type === "tree" || spec.type === "graph") && <TreeOrGraphSvg spec={spec} accentHex={accentHex} />}
        {spec.type === "layers" && <LayersSvg spec={spec} accentHex={accentHex} />}
      </div>
      {spec.caption && (
        <figcaption className="border-t border-zinc-800/70 bg-zinc-950/60 px-5 py-2.5 text-xs leading-5 text-zinc-400">
          {spec.caption}
        </figcaption>
      )}
    </figure>
  );
}
