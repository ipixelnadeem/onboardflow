import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project-ref.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function signInWithEmailPassword(email: string, password: string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-ref")) {
    // Development fallback simulation
    if (email === "demo@acme.com" || email.includes("@")) {
      // Set local auth cookie
      document.cookie = "sb-auth-token=demo-auth-session; path=/; max-age=86400";
      return { data: { user: { email, id: "usr-demo-123" } }, error: null };
    }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (data?.session) {
    document.cookie = `sb-auth-token=${data.session.access_token}; path=/; max-age=86400`;
  }

  return { data, error };
}

export async function signUpProvider(email: string, password: string, name: string, workspaceName: string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-ref")) {
    document.cookie = "sb-auth-token=demo-auth-session; path=/; max-age=86400";
    return { data: { user: { email, id: `usr-${Date.now()}` } }, error: null };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
        workspace_name: workspaceName,
      },
    },
  });

  if (data?.session) {
    document.cookie = `sb-auth-token=${data.session.access_token}; path=/; max-age=86400`;
  }

  return { data, error };
}

export async function signInWithMagicLink(email: string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-ref")) {
    return { data: { message: "Magic link sent to your email!" }, error: null };
  }

  return await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
    },
  });
}

export async function signOutProvider() {
  document.cookie = "sb-auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  return await supabase.auth.signOut();
}
