// Import necessary functions from Next.js and Supabase
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// This function creates a Supabase client for server-side use
// Server components and API routes will use this
export async function createClient() {
  // Get the cookies from the incoming request
  // Cookies store the user's session (whether they're logged in)
  const cookieStore = await cookies()

  // Create and return a server-side Supabase client
  return createServerClient(
    // Same URL as the client version
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    // Same anon key as the client version
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      // This "cookies" object tells Supabase how to read and write cookies
      cookies: {
        // Function to GET a cookie by name
        getAll() {
          return cookieStore.getAll()
        },
        // Function to SET a cookie (used when logging in)
        setAll(cookiesToSet) {
          try {
            // Loop through each cookie we need to set
            cookiesToSet.forEach(({ name, value, options }) =>
              // Actually set the cookie
              cookieStore.set(name, value, options)
            )
          } catch {
            // If we're in a Server Component (not API route), setting cookies might fail
            // That's okay, we can ignore this error
          }
        },
      },
    }
  )
}