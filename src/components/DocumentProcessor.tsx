import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { FileText, Upload, Loader } from 'lucide-react';

export function DocumentProcessor() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('syllabus');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);

  async function processDocument() {
    if (!title || !content) {
      alert('Please provide both title and content');
      return;
    }

    setProcessing(true);
    setResult(null);

    try {
      const extractedEntities = await extractEntities(content);

      const { data, error } = await supabase
        .from('documents')
        .insert([{
          title,
          content,
          type,
          processed: true,
          extracted_entities: extractedEntities
        }])
        .select()
        .single();

      if (error) throw error;

      await saveExtractedEntities(extractedEntities);

      setResult({
        success: true,
        document: data,
        entities: extractedEntities
      });

      setTitle('');
      setContent('');
    } catch (error) {
      console.error('Error processing document:', error);
      setResult({
        success: false,
        error: 'Failed to process document'
      });
    } finally {
      setProcessing(false);
    }
  }

  async function extractEntities(text: string) {
    const entities: any = {
      courses: [],
      trainers: [],
      modules: [],
      participants: [],
      relationships: []
    };

    const lines = text.split('\n').filter(line => line.trim());

    const courseKeywords = ['course', 'program', 'workshop', 'training', 'certification'];
    const trainerKeywords = ['trainer', 'instructor', 'faculty', 'teacher', 'taught by', 'conducted by'];
    const moduleKeywords = ['module', 'unit', 'chapter', 'session', 'topic', 'lesson'];

    for (const line of lines) {
      const lowerLine = line.toLowerCase();

      if (courseKeywords.some(kw => lowerLine.includes(kw))) {
        const courseName = line.replace(/^(course|program|workshop|training|certification):?\s*/i, '').trim();
        if (courseName && courseName.length > 3) {
          entities.courses.push({
            name: courseName,
            description: '',
            category: type === 'syllabus' ? 'Digital Marketing' : 'General',
            duration_hours: 0
          });
        }
      }

      if (trainerKeywords.some(kw => lowerLine.includes(kw))) {
        const match = line.match(/(?:trainer|instructor|faculty|teacher|taught by|conducted by):?\s*([^,\n]+)/i);
        if (match && match[1]) {
          const trainerName = match[1].trim();
          if (trainerName.length > 2) {
            entities.trainers.push({
              name: trainerName,
              email: `${trainerName.toLowerCase().replace(/\s+/g, '.')}@ictak.in`,
              specialization: []
            });
          }
        }
      }

      if (moduleKeywords.some(kw => lowerLine.includes(kw))) {
        const moduleName = line.replace(/^(module|unit|chapter|session|topic|lesson)\s*\d*:?\s*/i, '').trim();
        if (moduleName && moduleName.length > 3) {
          entities.modules.push({
            name: moduleName,
            description: '',
            topics: [],
            duration_hours: 0
          });
        }
      }
    }

    return entities;
  }

  async function saveExtractedEntities(entities: any) {
    for (const course of entities.courses) {
      const { data } = await supabase
        .from('courses')
        .insert([course])
        .select()
        .maybeSingle();

      if (data) {
        course.id = data.id;
      }
    }

    for (const trainer of entities.trainers) {
      const { data } = await supabase
        .from('trainers')
        .upsert([trainer], { onConflict: 'email' })
        .select()
        .maybeSingle();

      if (data) {
        trainer.id = data.id;
      }
    }

    for (const module of entities.modules) {
      const { data } = await supabase
        .from('modules')
        .insert([module])
        .select()
        .maybeSingle();

      if (data) {
        module.id = data.id;
      }
    }

    if (entities.courses.length > 0 && entities.modules.length > 0) {
      for (let i = 0; i < entities.modules.length; i++) {
        const course = entities.courses[0];
        const module = entities.modules[i];

        if (course.id && module.id) {
          await supabase
            .from('course_modules')
            .insert([{
              course_id: course.id,
              module_id: module.id,
              order_index: i
            }]);
        }
      }
    }

    if (entities.courses.length > 0 && entities.trainers.length > 0) {
      const course = entities.courses[0];
      for (const trainer of entities.trainers) {
        if (course.id && trainer.id) {
          await supabase
            .from('course_trainers')
            .insert([{
              course_id: course.id,
              trainer_id: trainer.id,
              role: 'lead'
            }]);
        }
      }
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <FileText className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold">Document Processor</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Digital Marketing Syllabus Q1 2024"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="syllabus">Syllabus</option>
            <option value="communication">Communication</option>
            <option value="attendance">Attendance Record</option>
            <option value="workshop">Workshop Details</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document Content
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your document content here. The system will automatically extract courses, trainers, modules, and participants."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            rows={12}
          />
        </div>

        <button
          onClick={processDocument}
          disabled={processing || !title || !content}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {processing ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              Process Document
            </>
          )}
        </button>

        {result && (
          <div className={`p-4 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            {result.success ? (
              <div>
                <h3 className="font-semibold text-green-800 mb-2">Document processed successfully!</h3>
                <div className="text-sm text-green-700 space-y-1">
                  <div>Extracted {result.entities.courses.length} courses</div>
                  <div>Extracted {result.entities.trainers.length} trainers</div>
                  <div>Extracted {result.entities.modules.length} modules</div>
                  <div>Created relationships automatically</div>
                </div>
              </div>
            ) : (
              <div className="text-red-800">{result.error}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
