"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  BaseEdge,
  EdgeLabelRenderer,
  Handle,
  Panel,
  Position,
  SelectionMode,
  addEdge,
  getBezierPath,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeDragHandler,
  type NodeProps,
  type OnSelectionChangeFunc,
} from "reactflow";
import "reactflow/dist/style.css";
import {
  deleteCategoryFundLink,
  getGraphLayout,
  listCategories,
  listCategoryFundLinks,
  listFunds,
  saveGraphLayout,
  setCategoryFundLink,
  updateCategoryFundLink,
} from "@/lib/apiClient";
import type { CategoryDto, CategoryFundLinkDto, FundDto } from "@/lib/types";

function CategoryNode({ data }: NodeProps<{ label: string }>) {
  return (
    <div className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-text shadow-sm">
      {data.label}
      <Handle type="source" position={Position.Right} className="bg-text!" />
    </div>
  );
}

function FundNode({ data }: NodeProps<{ label: string }>) {
  return (
    <div className="rounded-md border border-border-strong bg-surface-muted px-3 py-2 text-sm font-medium text-text shadow-sm">
      <Handle type="target" position={Position.Left} className="bg-text!" />
      {data.label}
    </div>
  );
}

const nodeTypes = { category: CategoryNode, fund: FundNode };

interface PercentEdgeData {
  contributionPercent: number;
  onChangePercent: (value: number) => void;
  onDelete: () => void;
}

function PercentEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: EdgeProps<PercentEdgeData>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const [value, setValue] = useState(String(data?.contributionPercent ?? 100));

  useEffect(() => {
    setValue(String(data?.contributionPercent ?? 100));
  }, [data?.contributionPercent]);

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={{ stroke: "var(--color-border-strong)", strokeWidth: 1.5 }} />
      <EdgeLabelRenderer>
        <div
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          className="pointer-events-auto absolute flex items-center gap-1 rounded-sm border border-border-strong bg-surface px-1 py-0.5"
        >
          <input
            type="number"
            min={0}
            max={100}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => data?.onChangePercent(Number(value))}
            className="w-10 bg-transparent text-center text-xs text-text outline-hidden"
          />
          <span className="text-xs text-text-muted">%</span>
          <button
            type="button"
            onClick={() => data?.onDelete()}
            className="text-xs text-text-muted hover:text-text"
            aria-label="Remove link"
          >
            ×
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const edgeTypes = { percent: PercentEdge };

type PositionMap = Record<string, { x: number; y: number }>;

/**
 * Builds the node list from scratch, but reuses each node's current
 * on-canvas position (or, failing that, its last saved position) instead of
 * recomputing an index-based layout every time — otherwise any unrelated
 * categories/funds refetch would snap a manually arranged graph back to the
 * default grid.
 */
function buildNodes(
  categories: CategoryDto[],
  funds: FundDto[],
  currentById: Map<string, Node>,
  savedPositions: PositionMap,
): Node[] {
  const categoryNodes: Node[] = categories.map((c, i) => {
    const id = `category:${c.id}`;
    const position = currentById.get(id)?.position ?? savedPositions[id] ?? { x: 0, y: i * 70 };
    return { id, type: "category", position, data: { label: c.name } };
  });
  const fundNodes: Node[] = funds.map((f, i) => {
    const id = `fund:${f.id}`;
    const position = currentById.get(id)?.position ?? savedPositions[id] ?? { x: 320, y: i * 70 };
    return { id, type: "fund", position, data: { label: f.name } };
  });
  return [...categoryNodes, ...fundNodes];
}

const REORGANIZE_GAP = 40;

/**
 * Vertically stacks `targetNodes` into non-overlapping bands, one per
 * connected component — a category and fund only count as connected here if
 * BOTH ends of their link are inside `targetNodes` (so linking to a node
 * outside the current selection never drags in nodes the user didn't pick).
 * Nodes within a component keep their positions relative to each other (the
 * whole group moves as a single block); components are ordered by their
 * current average y and placed one after another with a fixed gap, so
 * unconnected nodes/groups spread out without disturbing each other.
 */
