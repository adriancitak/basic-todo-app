import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";


export default async function Home() {

  const supabase = await createClient();

  //check for a user
  const {data: {user}} = await supabase.auth.getUser();

  //if user exists redirect to todos page
  if (user){
    redirect('/todos')
  }

  return (
    <>
    <div>Welcome to Todos App</div>
    {user ? 
      <div>
        <h1>My Todos</h1>
        <ul>
          <li></li>
        </ul>
      </div>  
      : 
      <div>
        <h1>Sign into access your todos!</h1>
      </div>
    }</>
  );
}
