"use client";

import { useState, useEffect } from 'react'
// Import Next.js router for navigation
import { useRouter } from 'next/navigation'
// Import our browser Supabase client
import { createClient } from '@/lib/supabase/client'
// Import our sign out SERVER ACTION
import { signOut } from '@/lib/supabase/actions'
// Import icons from lucide-react
import { LogOut, Plus, Trash2, Check } from 'lucide-react'

type Todo = {
    id: string        // UUID from database
    text: string      // The todo text
    completed: boolean // Is it done?
    created_at: string // When was it created?
  }


  export default function Todos(){

    // Create router instance for navigation
  const router = useRouter()
  // Create Supabase client
  const supabase = createClient()

  // STATE VARIABLES
  // todos: array of all todo items
  const [todos, setTodos] = useState<Todo[]>([])
  // newTodo: what the user is typing in the input
  const [newTodo, setNewTodo] = useState('')
  // loading: are we fetching todos from database?
  const [loading, setLoading] = useState(true)
  // user: the logged-in user object (or null)
  const [user, setUser] = useState<any>(null)


  // useEffect runs when the component first loads
  useEffect(() => {
    // Define an async function to fetch user and todos
    const fetchData = async () => {
      // Get the current logged-in user
      const { data: { user } } = await supabase.auth.getUser()
      
      // If no user is logged in...
      if (!user) {
        // ...redirect them to the login page
        router.push('/login')
        return
      }

      // If we get here, user IS logged in
      // Save user to state
      setUser(user)

      // Fetch all todos for this user from the database
      // .select('*') means "get all columns"
      // .order() sorts by creation time (newest first)
      const { data, error } = await supabase
        .from('todos')           // from the 'todos' table
        .select('*')             // get all columns
        .order('created_at', { ascending: false }) // newest first

      // If there was an error fetching todos
      if (error) {
        // Log it to console for debugging
        console.error('Error fetching todos:', error)
      } else {
        // If successful, save todos to state
        setTodos(data || [])
      }

      // Done loading
      setLoading(false)
    }

     // Actually call the function
     fetchData()
    }, []) // Empty dependency array = run only once when component mounts

    // Function to ADD a new todo (CREATE operation)
  const addTodo = async () => {
    // Don't do anything if input is empty or just spaces
    if (!newTodo.trim()) return

    // INSERT a new row into the todos table
    const { data, error } = await supabase
      .from('todos')          // into the 'todos' table
      .insert([{              // insert one row
        text: newTodo,        // the text from our input
        user_id: user.id,     // the current user's ID
        completed: false,     // new todos start as not completed
      }])
      .select()               // return the inserted row

    // If there was an error inserting
    if (error) {
      console.error('Error adding todo:', error)
      return
    }

    // If successful, add the new todo to our state
    // This updates the UI immediately without refetching
    if (data) {
      setTodos([data[0], ...todos]) // Add to beginning of array
      setNewTodo('') // Clear the input
    }
  }

  // Function to TOGGLE a todo's completed status (UPDATE operation)
  const toggleTodo = async (id: string, completed: boolean) => {
    // UPDATE the row in the database
    const { error } = await supabase
      .from('todos')                    // in the 'todos' table
      .update({ completed: !completed }) // flip the completed value
      .eq('id', id)                     // where id matches this todo

    // If there was an error updating
    if (error) {
      console.error('Error updating todo:', error)
      return
    }

    // If successful, update our local state
    // This makes the UI update immediately
    setTodos(todos.map(todo =>
      todo.id === id
        ? { ...todo, completed: !completed } // flip this todo's completed
        : todo                                // leave others unchanged
    ))
  }


    // Function to DELETE a todo (DELETE operation)
  const deleteTodo = async (id: string) => {
    // DELETE the row from the database
    const { error } = await supabase
      .from('todos')    // from the 'todos' table
      .delete()         // delete
      .eq('id', id)     // where id matches this todo

    // If there was an error deleting
    if (error) {
      console.error('Error deleting todo:', error)
      return
    }

    // If successful, remove from our local state
    // This updates the UI immediately
    setTodos(todos.filter(todo => todo.id !== id))
  }

  // Function to LOG OUT
  // This calls our SERVER ACTION
  const handleLogout = async () => {
    // Call the signOut server action
    // This will handle signing out and redirecting
    await signOut()
  }

  // If we're still loading, show a loading message
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  // THE ACTUAL UI (JSX)
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      {/* Main container: centered, max width */}
      <div className="max-w-3xl mx-auto">
        
        {/* HEADER SECTION */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">My Todos</h1>
              {/* Show the user's email */}
              <p className="text-gray-600 mt-1">Welcome, {user?.email}!</p>
            </div>
            {/* LOGOUT BUTTON */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>

        {/* ADD TODO SECTION */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Todo</h2>
          <div className="flex gap-2">
            {/* INPUT for new todo text */}
            <input
              type="text"
              value={newTodo}
              // Update newTodo state as user types
              onChange={(e) => setNewTodo(e.target.value)}
              // Press Enter to add todo
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {/* ADD BUTTON */}
            <button
              onClick={addTodo}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <Plus size={18} />
              Add
            </button>
          </div>
        </div>

        {/* TODOS LIST SECTION */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Your Todos ({todos.length})
          </h2>

          {/* If no todos, show empty state */}
          {todos.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">No todos yet!</p>
              <p className="text-sm mt-2">Add your first todo above to get started.</p>
            </div>
          ) : (
            // If there ARE todos, show them in a list
            <div className="space-y-2">
              {/* Loop through each todo and render it */}
              {todos.map((todo) => (
                <div
                  key={todo.id} // React needs a unique key for each item
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  {/* CHECKBOX to toggle completion */}
                  <button
                    onClick={() => toggleTodo(todo.id, todo.completed)}
                    className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition ${
                      todo.completed
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-green-500'
                    }`}
                  >
                    {/* Show checkmark icon if completed */}
                    {todo.completed && <Check size={16} className="text-white" />}
                  </button>

                  {/* TODO TEXT (with strikethrough if completed) */}
                  <span
                    className={`flex-1 ${
                      todo.completed
                        ? 'text-gray-500 line-through'
                        : 'text-gray-800'
                    }`}
                  >
                    {todo.text}
                  </span>

                  {/* DELETE BUTTON */}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-red-500 hover:text-red-700 transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}