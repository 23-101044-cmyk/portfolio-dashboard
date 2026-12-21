# Portfolio + Admin Dashboard

My design portfolio and the admin dashboard I use to manage it. Both are React apps (Create React App) connected to the **same Supabase project**, so anything I change in the dashboard shows up on the portfolio straight away.

| | Folder | Live link |
|---|---|---|
| Portfolio (public) | [`portfolio/`](portfolio) | https://fayrouzelsaadi.com |
| Admin dashboard | [`dashboard/`](dashboard) | https://dashboard.fayrouzelsaadi.com |

## What the dashboard does

- **Login with Supabase Auth** (email + password). No sign-up page: admin accounts are only created in the Supabase dashboard and listed in the `admin_users` table.
- The session is kept after a refresh, every dashboard page is protected, signed-out visitors are sent to `/login` and signed-in admins are sent from `/login` to the overview. Wrong password, unconfirmed email and network problems show clear messages.
- **Overview** with numbers (published projects, drafts, categories, skills, services, education, new messages), recently edited projects and projects per category.
- **Projects**: view, search, filter by category / status, add, edit, delete. Title, slug, category, status, short + full description, client, date, cover image upload, extra pictures, technologies (from the Tools table), live link and prototype link. Status can be changed straight from the list.
- **Categories**: view, add, edit, delete. Each project is connected to one category; a category that still has projects can't be deleted.
- **Skills**, **Services**, **Education**, **Technologies**: full add / edit / delete.
- **Profile** (bio and "My story") and **Messages** from the contact form.
- Validation on every form (required fields, lengths, slugs, links, numbers, dates), success / error toasts, a confirm box before every delete, loading states, and a layout that works on phones (menu slides in, tables turn into cards).

## How the portfolio reads it

| Dashboard section | Where it shows on the portfolio |
|---|---|
| Projects (published only) | Work pages, home page, project pages (cover, pictures, technologies, links) |
| Categories (active only) | Work menu, home carousel, About "What I make" |
| Skills | About → Skills & strengths |
| Services | About → What I offer |
| Education | About → My education |
| Technologies | About → Tools & programs, project pages |
| Profile | Home bio, About → My story |

## Security (Row Level Security)

RLS is on for every table.

- **Public (anon)** can only `select`: published projects in active categories, visible skills / services / education, tools, categories, profile, page text. Drafts, archived projects, hidden rows and messages are never returned. The only thing the public can insert is a new contact message.
- **Insert / update / delete** on every table need a signed-in user whose id is in `admin_users` (checked by `private.is_admin()`). A signed-in user who is not an admin can't change anything.
- **Storage**: the `portfolio-media` bucket is public to read; uploading, replacing and deleting files is admin only, and uploads must go into an allowed folder (`projects/<category-folder>/<project>/…`). A trigger creates the `media` row for every upload.
- Only the public **publishable (anon) key** is used in the frontend. The service role key is never in this repo.

## Running it locally

```bash
# portfolio
cd portfolio && npm install && npm start

# dashboard (in another terminal)
cd dashboard
cp .env.example .env   # fill in the Supabase URL + publishable key
npm install && npm start
```

### Making an admin
1. Supabase → Authentication → Users → **Add user** (email + password).
2. Add their id to `admin_users` (SQL editor):
   ```sql
   insert into public.admin_users (user_id, note)
   select id, 'Portfolio owner' from auth.users where email = 'you@example.com';
   ```

## Deploying
- **Dashboard**: Vercel, root directory `dashboard`, env vars `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_KEY`, `REACT_APP_SITE_URL`. `vercel.json` sends every route to `index.html`. Domain `dashboard.fayrouzelsaadi.com` (CNAME to Vercel).
- **Portfolio**: `npm run build` and upload the `build` folder to Hostinger.