function spreadGroupsVertically(
  targetNodes: Node[],
  links: CategoryFundLinkDto[],
  gap = REORGANIZE_GAP,
): Map<string, { x: number; y: number }> {
  const targetIds = new Set(targetNodes.map((n) => n.id));
  const adjacency = new Map<string, Set<string>>();
  const addEdge = (a: string, b: string) => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a)!.add(b);
    adjacency.get(b)!.add(a);
  };
  for (const link of links) {
    const categoryNodeId = `category:${link.categoryId}`;
    const fundNodeId = `fund:${link.fundId}`;
    if (targetIds.has(categoryNodeId) && targetIds.has(fundNodeId)) {
      addEdge(categoryNodeId, fundNodeId);
    }
  }

  const nodeById = new Map(targetNodes.map((n) => [n.id, n]));
  const visited = new Set<string>();
  const components: Node[][] = [];
  for (const node of targetNodes) {
    if (visited.has(node.id)) continue;
    const component: Node[] = [];
    const stack = [node.id];
    visited.add(node.id);
    while (stack.length > 0) {
      const currentId = stack.pop()!;
      const current = nodeById.get(currentId);
      if (current) component.push(current);
      for (const neighbor of adjacency.get(currentId) ?? []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          stack.push(neighbor);
        }
      }
    }
    components.push(component);
  }

  const ordered = components
    .map((componentNodes) => ({
      componentNodes,
      avgY: componentNodes.reduce((sum, n) => sum + n.position.y, 0) / componentNodes.length,
    }))
    .sort((a, b) => a.avgY - b.avgY);

  const result = new Map<string, { x: number; y: number }>();
  let cursorY = 0;
  for (const { componentNodes } of ordered) {
    const minY = Math.min(...componentNodes.map((n) => n.position.y));
    const maxY = Math.max(...componentNodes.map((n) => n.position.y));
    const offset = cursorY - minY;
    for (const n of componentNodes) {
      result.set(n.id, { x: n.position.x, y: n.position.y + offset });
    }
    cursorY += maxY - minY + gap;
  }
  return result;
}

