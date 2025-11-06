import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { BarChart3, TrendingUp, Users, BookOpen } from 'lucide-react';

interface Stats {
  totalCourses: number;
  totalTrainers: number;
  totalModules: number;
  totalParticipants: number;
  activeCourses: number;
  avgCourseModules: number;
  topCategories: Array<{ category: string; count: number }>;
  trainerLoad: Array<{ name: string; courses: number }>;
  recentSearches: Array<{ query: string; count: number }>;
}

export function Analytics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);
    try {
      const [
        coursesRes,
        trainersRes,
        modulesRes,
        participantsRes,
        courseModulesRes,
        courseTrainersRes,
        searchesRes
      ] = await Promise.all([
        supabase.from('courses').select('*'),
        supabase.from('trainers').select('*'),
        supabase.from('modules').select('*'),
        supabase.from('participants').select('*'),
        supabase.from('course_modules').select('*'),
        supabase.from('course_trainers').select('course_id, trainer_id, trainers(name)'),
        supabase.from('search_queries').select('query_text').order('created_at', { ascending: false }).limit(100)
      ]);

      const courses = coursesRes.data || [];
      const trainers = trainersRes.data || [];
      const modules = modulesRes.data || [];
      const participants = participantsRes.data || [];
      const courseModules = courseModulesRes.data || [];
      const courseTrainers = courseTrainersRes.data || [];
      const searches = searchesRes.data || [];

      const categoryCount: Record<string, number> = {};
      courses.forEach(course => {
        const cat = course.category || 'Uncategorized';
        categoryCount[cat] = (categoryCount[cat] || 0) + 1;
      });

      const topCategories = Object.entries(categoryCount)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const trainerCourseCount: Record<string, { name: string; count: number }> = {};
      courseTrainers.forEach((ct: any) => {
        const trainerId = ct.trainer_id;
        const trainerName = ct.trainers?.name || 'Unknown';
        if (!trainerCourseCount[trainerId]) {
          trainerCourseCount[trainerId] = { name: trainerName, count: 0 };
        }
        trainerCourseCount[trainerId].count++;
      });

      const trainerLoad = Object.values(trainerCourseCount)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map(t => ({ name: t.name, courses: t.count }));

      const queryCount: Record<string, number> = {};
      searches.forEach(s => {
        const query = s.query_text.toLowerCase();
        queryCount[query] = (queryCount[query] || 0) + 1;
      });

      const recentSearches = Object.entries(queryCount)
        .map(([query, count]) => ({ query, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setStats({
        totalCourses: courses.length,
        totalTrainers: trainers.length,
        totalModules: modules.length,
        totalParticipants: participants.length,
        activeCourses: courses.filter(c => c.status === 'active').length,
        avgCourseModules: courses.length > 0 ? courseModules.length / courses.length : 0,
        topCategories,
        trainerLoad,
        recentSearches
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold">Analytics & Insights</h2>
        </div>
        <div className="text-center py-12 text-gray-500">Loading analytics...</div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold">Analytics & Insights</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-blue-900">{stats.totalCourses}</div>
                <div className="text-sm text-blue-700">Total Courses</div>
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-green-600" />
              <div>
                <div className="text-2xl font-bold text-green-900">{stats.totalTrainers}</div>
                <div className="text-sm text-green-700">Total Trainers</div>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-purple-600" />
              <div>
                <div className="text-2xl font-bold text-purple-900">{stats.totalModules}</div>
                <div className="text-sm text-purple-700">Total Modules</div>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-orange-600" />
              <div>
                <div className="text-2xl font-bold text-orange-900">{stats.totalParticipants}</div>
                <div className="text-sm text-orange-700">Total Participants</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Top Course Categories
            </h3>
            <div className="space-y-3">
              {stats.topCategories.map((cat, i) => (
                <div key={i}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">{cat.category}</span>
                    <span className="text-sm text-gray-600">{cat.count} courses</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(cat.count / stats.totalCourses) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-green-600" />
              Trainer Course Load
            </h3>
            <div className="space-y-3">
              {stats.trainerLoad.map((trainer, i) => (
                <div key={i}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">{trainer.name}</span>
                    <span className="text-sm text-gray-600">{trainer.courses} courses</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${(trainer.courses / Math.max(...stats.trainerLoad.map(t => t.courses))) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold mb-4">Key Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Active Courses</span>
                <span className="text-lg font-semibold">{stats.activeCourses}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avg. Modules per Course</span>
                <span className="text-lg font-semibold">{stats.avgCourseModules.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Trainer Utilization</span>
                <span className="text-lg font-semibold">
                  {stats.totalTrainers > 0 ? ((stats.trainerLoad.length / stats.totalTrainers) * 100).toFixed(0) : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold mb-4">Popular Searches</h3>
            <div className="space-y-2">
              {stats.recentSearches.length > 0 ? (
                stats.recentSearches.map((search, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">{search.query}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {search.count}x
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-500 text-center py-4">
                  No searches yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
