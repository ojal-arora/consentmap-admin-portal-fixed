import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://lkvuqswnegydwzrahxuk.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxrdnVxc3duZWd5ZHd6cmFoeHVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0NzA5NjUsImV4cCI6MjA4MjA0Njk2NX0.JqlBy7Arzhg6dnrpLWEBYRs2bv7k2QdjzpRl1WO53tE";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
