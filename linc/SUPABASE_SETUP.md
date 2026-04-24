# Supabase Setup for Linc

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Click **New Project**
3. Name it `linc` (or whatever you want)
4. Set a strong database password (save it somewhere safe)
5. Choose a region close to Zambia (e.g., `South Africa (Cape Town)`)
6. Wait ~2 minutes for the project to spin up

## 2. Get Your API Keys

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these two values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

## 3. Add Keys to Your App

1. Open `linc/.env.local`
2. Replace the placeholder values:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Run the SQL Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `linc/supabase-schema.sql`
4. Paste it into the editor
5. Click **Run** (bottom right)
6. You should see "Success. No rows returned"

This creates all your tables:
- `profiles` — user accounts
- `services` — barber, tutor, etc.
- `time_slots` — available booking times
- `bookings` — customer bookings
- `messages` — real-time chat
- `reviews` — ratings and feedback

## 5. Enable Realtime (for Messages)

1. Go to **Database** → **Replication**
2. Find the `messages` table
3. Toggle it **ON**
4. Find the `bookings` table
5. Toggle it **ON**

This makes messages update live without refreshing.

## 6. (Optional) Seed Sample Data

If you want to test with dummy services before building the provider flow:

1. Go to **Table Editor** → `services`
2. Click **Insert** → **Insert row**
3. Add a few sample services manually, or run this SQL:

```sql
-- Insert a sample provider profile first
insert into public.profiles (id, full_name, student_id, avatar_url, is_verified)
values (
  '00000000-0000-0000-0000-000000000001',
  'Chanda Mutale',
  '123456',
  'https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?w=200&q=80',
  true
);

-- Insert a sample service
insert into public.services (provider_id, title, category, description, price, express_price, location, cover_image, tags)
values (
  '00000000-0000-0000-0000-000000000001',
  'Professional Haircut',
  'Barber',
  'Fades, line-ups, and natural styles. I come to your hostel room.',
  'K30',
  'K40',
  'Block C Hostel',
  'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80',
  ARRAY['Fade', 'Line-up', 'Natural']
);
```

## 7. Test the Connection

Run your app:

```bash
npx expo start
```

The app will now connect to Supabase. Check the console for any connection errors.

## Next Steps

Once this is working, you can:
- Replace dummy data in `linc/data/services.ts` with real Supabase queries
- Wire up sign-up/sign-in to create real user accounts
- Enable real-time messages
- Add image upload for profile photos and service covers

---

**Need help?** Check the [Supabase docs](https://supabase.com/docs) or ask in the Supabase Discord.
