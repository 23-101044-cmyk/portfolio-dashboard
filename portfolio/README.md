# Fayrouz El-Saadi — Portfolio

My personal portfolio website, built with React and Supabase.

## Pages
- `/` Home: preloader, hero, about, folder of work, category scroll, growing block, tools, garden footer
- `/work` all categories
- `/work/:slug` projects in a category
- `/project/:slug` one project
- `/about` about me, skills, services, tools, education
- `/contact` contact details and a message form

All text and lists come from the Supabase database (tables `page_content`, `profile`, `categories`, `projects`, `tools`, `skills`, `services`, `education`, `contact_methods`). Messages from the contact form are saved in `contact_messages`.

## Run it
```
npm install
npm start
```
The Supabase URL and publishable key are in `.env`.
