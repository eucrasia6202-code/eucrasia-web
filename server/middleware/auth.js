import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = SUPABASE_URL && SUPABASE_SERVICE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } })
  : null;

/**
 * Require valid Supabase JWT. Sets req.auth = { userId, email, isAdmin }.
 * Use for routes that need a logged-in user.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    req.auth = {
      userId: user.id,
      email: user.email,
      isAdmin: profile?.role === "admin",
    };
    next();
  } catch (err) {
    console.error("[Auth] requireAuth error:", err?.message);
    res.status(401).json({ success: false, message: "Authentication failed" });
  }
}

/**
 * Verify auth from header. Returns { userId, isAdmin } or null.
 * Use when auth is optional (e.g. GET order - user or admin).
 */
export async function verifyAuthWithRole(authHeader) {
  const token = authHeader?.startsWith("Bearer ") ? authHeader?.slice(7) : null;
  if (!token || !supabaseAdmin) return null;

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !user) return null;

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    return {
      userId: user.id,
      isAdmin: profile?.role === "admin",
    };
  } catch {
    return null;
  }
}
