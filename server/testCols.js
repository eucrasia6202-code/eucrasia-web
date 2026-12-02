import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function test() {
    const { data, error } = await supabase.from("products").select("*").limit(1);
    console.log(error ? "Error: " + JSON.stringify(error) : "Keys: " + Object.keys(data?.[0] || {}).join(", "));
}
test();
