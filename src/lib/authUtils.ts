// Authentication utility functions and domain types.
import type { User } from '@supabase/supabase-js';

export type UserRole = 'farmer' | 'buyer' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string | null;
  role: UserRole;
  status: string;
  email?: string;
}

export function deriveRole(user: User | null, dbRole?: string | null): UserRole {
  if (!user) return 'farmer';
  const metaRole = (user.user_metadata?.role || '').toLowerCase().trim();
  const rawDbRole = (dbRole || '').toLowerCase().trim();

  // 1. Platform admin: only ever from the database. Signup metadata is chosen by the
  // visitor, so it may ask for buyer or farmer but can never grant admin.
  if (rawDbRole === 'admin') return 'admin';

  // 2. Commercial buyer
  if (rawDbRole === 'buyer' || metaRole === 'buyer') return 'buyer';

  // 3. Agricultural farmer
  return 'farmer';
}
