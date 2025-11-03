// This tells Next.js: "All functions in this file run on the SERVER"
'use server'

// Import necessary functions
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from './server'

// SERVER ACTION: Sign up a new user
// Server Actions are functions that run on the server but can be called from client components
export async function signUp(email: string, password: string) {
  // Create a server-side Supabase client
  const supabase = await createClient()

  // Attempt to sign up the user with Supabase
  const { error } = await supabase.auth.signUp({
    email,    // email provided by user
    password, // password provided by user
  })

  // If there was an error (email already exists, weak password, etc.)
  if (error) {
    // Return the error message so the client can display it
    return { error: error.message }
  }

  // If successful, return a success message
  return { message: 'Check your email to confirm your account!' }
}

// SERVER ACTION: Sign in an existing user
export async function signIn(email: string, password: string) {
  // Create a server-side Supabase client
  const supabase = await createClient()

  // Attempt to sign in the user with Supabase
  const { error } = await supabase.auth.signInWithPassword({
    email,    // email provided by user
    password, // password provided by user
  })

  // If there was an error (wrong password, no account, etc.)
  if (error) {
    // Return the error message
    return { error: error.message }
  }

  // If successful, revalidate the path to refresh server-side data
  // This tells Next.js to re-fetch data for this route
  revalidatePath('/', 'layout')
  
  // Redirect the user to the todos page
  redirect('/todos')
}

// SERVER ACTION: Sign out the current user
export async function signOut() {
  // Create a server-side Supabase client
  const supabase = await createClient()

  // Sign out the user (clears their session)
  await supabase.auth.signOut()

  // Revalidate the path to refresh server-side data
  revalidatePath('/', 'layout')
  
  // Redirect to the login page
  redirect('/login')
}