"use client";

import { useState } from "react";
import { signUp, signIn } from "@/lib/supabase/actions";


export default function Login(){

    const [email, setEmail ] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [isError, setIsError] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);    


    //Function to handle Login
    const handleLogin = async () => {
        //start loading
        setLoading(true);
        //clear any messages
        setMessage(null);

        //call server action to login
        const result = await signIn(email, password);

        //check for error
        if (result?.error){
            setMessage(result.error);
            setIsError(true);
            setLoading(false);
        }
    }

    //Function to handle signup
    const handleSignUp = async () => {
        setLoading(true);
        setMessage(null);

        //call server action to signup
        const result = await signUp(email, password);
        
        //check for error
        if (result?.error){
            setMessage(result.error);
            setIsError(true);
        } else if (result?.message){
            setMessage(result.message);
            setIsError(false);
        }

        //stop loading
        setLoading(false);
    }

    return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
    {/* Card container: white box with shadow */}
    <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      {/* Title that changes based on isSignUp state */}
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {isSignUp ? 'Create Account' : 'Welcome Back'}
      </h1>

      {/* If there's a message, show it in a colored box */}
      {message && (
        <div className={`${isError ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'} border px-4 py-3 rounded mb-4`}>
          {message}
        </div>
      )}

      {/* Form container */}
      <div className="space-y-4">
        {/* EMAIL INPUT */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            // When user types, update the email state
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="you@example.com"
          />
        </div>

        {/* PASSWORD INPUT */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            // When user types, update the password state
            onChange={(e) => setPassword(e.target.value)}
            // Press Enter to submit
            onKeyPress={(e) => e.key === 'Enter' && (isSignUp ? handleSignUp() : handleLogin())}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="••••••••"
          />
        </div>

        {/* SUBMIT BUTTON */}
        <button
          // When clicked, call handleLogin or handleSignUp depending on mode
          onClick={isSignUp ? handleSignUp : handleLogin}
          // Disable button while loading to prevent double-clicks
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
        >
          {/* Button text changes based on loading and mode */}
          {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Login'}
        </button>
      </div>

      {/* TOGGLE between login and signup */}
      <div className="mt-4 text-center">
        <button
          // When clicked, flip the isSignUp boolean
          onClick={() => {
            setIsSignUp(!isSignUp)
            setMessage(null) // Clear any messages
          }}
          className="text-blue-600 hover:underline text-sm"
        >
          {/* Text changes based on current mode */}
          {isSignUp
            ? 'Already have an account? Login'
            : "Don't have an account? Sign up"}
        </button>
      </div>
    </div>
  </div>
)
}