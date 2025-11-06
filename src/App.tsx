import { useState } from 'react';
import { Brain, Database, Search, BarChart3, FileText, Network } from 'lucide-react';
import { EntityManager } from './components/EntityManager';
import { DocumentProcessor } from './components/DocumentProcessor';
import { KnowledgeGraph } from './components/KnowledgeGraph';
import { SemanticSearch } from './components/SemanticSearch';
import { Analytics } from './components/Analytics';

type Tab = 'overview' | 'courses' | 'trainers' | 'modules' | 'participants' | 'documents' | 'graph' | 'search' | 'analytics';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: Brain },
    { id: 'courses' as Tab, label: 'Courses', icon: Database },
    { id: 'trainers' as Tab, label: 'Trainers', icon: Database },
    { id: 'modules' as Tab, label: 'Modules', icon: Database },
    { id: 'participants' as Tab, label: 'Participants', icon: Database },
    { id: 'documents' as Tab, label: 'Documents', icon: FileText },
    { id: 'graph' as Tab, label: 'Knowledge Graph', icon: Network },
    { id: 'search' as Tab, label: 'Search', icon: Search },
    { id: 'analytics' as Tab, label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">ICTAK Knowledge Graph Builder</h1>
              <p className="text-sm text-gray-600">LLM-Powered Educational Knowledge Management System</p>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600 font-medium'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold mb-4">Welcome to ICTAK Knowledge Graph Builder</h2>
              <p className="text-gray-700 mb-6 leading-relaxed">
                An advanced LLM-powered system designed to organize and represent ICT Academy of Kerala's courses,
                trainers, modules, participants, and their relationships through automated knowledge extraction
                and intelligent visualization.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <FileText className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-lg">Automated Extraction</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Process course syllabi, emails, and documents to automatically extract entities like courses,
                    trainers, modules, and participants using advanced text analysis.
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <Network className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-lg">Knowledge Graph</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Visualize relationships between educational entities in an interactive graph, showing
                    connections between courses, trainers, modules, and participants.
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-purple-100 p-2 rounded-lg">
                      <Search className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-lg">Semantic Search</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Find information quickly with context-aware search across all entities. Ask questions like
                    "Which trainers teach AI-integrated digital marketing?"
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-orange-100 p-2 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-orange-600" />
                    </div>
                    <h3 className="font-semibold text-lg">Analytics & Insights</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Generate insights about participant engagement, trainer assignments, course trends,
                    and connections between different educational offerings.
                  </p>
                </div>
              </div>

              <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-2">Getting Started</h3>
                <ol className="text-sm text-blue-800 space-y-2 ml-4 list-decimal">
                  <li>Navigate to the Documents tab to upload and process course materials</li>
                  <li>The system will automatically extract entities and relationships</li>
                  <li>View and manage extracted entities in their respective tabs</li>
                  <li>Explore the Knowledge Graph to visualize connections</li>
                  <li>Use Semantic Search to find specific information</li>
                  <li>Check Analytics for insights and trends</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <EntityManager type="courses" title="Courses" />
        )}

        {activeTab === 'trainers' && (
          <EntityManager type="trainers" title="Trainers" />
        )}

        {activeTab === 'modules' && (
          <EntityManager type="modules" title="Modules" />
        )}

        {activeTab === 'participants' && (
          <EntityManager type="participants" title="Participants" />
        )}

        {activeTab === 'documents' && (
          <DocumentProcessor />
        )}

        {activeTab === 'graph' && (
          <KnowledgeGraph />
        )}

        {activeTab === 'search' && (
          <SemanticSearch />
        )}

        {activeTab === 'analytics' && (
          <Analytics />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="text-center text-sm text-gray-600">
            <p>ICTAK Knowledge Graph Builder - Powered by LLM Technology</p>
            <p className="mt-1">Organizing educational content for better learning outcomes</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
