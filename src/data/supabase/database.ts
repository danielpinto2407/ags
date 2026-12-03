import type { Database as GeneratedDatabase } from '@/data/supabase/database.types';

// Hand-maintained corrections on top of the generated schema (`npm run db:types`).
// The generator cannot see SQL function parameters that accept NULL nor columns filled by triggers.
type PublicSchema = GeneratedDatabase['public'];
type Functions = PublicSchema['Functions'];
type Tables = PublicSchema['Tables'];

type WithNullableArgs<Name extends keyof Functions, Keys extends keyof Functions[Name]['Args']> =
  Omit<Functions[Name], 'Args'> & {
    Args: Omit<Functions[Name]['Args'], Keys> & { [Key in Keys]: Functions[Name]['Args'][Key] | null };
  };

type WithOptionalInsert<Name extends keyof Tables, Keys extends keyof Tables[Name]['Insert']> =
  Omit<Tables[Name], 'Insert'> & {
    Insert: Omit<Tables[Name]['Insert'], Keys> & Partial<Pick<Tables[Name]['Insert'], Keys>>;
  };

type FunctionOverrides = {
  // NULL assignment id creates a new draft; NULL date is a cycle without calendar date.
  save_training_program_draft: WithNullableArgs<'save_training_program_draft', 'p_assignment_id' | 'p_scheduled_for'>;
  // NULL execution id starts a new execution with the first completed set.
  save_routine_exercise_performance_v2: WithNullableArgs<'save_routine_exercise_performance_v2', 'p_execution_id'>;
  // NULL path removes the avatar.
  set_own_tenant_whatsapp_avatar: WithNullableArgs<'set_own_tenant_whatsapp_avatar', 'p_path'>;
};

type TableOverrides = {
  // author_name is snapshotted by a BEFORE INSERT trigger (migration 041).
  routine_execution_comments: WithOptionalInsert<'routine_execution_comments', 'author_name'>;
};

export type Database = Omit<GeneratedDatabase, 'public'> & {
  public: Omit<PublicSchema, 'Functions' | 'Tables'> & {
    Functions: Omit<Functions, keyof FunctionOverrides> & FunctionOverrides;
    Tables: Omit<Tables, keyof TableOverrides> & TableOverrides;
  };
};