export function CategoryFundGraph() {
  const queryClient = useQueryClient();
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const fundsQuery = useQuery({ queryKey: ["funds"], queryFn: listFunds });
  const linksQuery = useQuery({ queryKey: ["categoryFundLinks"], queryFn: listCategoryFundLinks });
  const layoutQuery = useQuery({ queryKey: ["graphLayout"], queryFn: getGraphLayout });

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  // Applied once, the first time all data is loaded — afterwards node
  // positions live only in React Flow's own state (see buildNodes).
  const appliedSavedLayoutRef = useRef(false);

  const saveLayoutMutation = useMutation({ mutationFn: saveGraphLayout });

  const [linkError, setLinkError] = useState<string | null>(null);

  const setLinkMutation = useMutation({
    mutationFn: setCategoryFundLink,
    onSuccess: () => {
      setLinkError(null);
      void queryClient.invalidateQueries({ queryKey: ["categoryFundLinks"] });
    },
    onError: (err) => setLinkError(err instanceof Error ? err.message : "Could not create link"),
  });
  const updateLinkMutation = useMutation({
    mutationFn: ({ id, contributionPercent }: { id: string; contributionPercent: number }) =>
      updateCategoryFundLink(id, { contributionPercent }),
    onSuccess: () => {
      setLinkError(null);
      void queryClient.invalidateQueries({ queryKey: ["categoryFundLinks"] });
    },
    onError: (err) => setLinkError(err instanceof Error ? err.message : "Could not update link"),
  });
  const deleteLinkMutation = useMutation({
    mutationFn: deleteCategoryFundLink,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["categoryFundLinks"] }),
  });

  const categories = useMemo(() => categoriesQuery.data?.categories ?? [], [categoriesQuery.data]);
  const funds = useMemo(() => fundsQuery.data?.funds ?? [], [fundsQuery.data]);
  const links = useMemo(() => linksQuery.data?.links ?? [], [linksQuery.data]);

  useEffect(() => {
    if (categoriesQuery.isLoading || fundsQuery.isLoading || layoutQuery.isLoading) return;
    const savedPositions: PositionMap = appliedSavedLayoutRef.current
      ? {}
      : Object.fromEntries((layoutQuery.data?.positions ?? []).map((p) => [p.nodeKey, { x: p.x, y: p.y }]));
    appliedSavedLayoutRef.current = true;
    setNodes((current) => buildNodes(categories, funds, new Map(current.map((n) => [n.id, n])), savedPositions));
    // layoutQuery.data is intentionally read only once (via the ref guard) —
    // depending on it here would re-seed positions from the server on every
    // background refetch, clobbering positions the user just dragged.
  }, [categories, funds, categoriesQuery.isLoading, fundsQuery.isLoading, layoutQuery.isLoading, setNodes]);

  const persistPositions = useCallback(
    (draggedNodes: Node[]) => {
      saveLayoutMutation.mutate(
        draggedNodes.map((n) => ({ nodeKey: n.id, x: n.position.x, y: n.position.y })),
      );
    },
    [saveLayoutMutation],
  );

  const onNodeDragStop: NodeDragHandler = useCallback(
    (_event, node, draggedNodes) => {
      persistPositions(draggedNodes.length > 0 ? draggedNodes : [node]);
    },
    [persistPositions],
  );

  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const onSelectionChange: OnSelectionChangeFunc = useCallback(({ nodes: selected }) => {
    setSelectedNodeIds(selected.map((n) => n.id));
  }, []);

  /**
   * Spreads nodes evenly along the vertical axis. With no argument it
   * reorganizes the whole graph; passed a set of ids (the current
   * selection), it only rearranges those nodes. Either way, category/fund
   * pairs that are linked to each other move as a single block — see
   * spreadGroupsVertically.
   */
  const onSpreadEvenly = useCallback(
    (targetIds?: string[]) => {
      setNodes((current) => {
        const target = targetIds ? current.filter((n) => targetIds.includes(n.id)) : current;
        if (target.length < 2) return current;
        const positions = spreadGroupsVertically(target, links);
        const newNodes = current.map((n) =>
          positions.has(n.id) ? { ...n, position: positions.get(n.id)! } : n,
        );
        persistPositions(newNodes.filter((n) => positions.has(n.id)));
        return newNodes;
      });
    },
    [links, setNodes, persistPositions],
  );

  useEffect(() => {
    const newEdges: Edge[] = links.map((link) => ({
      id: link.id,
      source: `category:${link.categoryId}`,
      target: `fund:${link.fundId}`,
      type: "percent",
      data: {
        contributionPercent: link.contributionPercent,
        onChangePercent: (value: number) =>
          updateLinkMutation.mutate({ id: link.id, contributionPercent: value }),
        onDelete: () => deleteLinkMutation.mutate(link.id),
      },
    }));
    setEdges(newEdges);
    // updateLinkMutation/deleteLinkMutation are deliberately omitted: useMutation()
    // returns a new object every render, so depending on them re-runs this effect
    // (and its setEdges call) every render — an infinite update loop. The closures
    // below only need the latest `.mutate`, not a dependency-tracked reference.
  }, [links, setEdges]);

  const onConnect = (connection: Connection) => {
    const categoryId = connection.source?.replace("category:", "");
    const fundId = connection.target?.replace("fund:", "");
    if (!categoryId || !fundId) return;
    // Default the new edge to whatever percent of this category is not
    // already claimed by its other links, so a many-to-many category never
    // starts out over 100% by accident.
    const alreadyClaimed = links
      .filter((l) => l.categoryId === categoryId && l.fundId !== fundId)
      .reduce((sum, l) => sum + l.contributionPercent, 0);
    const contributionPercent = Math.max(0, 100 - alreadyClaimed);
    setLinkMutation.mutate({ categoryId, fundId, contributionPercent });
    setEdges((eds) => addEdge(connection, eds));
  };

  if (categoriesQuery.isLoading || fundsQuery.isLoading || linksQuery.isLoading || layoutQuery.isLoading) {
    return <p className="text-sm text-text-muted">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {linkError ? <p className="text-xs text-danger">{linkError}</p> : null}
      <div
        style={{ height: Math.max(300, Math.max(categories.length, funds.length) * 70 + 40) }}
        className="rounded-md border border-border"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDragStop={onNodeDragStop}
          onSelectionDragStop={(_event, selectedNodes) => persistPositions(selectedNodes)}
          onSelectionChange={onSelectionChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          selectionOnDrag
          selectionMode={SelectionMode.Partial}
          panOnDrag={[1, 2]}
          snapToGrid
          snapGrid={[16, 16]}
          proOptions={{ hideAttribution: true }}
          fitView
        >
          <Background color="var(--color-border)" gap={16} />
          <Panel position="top-right">
            <button
              type="button"
              onClick={() => onSpreadEvenly()}
              className="rounded-md border border-border-strong bg-surface px-2 py-1 text-xs text-text shadow-sm hover:bg-surface-muted"
            >
              Reorganize
            </button>
          </Panel>
          {selectedNodeIds.length > 1 ? (
            <Panel position="top-center">
              <div className="flex items-center gap-2 rounded-md border border-border-strong bg-surface px-2 py-1 text-xs shadow-sm">
                <span className="text-text-muted">{selectedNodeIds.length} selected</span>
                <button
                  type="button"
                  onClick={() => onSpreadEvenly(selectedNodeIds)}
                  className="text-text underline hover:no-underline"
                >
                  Spread evenly vertically
                </button>
              </div>
            </Panel>
          ) : null}
        </ReactFlow>
      </div>
    </div>
  );
}
