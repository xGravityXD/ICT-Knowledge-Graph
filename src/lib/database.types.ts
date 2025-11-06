export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      courses: {
        Row: {
          id: string
          name: string
          description: string
          category: string
          duration_hours: number
          status: string
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          category?: string
          duration_hours?: number
          status?: string
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          category?: string
          duration_hours?: number
          status?: string
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      trainers: {
        Row: {
          id: string
          name: string
          email: string
          specialization: string[]
          bio: string
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          specialization?: string[]
          bio?: string
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          specialization?: string[]
          bio?: string
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      modules: {
        Row: {
          id: string
          name: string
          description: string
          topics: string[]
          duration_hours: number
          order_index: number
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          topics?: string[]
          duration_hours?: number
          order_index?: number
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          topics?: string[]
          duration_hours?: number
          order_index?: number
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      participants: {
        Row: {
          id: string
          name: string
          email: string
          enrollment_date: string
          profile_data: Json
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          enrollment_date?: string
          profile_data?: Json
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          enrollment_date?: string
          profile_data?: Json
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          title: string
          content: string
          type: string
          source: string
          processed: boolean
          extracted_entities: Json
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          type?: string
          source?: string
          processed?: boolean
          extracted_entities?: Json
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          type?: string
          source?: string
          processed?: boolean
          extracted_entities?: Json
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      course_modules: {
        Row: {
          id: string
          course_id: string
          module_id: string
          order_index: number
          is_mandatory: boolean
          created_at: string
        }
        Insert: {
          id?: string
          course_id: string
          module_id: string
          order_index?: number
          is_mandatory?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          course_id?: string
          module_id?: string
          order_index?: number
          is_mandatory?: boolean
          created_at?: string
        }
      }
      course_trainers: {
        Row: {
          id: string
          course_id: string
          trainer_id: string
          role: string
          assignment_date: string
          created_at: string
        }
        Insert: {
          id?: string
          course_id: string
          trainer_id: string
          role?: string
          assignment_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          course_id?: string
          trainer_id?: string
          role?: string
          assignment_date?: string
          created_at?: string
        }
      }
      course_participants: {
        Row: {
          id: string
          course_id: string
          participant_id: string
          enrollment_date: string
          status: string
          completion_date: string | null
          attendance_rate: number
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          course_id: string
          participant_id: string
          enrollment_date?: string
          status?: string
          completion_date?: string | null
          attendance_rate?: number
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          course_id?: string
          participant_id?: string
          enrollment_date?: string
          status?: string
          completion_date?: string | null
          attendance_rate?: number
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      module_participants: {
        Row: {
          id: string
          module_id: string
          participant_id: string
          course_id: string | null
          attended: boolean
          completion_status: string
          assessment_score: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          module_id: string
          participant_id: string
          course_id?: string | null
          attended?: boolean
          completion_status?: string
          assessment_score?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          module_id?: string
          participant_id?: string
          course_id?: string | null
          attended?: boolean
          completion_status?: string
          assessment_score?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      entity_relationships: {
        Row: {
          id: string
          source_type: string
          source_id: string
          target_type: string
          target_id: string
          relationship_type: string
          strength: number
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          source_type: string
          source_id: string
          target_type: string
          target_id: string
          relationship_type: string
          strength?: number
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          source_type?: string
          source_id?: string
          target_type?: string
          target_id?: string
          relationship_type?: string
          strength?: number
          metadata?: Json
          created_at?: string
        }
      }
      search_queries: {
        Row: {
          id: string
          query_text: string
          results: Json
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          query_text: string
          results?: Json
          user_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          query_text?: string
          results?: Json
          user_id?: string | null
          created_at?: string
        }
      }
    }
  }
}
