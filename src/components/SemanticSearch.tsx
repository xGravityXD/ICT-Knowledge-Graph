import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Search, Loader } from 'lucide-react';

interface SearchResult {
  type: string;
  id: string;
  name: string;
  relevance: number;
  details: any;
}

export function SemanticSearch() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);

  async function handleSearch() {
    if (!query.trim()) return;

    setSearching(true);
    setResults([]);

    try {
      const searchResults: SearchResult[] = [];

      const lowerQuery = query.toLowerCase();

      const [coursesRes, trainersRes, modulesRes, participantsRes] = await Promise.all([
        supabase.from('courses').select('*'),
        supabase.from('trainers').select('*'),
        supabase.from('modules').select('*'),
        supabase.from('participants').select('*')
      ]);

      (coursesRes.data || []).forEach(course => {
        const relevance = calculateRelevance(query, [
          course.name,
          course.description,
          course.category
        ]);
        if (relevance > 0) {
          searchResults.push({
            type: 'course',
            id: course.id,
            name: course.name,
            relevance,
            details: course
          });
        }
      });

      (trainersRes.data || []).forEach(trainer => {
        const relevance = calculateRelevance(query, [
          trainer.name,
          trainer.email,
          trainer.bio,
          ...(trainer.specialization || [])
        ]);
        if (relevance > 0) {
          searchResults.push({
            type: 'trainer',
            id: trainer.id,
            name: trainer.name,
            relevance,
            details: trainer
          });
        }
      });

      (modulesRes.data || []).forEach(module => {
        const relevance = calculateRelevance(query, [
          module.name,
          module.description,
          ...(module.topics || [])
        ]);
        if (relevance > 0) {
          searchResults.push({
            type: 'module',
            id: module.id,
            name: module.name,
            relevance,
            details: module
          });
        }
      });

      (participantsRes.data || []).forEach(participant => {
        const relevance = calculateRelevance(query, [
          participant.name,
          participant.email
        ]);
        if (relevance > 0) {
          searchResults.push({
            type: 'participant',
            id: participant.id,
            name: participant.name,
            relevance,
            details: participant
          });
        }
      });

      searchResults.sort((a, b) => b.relevance - a.relevance);
      setResults(searchResults.slice(0, 20));

      await supabase.from('search_queries').insert([{
        query_text: query,
        results: searchResults.slice(0, 20)
      }]);

    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  }

  function calculateRelevance(query: string, fields: string[]): number {
    const queryTerms = query.toLowerCase().split(/\s+/);
    let score = 0;

    fields.forEach(field => {
      if (!field) return;
      const fieldLower = field.toLowerCase();

      queryTerms.forEach(term => {
        if (fieldLower.includes(term)) {
          score += fieldLower === term ? 10 : 5;

          if (fieldLower.startsWith(term)) {
            score += 3;
          }
        }
      });
    });

    return score;
  }

  function getTypeColor(type: string) {
    switch (type) {
      case 'course': return 'bg-blue-100 text-blue-800';
      case 'trainer': return 'bg-green-100 text-green-800';
      case 'module': return 'bg-purple-100 text-purple-800';
      case 'participant': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <Search className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold">Semantic Search</h2>
      </div>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search for courses, trainers, modules, or participants..."
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleSearch}
          disabled={searching || !query.trim()}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {searching ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Search
            </>
          )}
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{results.length} results found</span>
        </div>

        {results.length === 0 && query && !searching && (
          <div className="text-center py-12 text-gray-500">
            No results found for "{query}"
          </div>
        )}

        {results.map((result) => (
          <div key={`${result.type}-${result.id}`} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(result.type)}`}>
                    {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                  </span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, Math.ceil(result.relevance / 10)) }).map((_, i) => (
                      <div key={i} className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    ))}
                  </div>
                </div>
                <h3 className="font-semibold text-lg mb-1">{result.name}</h3>

                {result.type === 'course' && (
                  <div className="text-sm text-gray-600">
                    <div>{result.details.category}</div>
                    <div className="line-clamp-2 mt-1">{result.details.description}</div>
                  </div>
                )}

                {result.type === 'trainer' && (
                  <div className="text-sm text-gray-600">
                    <div>{result.details.email}</div>
                    {result.details.specialization && result.details.specialization.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.details.specialization.map((spec: string, i: number) => (
                          <span key={i} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                            {spec}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {result.type === 'module' && (
                  <div className="text-sm text-gray-600">
                    <div className="line-clamp-2">{result.details.description}</div>
                    {result.details.topics && result.details.topics.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.details.topics.map((topic: string, i: number) => (
                          <span key={i} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {result.type === 'participant' && (
                  <div className="text-sm text-gray-600">
                    <div>{result.details.email}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
