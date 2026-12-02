
# Manual Admin Update

If you are seeing "Access Denied" even after updating your user to 'admin' in the profiles table, it's possible the app hasn't refreshed your session data.

1. **Logout** from the application.
2. **Login** again.

If that doesn't work, strictly double-check the `profiles` table in Supabase:
- Find your user row (filtered by email).
- Ensure the `role` column says `admin` (lowercase).
- It should NOT be `customer`.

If you just created the user, the trigger might have failed if you modified the schema incorrectly. You can manually run this SQL to force your user to be an admin:

```sql
update public.profiles
set role = 'admin'
where email = 'your_email@gmail.com';
```
Replace `your_email@gmail.com` with your actual email.
