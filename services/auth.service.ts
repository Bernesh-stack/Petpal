
import { supabase } from '@/utils/supabase';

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

  return data;
}


export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

