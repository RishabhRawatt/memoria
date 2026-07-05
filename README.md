# 📸 Memoria — Personal Photo Gallery

> Your memories, beautifully organized. Upload photos, flip cards to add personal notes and tags, and browse your story in a stunning Pinterest-style gallery.

## ✨ Features

- **Cloud Upload** — drag-and-drop or click to upload photos to Supabase Storage by default, or to Cloudinary when configured
- **Masonry Gallery** — Pinterest-style responsive photo grid
- **Flip Cards** — click any photo to flip it and reveal the memory side
- **Memory Notes** — add personal notes, location, and date to each photo
- **Tagging System** — add and manage tags; filter the gallery by tag
- **Full-text Search** — search by notes, tags, or location in real time
- **Favorites** — heart photos and browse your favorites separately
- **Auth** — private gallery, only you can access your photos

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Animations | Framer Motion |
| State | Zustand |
| Routing | React Router v6 |
| Backend | Supabase (Auth + Storage + PostgreSQL) |
| Icons | Lucide React |

## 🚀 Getting Started

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and note your **Project URL** and **Anon Key** from Settings → API.

### 2. Set up the database

In your Supabase **SQL Editor**, run the contents of [`supabase_setup.sql`](./supabase_setup.sql).  
This creates the `photos` table, Row Level Security policies, and the storage bucket.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Optional Cloudinary upload support
VITE_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

### 4. Optional: connect Cloudinary

1. Create a Cloudinary account and open your dashboard.
2. Go to Settings → Upload and create an unsigned upload preset.
3. Copy the preset name into `VITE_CLOUDINARY_UPLOAD_PRESET`.
4. Copy your cloud name into `VITE_CLOUDINARY_CLOUD_NAME`.

If those variables are present, uploads will go to Cloudinary. If not, the app keeps using Supabase Storage.

### 5. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — create an account and start uploading!

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/        Navbar, PageWrapper
│   ├── gallery/       GalleryGrid, PhotoCard, CardFront, CardBack
│   ├── filters/       SearchBar, TagFilter
│   └── upload/        UploadModal
├── hooks/             usePhotos, useUpload, useTags
├── pages/             GalleryPage, PhotoDetailPage, LoginPage
├── services/          supabase.js, photoService.js, storageService.js
├── store/             galleryStore.js (Zustand)
├── utils/             formatDate, tagHelpers, imageHelpers
└── constants/         config.js
```

## 📐 Database Schema

| Column | Type | Description |
|---|---|---|
| `id` | uuid | Primary key |
| `user_id` | uuid | Owner (from Supabase Auth) |
| `title` | text | Photo title |
| `storage_url` | text | Full-res public URL |
| `thumbnail_url` | text | Thumbnail URL |
| `storage_path` | text | Bucket path (for deletion) |
| `notes` | text | Personal memory notes |
| `taken_at` | date | When the photo was taken |
| `uploaded_at` | timestamptz | Auto-set on upload |
| `tags` | text[] | Array of tags |
| `location` | text | Location label |
| `is_favorite` | boolean | Favorited flag |

## 🔒 Security

All photos are private by default — Row Level Security policies on Supabase ensure each user can only read and write their own data.

---

*Built with ❤️ using React + Supabase*
