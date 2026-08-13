"use client";

import React, { useMemo } from "react";
import ReactFlow, {
  Background,
  Edge,
  Node,
  Position,
  MarkerType,
  Handle,
} from "reactflow";
import "reactflow/dist/style.css";

interface ReactFlowWorkflowProps {
  steps: string[];
  id: string;
}

// Custom Node component for standard styling
const CustomNode = ({ data }: { data: { label: string; index: number; totalCount: number } }) => {
  const isFirst = data.index === 0;
  const isLast = data.index === data.totalCount - 1;
  
  return (
    <div
      className={`px-2 py-1.5 text-[10px] font-semibold rounded-md border shadow-2xs transition-colors text-center w-[110px] relative ${
        isFirst
          ? "bg-indigo-600/10 dark:bg-indigo-500/10 border-indigo-500 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300"
          : isLast
          ? "bg-emerald-600/10 dark:bg-emerald-500/10 border-emerald-500 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300"
          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-300"
      }`}
    >
      {/* React Flow Handles - always render to prevent connection warning logs */}
      <Handle
        type="target"
        position={Position.Left}
        className={`w-1.5 h-1.5 !bg-zinc-300 dark:!bg-zinc-700 border-0 ${isFirst ? "opacity-0 pointer-events-none" : ""}`}
        style={{ left: "-4px" }}
      />
      
      <div className="absolute -top-1.5 left-1.5 px-0.5 text-[7px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-zinc-400 dark:text-zinc-500 font-mono scale-90">
        {String(data.index + 1).padStart(2, "0")}
      </div>
      <span className="block mt-0.5 truncate select-none" title={data.label}>
        {data.label}
      </span>

      <Handle
        type="source"
        position={Position.Right}
        className={`w-1.5 h-1.5 !bg-zinc-300 dark:!bg-zinc-700 border-0 ${isLast ? "opacity-0 pointer-events-none" : ""}`}
        style={{ right: "-4px" }}
      />
    </div>
  );
};

// Defined at module scope (not inside the component) so the reference stays
// stable across re-renders and Fast Refresh — avoids React Flow's "new
// nodeTypes object" warning, which a component-local useMemo can't prevent
// since Fast Refresh re-executes the whole module anyway.
const nodeTypes = {
  custom: CustomNode,
};

export default function ReactFlowWorkflow({ steps, id }: ReactFlowWorkflowProps) {
  // Generate nodes and edges dynamically based on steps
  const { nodes, edges } = useMemo(() => {
    const totalCount = steps.length;
    const generatedNodes: Node[] = [];
    const generatedEdges: Edge[] = [];
    
    // We space nodes horizontally.
    const spacingX = 145;
    const centerY = 50;

    steps.forEach((step, index) => {
      generatedNodes.push({
        id: `${id}-node-${index}`,
        type: "custom",
        position: { x: index * spacingX, y: centerY },
        data: { label: step, index, totalCount },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });

      if (index > 0) {
        generatedEdges.push({
          id: `${id}-edge-${index}`,
          source: `${id}-node-${index - 1}`,
          target: `${id}-node-${index}`,
          type: "smoothstep",
          animated: true,
          style: { stroke: "var(--edge-color, #6366f1)", strokeWidth: 1.5 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 15,
            height: 15,
            color: "var(--edge-color, #6366f1)",
          },
        });
      }
    });

    return { nodes: generatedNodes, edges: generatedEdges };
  }, [steps, id]);

  return (
    <div className="w-full h-[100px] bg-zinc-50/50 dark:bg-zinc-950/20 border border-zinc-200/50 dark:border-zinc-800/40 rounded-lg overflow-hidden relative [--edge-color:#6366f1] dark:[--edge-color:#818cf8]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15, minZoom: 0.5, maxZoom: 1 }}
        zoomOnScroll={false}
        zoomOnPinch={false}
        panOnDrag={false}
        panOnScroll={false}
        preventScrolling={true}
        zoomOnDoubleClick={false}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
      >
        <Background gap={10} size={1} className="opacity-30 dark:opacity-20 text-zinc-400 dark:text-zinc-600" />
      </ReactFlow>
    </div>
  );
}
