import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Network, RefreshCw } from 'lucide-react';

interface GraphNode {
  id: string;
  label: string;
  type: 'course' | 'trainer' | 'module' | 'participant';
  x?: number;
  y?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  type: string;
}

export function KnowledgeGraph() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  useEffect(() => {
    loadGraphData();
  }, []);

  async function loadGraphData() {
    setLoading(true);
    try {
      const [coursesRes, trainersRes, modulesRes, courseModulesRes, courseTrainersRes] = await Promise.all([
        supabase.from('courses').select('*').limit(20),
        supabase.from('trainers').select('*').limit(20),
        supabase.from('modules').select('*').limit(20),
        supabase.from('course_modules').select('*'),
        supabase.from('course_trainers').select('*')
      ]);

      const graphNodes: GraphNode[] = [];
      const graphEdges: GraphEdge[] = [];

      (coursesRes.data || []).forEach((course, i) => {
        graphNodes.push({
          id: course.id,
          label: course.name,
          type: 'course',
          x: 400,
          y: 50 + i * 80
        });
      });

      (trainersRes.data || []).forEach((trainer, i) => {
        graphNodes.push({
          id: trainer.id,
          label: trainer.name,
          type: 'trainer',
          x: 100,
          y: 100 + i * 80
        });
      });

      (modulesRes.data || []).forEach((module, i) => {
        graphNodes.push({
          id: module.id,
          label: module.name,
          type: 'module',
          x: 700,
          y: 100 + i * 80
        });
      });

      (courseModulesRes.data || []).forEach(cm => {
        graphEdges.push({
          source: cm.course_id,
          target: cm.module_id,
          type: 'contains'
        });
      });

      (courseTrainersRes.data || []).forEach(ct => {
        graphEdges.push({
          source: ct.trainer_id,
          target: ct.course_id,
          type: 'teaches'
        });
      });

      setNodes(graphNodes);
      setEdges(graphEdges);
    } catch (error) {
      console.error('Error loading graph data:', error);
    } finally {
      setLoading(false);
    }
  }

  function getNodeColor(type: string) {
    switch (type) {
      case 'course': return '#3B82F6';
      case 'trainer': return '#10B981';
      case 'module': return '#8B5CF6';
      case 'participant': return '#F59E0B';
      default: return '#6B7280';
    }
  }

  function handleNodeClick(node: GraphNode) {
    setSelectedNode(node);
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <Network className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold">Knowledge Graph</h2>
        </div>
        <div className="text-center py-12 text-gray-500">Loading graph...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Network className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold">Knowledge Graph</h2>
        </div>
        <button
          onClick={loadGraphData}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 relative bg-gray-50 rounded-lg" style={{ height: '600px', overflow: 'hidden' }}>
          <svg width="100%" height="100%">
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 10 3, 0 6" fill="#94A3B8" />
              </marker>
            </defs>

            {edges.map((edge, i) => {
              const sourceNode = nodes.find(n => n.id === edge.source);
              const targetNode = nodes.find(n => n.id === edge.target);
              if (!sourceNode || !targetNode) return null;

              return (
                <line
                  key={i}
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke="#94A3B8"
                  strokeWidth="2"
                  markerEnd="url(#arrowhead)"
                />
              );
            })}

            {nodes.map((node) => (
              <g
                key={node.id}
                onClick={() => handleNodeClick(node)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="30"
                  fill={getNodeColor(node.type)}
                  stroke={selectedNode?.id === node.id ? '#1F2937' : 'none'}
                  strokeWidth={selectedNode?.id === node.id ? '3' : '0'}
                />
                <text
                  x={node.x}
                  y={node.y + 50}
                  textAnchor="middle"
                  fill="#1F2937"
                  fontSize="12"
                  fontWeight="500"
                  style={{ maxWidth: '100px' }}
                >
                  {node.label.length > 20 ? node.label.substring(0, 20) + '...' : node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="w-64 space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Legend</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: getNodeColor('course') }}></div>
                <span className="text-sm">Courses ({nodes.filter(n => n.type === 'course').length})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: getNodeColor('trainer') }}></div>
                <span className="text-sm">Trainers ({nodes.filter(n => n.type === 'trainer').length})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: getNodeColor('module') }}></div>
                <span className="text-sm">Modules ({nodes.filter(n => n.type === 'module').length})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: getNodeColor('participant') }}></div>
                <span className="text-sm">Participants ({nodes.filter(n => n.type === 'participant').length})</span>
              </div>
            </div>
          </div>

          {selectedNode && (
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold mb-2">Selected Node</h3>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getNodeColor(selectedNode.type) }}></div>
                  <span className="font-medium capitalize">{selectedNode.type}</span>
                </div>
                <div className="text-gray-700">{selectedNode.label}</div>
                <div className="text-xs text-gray-500 mt-2">
                  Connections: {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).length}
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Graph Stats</h3>
            <div className="space-y-1 text-sm text-blue-800">
              <div>Total Nodes: {nodes.length}</div>
              <div>Total Edges: {edges.length}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
