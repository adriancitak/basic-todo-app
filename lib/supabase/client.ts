// Import the function to create a Supabase client for the browser
import { createBrowserClient } from '@supabase/ssr'

// This function creates and returns a Supabase client
// We'll use this client in our React components to talk to Supabase
export function createClient() {
  // createBrowserClient needs two things:
  // 1. Your Supabase project URL (where your database lives)
  // 2. Your anon key (public key that's safe to use in the browser)
  return createBrowserClient(
    // Get the URL from environment variables (from .env.local file)
    // The ! tells TypeScript "this will definitely exist"
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    // Get the anon key from environment variables
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

