import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';

type EntityType = 'courses' | 'trainers' | 'modules' | 'participants';

interface Entity {
  id: string;
  name: string;
  [key: string]: unknown;
}

interface EntityManagerProps {
  type: EntityType;
  title: string;
}

export function EntityManager({ type, title }: EntityManagerProps) {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Entity>>({});
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadEntities();
  }, [type]);

  async function loadEntities() {
    setLoading(true);
    const { data, error } = await supabase
      .from(type)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error loading ${type}:`, error);
    } else {
      setEntities(data || []);
    }
    setLoading(false);
  }

  async function handleSave() {
    if (!formData.name) return;

    if (editingId) {
      const { error } = await supabase
        .from(type)
        .update({ ...formData, updated_at: new Date().toISOString() })
        .eq('id', editingId);

      if (!error) {
        setEditingId(null);
        loadEntities();
      }
    } else {
      const { error } = await supabase
        .from(type)
        .insert([formData]);

      if (!error) {
        setIsAdding(false);
        setFormData({});
        loadEntities();
      }
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this item?')) return;

    const { error } = await supabase
      .from(type)
      .delete()
      .eq('id', id);

    if (!error) {
      loadEntities();
    }
  }

  function startEdit(entity: Entity) {
    setEditingId(entity.id);
    setFormData(entity);
  }

  function cancelEdit() {
    setEditingId(null);
    setIsAdding(false);
    setFormData({});
  }

  function renderForm() {
    return (
      <div className="bg-gray-50 p-4 rounded-lg space-y-3">
        <input
          type="text"
          placeholder="Name"
          value={formData.name || ''}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        {type === 'courses' && (
          <>
            <input
              type="text"
              placeholder="Category"
              value={(formData as any).category || ''}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Duration (hours)"
              value={(formData as any).duration_hours || ''}
              onChange={(e) => setFormData({ ...formData, duration_hours: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <textarea
              placeholder="Description"
              value={(formData as any).description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </>
        )}

        {type === 'trainers' && (
          <>
            <input
              type="email"
              placeholder="Email"
              value={(formData as any).email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Specialization (comma-separated)"
              value={(formData as any).specialization?.join(', ') || ''}
              onChange={(e) => setFormData({
                ...formData,
                specialization: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <textarea
              placeholder="Bio"
              value={(formData as any).bio || ''}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </>
        )}

        {type === 'modules' && (
          <>
            <input
              type="text"
              placeholder="Topics (comma-separated)"
              value={(formData as any).topics?.join(', ') || ''}
              onChange={(e) => setFormData({
                ...formData,
                topics: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Duration (hours)"
              value={(formData as any).duration_hours || ''}
              onChange={(e) => setFormData({ ...formData, duration_hours: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <textarea
              placeholder="Description"
              value={(formData as any).description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </>
        )}

        {type === 'participants' && (
          <>
            <input
              type="email"
              placeholder="Email"
              value={(formData as any).email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button
            onClick={cancelEdit}
            className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">{title}</h2>
        <div className="text-center py-8 text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      {isAdding && renderForm()}

      <div className="space-y-3 mt-4">
        {entities.map((entity) => (
          <div key={entity.id} className="border border-gray-200 rounded-lg p-4">
            {editingId === entity.id ? (
              renderForm()
            ) : (
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-medium text-lg">{entity.name}</h3>
                  {type === 'courses' && (
                    <div className="text-sm text-gray-600 mt-1">
                      <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded mr-2">
                        {(entity as any).category}
                      </span>
                      <span>{(entity as any).duration_hours}h</span>
                    </div>
                  )}
                  {type === 'trainers' && (
                    <div className="text-sm text-gray-600 mt-1">
                      <div>{(entity as any).email}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {((entity as any).specialization || []).map((spec: string, i: number) => (
                          <span key={i} className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {type === 'modules' && (
                    <div className="text-sm text-gray-600 mt-1">
                      <div className="flex flex-wrap gap-1 mt-1">
                        {((entity as any).topics || []).map((topic: string, i: number) => (
                          <span key={i} className="inline-block bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {type === 'participants' && (
                    <div className="text-sm text-gray-600 mt-1">
                      {(entity as any).email}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(entity)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(entity.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
