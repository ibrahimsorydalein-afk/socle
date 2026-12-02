export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          metadata: NonNullable<Json>
          resource_id: string | null
          resource_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type?: string
        }
        Relationships: []
      }
      fms_camions: {
        Row: {
          agence_id: string | null
          annee_fabrication: number | null
          archived_at: string | null
          capacite_reservoir: number | null
          created_at: string
          created_by: string | null
          date_mise_en_circulation: string | null
          fms_citerne_id: string | null
          id: string
          identifiant_interne: string | null
          immatriculation: string | null
          kilometrage_actuel: number
          marque: string | null
          modele: string | null
          numero_chassis: string | null
          pays_immatriculation: string | null
          statut: string
          type_carburant: string | null
          type_vehicule: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agence_id?: string | null
          annee_fabrication?: number | null
          archived_at?: string | null
          capacite_reservoir?: number | null
          created_at?: string
          created_by?: string | null
          date_mise_en_circulation?: string | null
          fms_citerne_id?: string | null
          id?: string
          identifiant_interne?: string | null
          immatriculation?: string | null
          kilometrage_actuel?: number
          marque?: string | null
          modele?: string | null
          numero_chassis?: string | null
          pays_immatriculation?: string | null
          statut?: string
          type_carburant?: string | null
          type_vehicule?: string | null
          updated_at?: string
        }
        Update: {
          agence_id?: string | null
          annee_fabrication?: number | null
          archived_at?: string | null
          capacite_reservoir?: number | null
          created_at?: string
          created_by?: string | null
          date_mise_en_circulation?: string | null
          fms_citerne_id?: string | null
          id?: string
          identifiant_interne?: string | null
          immatriculation?: string | null
          kilometrage_actuel?: number
          marque?: string | null
          modele?: string | null
          numero_chassis?: string | null
          pays_immatriculation?: string | null
          statut?: string
          type_carburant?: string | null
          type_vehicule?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fms_camions_fms_citerne_id_fkey"
            columns: ["fms_citerne_id"]
            isOneToOne: false
            referencedRelation: "fms_citernes"
            referencedColumns: ["id"]
          },
        ]
      }
      fms_citerne_affectations: {
        Row: {
          camion_id: string
          citerne_id: string
          created_at: string
          created_by: string | null
          date_debut: string
          date_fin: string | null
          id: string
          motif: string | null
        }
        ComputedFields: never
        Insert: {
          camion_id: string
          citerne_id: string
          created_at?: string
          created_by?: string | null
          date_debut?: string
          date_fin?: string | null
          id?: string
          motif?: string | null
        }
        Update: {
          camion_id?: string
          citerne_id?: string
          created_at?: string
          created_by?: string | null
          date_debut?: string
          date_fin?: string | null
          id?: string
          motif?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fms_citerne_affectations_camion_id_fkey"
            columns: ["camion_id"]
            isOneToOne: false
            referencedRelation: "fms_camions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fms_citerne_affectations_citerne_id_fkey"
            columns: ["citerne_id"]
            isOneToOne: false
            referencedRelation: "fms_citernes"
            referencedColumns: ["id"]
          },
        ]
      }
      fms_citernes: {
        Row: {
          archived_at: string | null
          capacite_totale: number | null
          conformite: string | null
          created_at: string
          created_by: string | null
          date_mise_en_service: string | null
          equipements: string | null
          id: string
          nombre_compartiments: number | null
          numero: string | null
          numero_serie: string | null
          pays_immatriculation: string | null
          statut: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          capacite_totale?: number | null
          conformite?: string | null
          created_at?: string
          created_by?: string | null
          date_mise_en_service?: string | null
          equipements?: string | null
          id?: string
          nombre_compartiments?: number | null
          numero?: string | null
          numero_serie?: string | null
          pays_immatriculation?: string | null
          statut?: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          capacite_totale?: number | null
          conformite?: string | null
          created_at?: string
          created_by?: string | null
          date_mise_en_service?: string | null
          equipements?: string | null
          id?: string
          nombre_compartiments?: number | null
          numero?: string | null
          numero_serie?: string | null
          pays_immatriculation?: string | null
          statut?: string
          updated_at?: string
        }
        Relationships: []
      }
      instance_settings: {
        Row: {
          contact_email: string | null
          id: number
          instance_name: string
          locale: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          id?: number
          instance_name?: string
          locale?: string
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          id?: number
          instance_name?: string
          locale?: string
          updated_at?: string
        }
        Relationships: []
      }
      module_flags: {
        Row: {
          enabled: boolean
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          action: string
          created_at: string
          description: string
          id: string
          key: string
          name: string
          resource: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          description: string
          id?: string
          key: string
          name: string
          resource: string
          updated_at?: string
        }
        Update: {
          action?: string
          created_at?: string
          description?: string
          id?: string
          key?: string
          name?: string
          resource?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          department: string | null
          full_name: string
          id: string
          is_active: boolean
          job_title: string | null
          phone: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department?: string | null
          full_name?: string
          id: string
          is_active?: boolean
          job_title?: string | null
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          job_title?: string | null
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_role_fkey"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["key"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          granted: boolean
          granted_at: string | null
          granted_by: string | null
          permission_key: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted?: boolean
          granted_at?: string | null
          granted_by?: string | null
          permission_key: string
          role: string
        }
        Update: {
          created_at?: string
          granted?: boolean
          granted_at?: string | null
          granted_by?: string | null
          permission_key?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "role_permissions_role_fkey"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["key"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string
          id: string
          is_active: boolean
          is_system: boolean
          key: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          key: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          key?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          created_at: string
          granted: boolean
          granted_at: string | null
          granted_by: string | null
          permission_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted?: boolean
          granted_at?: string | null
          granted_by?: string | null
          permission_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted?: boolean
          granted_at?: string | null
          granted_by?: string | null
          permission_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      fms_affecter_citerne: {
        Args: { p_camion_id: string; p_citerne_id: string; p_motif?: string }
        Returns: undefined
      }
      fms_archiver_citerne: {
        Args: { p_citerne_id: string }
        Returns: undefined
      }
      has_permission: {
        Args: { p_permission: string; p_user: string }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      log_audit_event: {
        Args: {
          p_action: string
          p_metadata?: Json
          p_resource_id?: string
          p_resource_type: string
        }
        Returns: undefined
      }
      set_role_permissions: {
        Args: { p_permission_keys: string[]; p_role_key: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
