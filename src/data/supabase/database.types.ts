
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "equipment_catalog": {
                  Row: {
                    "code": string,"created_at": string,"default_name": string,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"default_name": string,"position": number
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"default_name"?: string,"position"?: number
                  }
                  Relationships: [
                    
                  ]
                },"exercise_catalog": {
                  Row: {
                    "archived_at": string | null,"catalog_key": string,"created_at": string,"difficulty": Database["public"]['Enums']["exercise_difficulty"],"equipment": (string)[],"focus": Database["public"]['Enums']["exercise_focus"],"id": string,"instructions": string,"movement_pattern": Database["public"]['Enums']["exercise_movement_pattern"],"name": string,"primary_muscles": (string)[],"secondary_muscles": (string)[],"tips": string,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"catalog_key": string,"created_at"?: string,"difficulty": Database["public"]['Enums']["exercise_difficulty"],"equipment": (string)[],"focus": Database["public"]['Enums']["exercise_focus"],"id"?: string,"instructions": string,"movement_pattern": Database["public"]['Enums']["exercise_movement_pattern"],"name": string,"primary_muscles": (string)[],"secondary_muscles"?: (string)[],"tips"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "archived_at"?: string | null,"catalog_key"?: string,"created_at"?: string,"difficulty"?: Database["public"]['Enums']["exercise_difficulty"],"equipment"?: (string)[],"focus"?: Database["public"]['Enums']["exercise_focus"],"id"?: string,"instructions"?: string,"movement_pattern"?: Database["public"]['Enums']["exercise_movement_pattern"],"name"?: string,"primary_muscles"?: (string)[],"secondary_muscles"?: (string)[],"tips"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"platform_audit_events": {
                  Row: {
                    "action": string,"actor_name": string | null,"actor_profile_id": string | null,"created_at": string,"id": string,"metadata": NonNullable<Json>,"request_id": string | null,"retention_until": string,"target_id": string | null,"target_type": string,"tenant_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_name"?: string | null,"actor_profile_id"?: string | null,"created_at"?: string,"id"?: string,"metadata"?: NonNullable<Json>,"request_id"?: string | null,"retention_until"?: string,"target_id"?: string | null,"target_type": string,"tenant_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_name"?: string | null,"actor_profile_id"?: string | null,"created_at"?: string,"id"?: string,"metadata"?: NonNullable<Json>,"request_id"?: string | null,"retention_until"?: string,"target_id"?: string | null,"target_type"?: string,"tenant_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "platform_audit_events_actor_profile_id_fkey"
      columns: ["actor_profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "platform_audit_events_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"coach_id": string | null,"created_at": string,"full_name": string,"id": string,"role": Database["public"]['Enums']["app_role"],"status": Database["public"]['Enums']["profile_status"],"tenant_id": string | null,"updated_at": string,"whatsapp_number": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"coach_id"?: string | null,"created_at"?: string,"full_name": string,"id": string,"role": Database["public"]['Enums']["app_role"],"status"?: Database["public"]['Enums']["profile_status"],"tenant_id"?: string | null,"updated_at"?: string,"whatsapp_number"?: string | null
                  }
                  Update: {
                    "avatar_path"?: string | null,"coach_id"?: string | null,"created_at"?: string,"full_name"?: string,"id"?: string,"role"?: Database["public"]['Enums']["app_role"],"status"?: Database["public"]['Enums']["profile_status"],"tenant_id"?: string | null,"updated_at"?: string,"whatsapp_number"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_coach_same_tenant_fk"
      columns: ["coach_id","tenant_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "profiles_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"routine_assignment_days": {
                  Row: {
                    "assignment_id": string,"created_at": string,"id": string,"position": number,"tenant_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assignment_id": string,"created_at"?: string,"id"?: string,"position": number,"tenant_id": string,"title"?: string,"updated_at"?: string
                  }
                  Update: {
                    "assignment_id"?: string,"created_at"?: string,"id"?: string,"position"?: number,"tenant_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_assignment_days_assignment_tenant_fk"
      columns: ["assignment_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_assignments"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"routine_assignment_items": {
                  Row: {
                    "assignment_id": string,"base_load": number | null,"base_repetitions": number | null,"catalog_exercise_id": string | null,"coach_instructions": string | null,"created_at": string,"cycle_day_id": string,"exercise_snapshot": NonNullable<Json>,"id": string,"load_increment": number,"load_unit": string | null,"position": number,"prescribed_reps": string,"prescribed_sets": number,"repetitions_increment": number,"rest": string,"target_load": string,"tenant_exercise_id": string | null,"tenant_id": string,"updated_at": string,"work_duration": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assignment_id": string,"base_load"?: number | null,"base_repetitions"?: number | null,"catalog_exercise_id"?: string | null,"coach_instructions"?: string | null,"created_at"?: string,"cycle_day_id": string,"exercise_snapshot": NonNullable<Json>,"id"?: string,"load_increment"?: number,"load_unit"?: string | null,"position": number,"prescribed_reps": string,"prescribed_sets": number,"repetitions_increment"?: number,"rest"?: string,"target_load"?: string,"tenant_exercise_id"?: string | null,"tenant_id": string,"updated_at"?: string,"work_duration"?: string | null
                  }
                  Update: {
                    "assignment_id"?: string,"base_load"?: number | null,"base_repetitions"?: number | null,"catalog_exercise_id"?: string | null,"coach_instructions"?: string | null,"created_at"?: string,"cycle_day_id"?: string,"exercise_snapshot"?: NonNullable<Json>,"id"?: string,"load_increment"?: number,"load_unit"?: string | null,"position"?: number,"prescribed_reps"?: string,"prescribed_sets"?: number,"repetitions_increment"?: number,"rest"?: string,"target_load"?: string,"tenant_exercise_id"?: string | null,"tenant_id"?: string,"updated_at"?: string,"work_duration"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_assignment_items_assignment_tenant_fk"
      columns: ["assignment_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_assignments"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_assignment_items_catalog_exercise_id_fkey"
      columns: ["catalog_exercise_id"]
isOneToOne: false
      referencedRelation: "exercise_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "routine_assignment_items_cycle_day_fk"
      columns: ["cycle_day_id","assignment_id"]
isOneToOne: false
      referencedRelation: "routine_assignment_days"
      referencedColumns: ["id","assignment_id"]
    },{
      foreignKeyName: "routine_assignment_items_tenant_exercise_fk"
      columns: ["tenant_exercise_id","tenant_id"]
isOneToOne: false
      referencedRelation: "tenant_exercises"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"routine_assignments": {
                  Row: {
                    "additional_cycle_repeats": number,"coach_id": string,"created_at": string,"cycle_day_count": number,"id": string,"program_mode": Database["public"]['Enums']["routine_program_mode"],"published_at": string | null,"scheduled_for": string | null,"status": Database["public"]['Enums']["routine_assignment_status"],"student_id": string,"tenant_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "additional_cycle_repeats"?: number,"coach_id": string,"created_at"?: string,"cycle_day_count"?: number,"id"?: string,"program_mode"?: Database["public"]['Enums']["routine_program_mode"],"published_at"?: string | null,"scheduled_for"?: string | null,"status"?: Database["public"]['Enums']["routine_assignment_status"],"student_id": string,"tenant_id": string,"title"?: string,"updated_at"?: string
                  }
                  Update: {
                    "additional_cycle_repeats"?: number,"coach_id"?: string,"created_at"?: string,"cycle_day_count"?: number,"id"?: string,"program_mode"?: Database["public"]['Enums']["routine_program_mode"],"published_at"?: string | null,"scheduled_for"?: string | null,"status"?: Database["public"]['Enums']["routine_assignment_status"],"student_id"?: string,"tenant_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_assignments_coach_tenant_fk"
      columns: ["coach_id","tenant_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_assignments_student_tenant_fk"
      columns: ["student_id","tenant_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_assignments_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"routine_execution_comments": {
                  Row: {
                    "author_id": string,"author_name": string,"body": string,"created_at": string,"execution_id": string,"id": string,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"author_name": string,"body": string,"created_at"?: string,"execution_id": string,"id"?: string,"tenant_id": string
                  }
                  Update: {
                    "author_id"?: string,"author_name"?: string,"body"?: string,"created_at"?: string,"execution_id"?: string,"id"?: string,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_execution_comments_author_tenant_fk"
      columns: ["author_id","tenant_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_execution_comments_execution_tenant_fk"
      columns: ["execution_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_executions"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_execution_comments_tenant_fk"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"routine_execution_exercises": {
                  Row: {
                    "actual_load": number | null,"actual_repetitions": number | null,"completed": boolean,"created_at": string,"execution_id": string,"id": string,"load_unit": string | null,"rir": number | null,"routine_item_id": string,"rpe_percent": number | null,"tenant_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actual_load"?: number | null,"actual_repetitions"?: number | null,"completed"?: boolean,"created_at"?: string,"execution_id": string,"id"?: string,"load_unit"?: string | null,"rir"?: number | null,"routine_item_id": string,"rpe_percent"?: number | null,"tenant_id": string,"updated_at"?: string
                  }
                  Update: {
                    "actual_load"?: number | null,"actual_repetitions"?: number | null,"completed"?: boolean,"created_at"?: string,"execution_id"?: string,"id"?: string,"load_unit"?: string | null,"rir"?: number | null,"routine_item_id"?: string,"rpe_percent"?: number | null,"tenant_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_execution_exercises_execution_tenant_fk"
      columns: ["execution_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_executions"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_execution_exercises_item_tenant_fk"
      columns: ["routine_item_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_assignment_items"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"routine_execution_sets": {
                  Row: {
                    "actual_load": number | null,"actual_repetitions": number | null,"completed": boolean,"created_at": string,"execution_id": string,"id": string,"load_unit": string | null,"rir": number | null,"routine_item_id": string,"rpe_percent": number | null,"set_number": number,"tenant_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actual_load"?: number | null,"actual_repetitions"?: number | null,"completed"?: boolean,"created_at"?: string,"execution_id": string,"id"?: string,"load_unit"?: string | null,"rir"?: number | null,"routine_item_id": string,"rpe_percent"?: number | null,"set_number": number,"tenant_id": string,"updated_at"?: string
                  }
                  Update: {
                    "actual_load"?: number | null,"actual_repetitions"?: number | null,"completed"?: boolean,"created_at"?: string,"execution_id"?: string,"id"?: string,"load_unit"?: string | null,"rir"?: number | null,"routine_item_id"?: string,"rpe_percent"?: number | null,"set_number"?: number,"tenant_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_execution_sets_execution_tenant_fk"
      columns: ["execution_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_executions"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_execution_sets_item_tenant_fk"
      columns: ["routine_item_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_assignment_items"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"routine_executions": {
                  Row: {
                    "assignment_id": string,"closed_at": string | null,"created_at": string,"cycle_day_id": string,"execution_date": string,"id": string,"slot_attempt": number | null,"started_at": string,"status": Database["public"]['Enums']["routine_execution_status"],"student_id": string,"tenant_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assignment_id": string,"closed_at"?: string | null,"created_at"?: string,"cycle_day_id": string,"execution_date": string,"id"?: string,"slot_attempt"?: number | null,"started_at"?: string,"status"?: Database["public"]['Enums']["routine_execution_status"],"student_id": string,"tenant_id": string,"updated_at"?: string
                  }
                  Update: {
                    "assignment_id"?: string,"closed_at"?: string | null,"created_at"?: string,"cycle_day_id"?: string,"execution_date"?: string,"id"?: string,"slot_attempt"?: number | null,"started_at"?: string,"status"?: Database["public"]['Enums']["routine_execution_status"],"student_id"?: string,"tenant_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_executions_assignment_tenant_fk"
      columns: ["assignment_id","tenant_id"]
isOneToOne: false
      referencedRelation: "routine_assignments"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "routine_executions_cycle_day_assignment_fk"
      columns: ["cycle_day_id","assignment_id"]
isOneToOne: false
      referencedRelation: "routine_assignment_days"
      referencedColumns: ["id","assignment_id"]
    },{
      foreignKeyName: "routine_executions_student_tenant_fk"
      columns: ["student_id","tenant_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"tenant_equipment_options": {
                  Row: {
                    "archived_at": string | null,"created_at": string,"equipment_code": string | null,"id": string,"name": string,"position": number,"tenant_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"created_at"?: string,"equipment_code"?: string | null,"id"?: string,"name": string,"position": number,"tenant_id": string,"updated_at"?: string
                  }
                  Update: {
                    "archived_at"?: string | null,"created_at"?: string,"equipment_code"?: string | null,"id"?: string,"name"?: string,"position"?: number,"tenant_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tenant_equipment_options_equipment_code_fkey"
      columns: ["equipment_code"]
isOneToOne: false
      referencedRelation: "equipment_catalog"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "tenant_equipment_options_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"tenant_exercises": {
                  Row: {
                    "archived_at": string | null,"created_at": string,"created_by": string,"difficulty": Database["public"]['Enums']["exercise_difficulty"],"equipment": (string)[],"focus": Database["public"]['Enums']["exercise_focus"],"id": string,"instructions": string,"movement_pattern": Database["public"]['Enums']["exercise_movement_pattern"],"name": string,"primary_muscles": (string)[],"secondary_muscles": (string)[],"source_catalog_exercise_id": string | null,"tenant_id": string,"tips": string,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"created_at"?: string,"created_by": string,"difficulty": Database["public"]['Enums']["exercise_difficulty"],"equipment": (string)[],"focus": Database["public"]['Enums']["exercise_focus"],"id"?: string,"instructions": string,"movement_pattern": Database["public"]['Enums']["exercise_movement_pattern"],"name": string,"primary_muscles": (string)[],"secondary_muscles"?: (string)[],"source_catalog_exercise_id"?: string | null,"tenant_id": string,"tips"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "archived_at"?: string | null,"created_at"?: string,"created_by"?: string,"difficulty"?: Database["public"]['Enums']["exercise_difficulty"],"equipment"?: (string)[],"focus"?: Database["public"]['Enums']["exercise_focus"],"id"?: string,"instructions"?: string,"movement_pattern"?: Database["public"]['Enums']["exercise_movement_pattern"],"name"?: string,"primary_muscles"?: (string)[],"secondary_muscles"?: (string)[],"source_catalog_exercise_id"?: string | null,"tenant_id"?: string,"tips"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tenant_exercises_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tenant_exercises_source_catalog_exercise_id_fkey"
      columns: ["source_catalog_exercise_id"]
isOneToOne: false
      referencedRelation: "exercise_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tenant_exercises_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"tenant_invitations": {
                  Row: {
                    "accepted_at": string | null,"auth_user_id": string | null,"created_at": string,"email": string,"expires_at": string,"id": string,"invitation_kind": string,"invited_by": string,"last_sent_at": string | null,"resend_count": number,"status": string,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"auth_user_id"?: string | null,"created_at"?: string,"email": string,"expires_at"?: string,"id"?: string,"invitation_kind"?: string,"invited_by": string,"last_sent_at"?: string | null,"resend_count"?: number,"status"?: string,"tenant_id": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"auth_user_id"?: string | null,"created_at"?: string,"email"?: string,"expires_at"?: string,"id"?: string,"invitation_kind"?: string,"invited_by"?: string,"last_sent_at"?: string | null,"resend_count"?: number,"status"?: string,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tenant_invitations_invited_by_fkey"
      columns: ["invited_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tenant_invitations_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"tenants": {
                  Row: {
                    "created_at": string,"description": string,"features": NonNullable<Json>,"id": string,"max_clients": number,"name": string,"status": Database["public"]['Enums']["tenant_status"],"subdomain": string,"theme": NonNullable<Json>,"updated_at": string,"whatsapp_avatar_path": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"features"?: NonNullable<Json>,"id"?: string,"max_clients"?: number,"name": string,"status"?: Database["public"]['Enums']["tenant_status"],"subdomain": string,"theme"?: NonNullable<Json>,"updated_at"?: string,"whatsapp_avatar_path"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"features"?: NonNullable<Json>,"id"?: string,"max_clients"?: number,"name"?: string,"status"?: Database["public"]['Enums']["tenant_status"],"subdomain"?: string,"theme"?: NonNullable<Json>,"updated_at"?: string,"whatsapp_avatar_path"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_coach_invitation":
{ Args: { "p_auth_user_id": string,"p_full_name": string,"p_invitation_id": string }; Returns: undefined
                           } |
{ Args: { "p_auth_user_id": string,"p_full_name": string,"p_invitation_id": string,"p_whatsapp_number": string }; Returns: undefined
                           },
"accept_personalized_invitation":
{ Args: { "p_auth_user_id": string,"p_full_name": string,"p_invitation_id": string }; Returns: string
                           },
"close_expired_routine_executions":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"create_platform_tenant":
{ Args: { "p_description"?: string,"p_name": string,"p_subdomain": string }; Returns: string
                           },
"deactivate_personalized_member":
{ Args: { "p_actor_id": string,"p_member_id": string,"p_tenant_id": string }; Returns: string
                           },
"expire_coach_invitations":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"fail_personalized_invitation":
{ Args: { "p_invitation_id": string }; Returns: boolean
                           },
"get_own_coach_name":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"get_own_coach_whatsapp_contact":
{ Args: Record<PropertyKey, never>; Returns: {
              "avatar_path": string,"coach_name": string,"whatsapp_number": string
            }[]
                           },
"get_own_tenant_whatsapp_avatar":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"link_personalized_invitation":
{ Args: { "p_auth_user_id": string,"p_invitation_id": string }; Returns: string
                           },
"list_coach_personalized_members":
{ Args: Record<PropertyKey, never>; Returns: {
              "avatar_path": string,"created_at": string,"email": string,"full_name": string,"has_active_programming": boolean,"member_id": string,"member_status": Database["public"]['Enums']["profile_status"]
            }[]
                           },
"list_platform_audit_events":
{ Args: { "p_action"?: string,"p_limit"?: number,"p_request_id"?: string,"p_tenant_id"?: string }; Returns: {
              "action": string,"actor_name": string,"actor_profile_id": string,"created_at": string,"id": string,"metadata": Json,"request_id": string,"retention_until": string,"target_id": string,"target_type": string,"tenant_id": string,"tenant_name": string
            }[]
                           },
"prepare_personalized_invitation":
{ Args: { "p_actor_id": string,"p_email": string,"p_tenant_id": string }; Returns: string
                           },
"publish_training_program":
{ Args: { "p_assignment_id": string }; Returns: string
                           },
"record_platform_audit_event":
{ Args: { "p_action": string,"p_actor_profile_id": string,"p_metadata"?: Json,"p_target_id"?: string,"p_target_type": string,"p_tenant_id": string }; Returns: string
                           } |
{ Args: { "p_action": string,"p_actor_name": string,"p_actor_profile_id": string,"p_metadata": Json,"p_request_id": string,"p_target_id": string,"p_target_type": string,"p_tenant_id": string }; Returns: string
                           },
"resolve_tenant_by_subdomain":
{ Args: { "p_subdomain": string }; Returns: {
              "features": Json,"tenant_description": string,"tenant_id": string,"tenant_name": string,"tenant_status": Database["public"]['Enums']["tenant_status"],"tenant_subdomain": string,"theme": Json
            }[]
                           },
"save_routine_exercise_performance_v2":
{ Args: { "p_assignment_id": string,"p_cycle_day_position": number,"p_execution_id": string,"p_routine_item_id": string,"p_sets": Json }; Returns: Json
                           },
"save_training_program_draft":
{ Args: { "p_additional_cycle_repeats": number,"p_assignment_id": string,"p_cycle_days": Json,"p_program_mode": string,"p_scheduled_for": string,"p_student_id": string,"p_title": string }; Returns: string
                           },
"set_own_coach_whatsapp_number":
{ Args: { "p_number": string }; Returns: string
                           },
"set_own_profile_avatar":
{ Args: { "p_avatar_path": string }; Returns: string
                           },
"set_own_tenant_branding":
{ Args: { "p_accent_color": string,"p_background_color": string,"p_primary_color": string,"p_secondary_color": string }; Returns: Json
                           },
"set_own_tenant_description":
{ Args: { "p_description": string }; Returns: string
                           },
"set_own_tenant_logo":
{ Args: { "p_logo_url": string }; Returns: string
                           },
"set_own_tenant_theme":
{ Args: { "p_theme": Json }; Returns: Json
                           },
"set_own_tenant_whatsapp_avatar":
{ Args: { "p_path": string }; Returns: string
                           },
"set_personalized_member_status":
{ Args: { "p_actor_id": string,"p_member_id": string,"p_status": Database["public"]['Enums']["profile_status"],"p_tenant_id": string }; Returns: string
                           },
"set_platform_coach_status":
{ Args: { "p_actor_id": string,"p_coach_id": string,"p_status": Database["public"]['Enums']["profile_status"] }; Returns: string
                           },
"update_platform_tenant":
{ Args: { "p_description": string,"p_name": string,"p_status": Database["public"]['Enums']["tenant_status"],"p_subdomain": string,"p_tenant_id": string }; Returns: string
                           }
          }
          Enums: {
            "app_role": "super_admin"|"coach_admin"|"user_personalized"|"user_general","exercise_difficulty": "BEGINNER"|"INTERMEDIATE"|"ADVANCED","exercise_equipment": "DUMBBELLS"|"BARBELL"|"MACHINE"|"CABLE"|"BANDS"|"BODYWEIGHT"|"BENCH"|"KETTLEBELL"|"OTHER","exercise_focus": "GLUTES"|"LOWER_BODY"|"UPPER_BODY"|"CORE"|"FULL_BODY","exercise_movement_pattern": "SQUAT"|"HINGE"|"HIP_THRUST"|"LUNGE"|"ABDUCTION"|"HORIZONTAL_PUSH"|"HORIZONTAL_PULL"|"VERTICAL_PUSH"|"VERTICAL_PULL"|"CORE_STABILITY"|"CARRY"|"LOCOMOTION"|"KNEE_EXTENSION"|"KNEE_FLEXION"|"ADDUCTION"|"PLANTAR_FLEXION"|"ELBOW_FLEXION"|"ELBOW_EXTENSION"|"SHOULDER_EXTENSION"|"OTHER","profile_status": "ACTIVE"|"INACTIVE","routine_assignment_status": "DRAFT"|"PUBLISHED","routine_execution_status": "IN_PROGRESS"|"COMPLETED"|"CLOSED_INCOMPLETE","routine_program_mode": "SINGLE_DAY"|"CYCLE","tenant_status": "ACTIVE"|"SUSPENDED"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "app_role": ["super_admin", "coach_admin", "user_personalized", "user_general"],"exercise_difficulty": ["BEGINNER", "INTERMEDIATE", "ADVANCED"],"exercise_equipment": ["DUMBBELLS", "BARBELL", "MACHINE", "CABLE", "BANDS", "BODYWEIGHT", "BENCH", "KETTLEBELL", "OTHER"],"exercise_focus": ["GLUTES", "LOWER_BODY", "UPPER_BODY", "CORE", "FULL_BODY"],"exercise_movement_pattern": ["SQUAT", "HINGE", "HIP_THRUST", "LUNGE", "ABDUCTION", "HORIZONTAL_PUSH", "HORIZONTAL_PULL", "VERTICAL_PUSH", "VERTICAL_PULL", "CORE_STABILITY", "CARRY", "LOCOMOTION", "KNEE_EXTENSION", "KNEE_FLEXION", "ADDUCTION", "PLANTAR_FLEXION", "ELBOW_FLEXION", "ELBOW_EXTENSION", "SHOULDER_EXTENSION", "OTHER"],"profile_status": ["ACTIVE", "INACTIVE"],"routine_assignment_status": ["DRAFT", "PUBLISHED"],"routine_execution_status": ["IN_PROGRESS", "COMPLETED", "CLOSED_INCOMPLETE"],"routine_program_mode": ["SINGLE_DAY", "CYCLE"],"tenant_status": ["ACTIVE", "SUSPENDED"]
          }
        }
} as const
