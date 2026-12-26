import type { User } from '@supabase/supabase-js';

import { supabase } from '@/utils/supabase';

export async function ensureUserProfile(user: User, fallbackFullName?: string) {
  const metadataName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '';
  const fullName = (fallbackFullName?.trim() || metadataName) || null;
  const email = user.email?.trim() || `${user.id}@petpal.local`;

  await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        full_name: fullName,
        email,
      },
      { onConflict: 'id', ignoreDuplicates: true }
    );
}

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export async function signUp({
  fullName,
  email,
  password,
}: SignUpInput) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) {
    throw error;
  }

  if (data.session && data.user) {
    await ensureUserProfile(data.user, fullName);
  }

  return data;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function login({
  email,
  password,
}: LoginInput) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw error;
  }

  if (data.user) {
    await ensureUserProfile(data.user);
  }

  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}
