# CMS Performance Optimization

## Lighthouse / Core Web Vitals Optimizations (90+ Score Target)

### Before vs After (Asset Sizes)

| Asset | Before | After (WebP) | Savings |
|-------|--------|---------------|---------|
| hero.png | 13.1 MB | 150 KB | 98.9% |
| home1.png | 6.4 MB | 152 KB | 97.6% |
| about.png | 9.0 MB | 99 KB | 98.9% |
| natural extract.jpg | 5.8 MB | 248 KB | 95.7% |
| research.jpg | 5.3 MB | 216 KB | 95.9% |
| cg.png | 3.3 MB | 96 KB | 97.1% |
| ther-home.png | 2.3 MB | 126 KB | 94.5% |
| doctor trusted.png | 1.8 MB | 90 KB | 95.0% |
| **Total images** | **~47 MB** | **~1.2 MB** | **~97%** |

### Implemented Optimizations

1. **LCP (Largest Contentful Paint)**
   - Hero image preloaded: `<link rel="preload" as="image" href="/images/hero.webp" fetchpriority="high" />`
   - Hero uses `/images/hero.webp` in production (from `public/`), dev fallback to optimized WebP
   - Critical above-the-fold CSS inlined in `index.html`
   - Removed unused THREE.js (~180 KB) and BranchCanvas from Home

2. **Render Blocking**
   - Critical CSS inlined (box-sizing, body, #root)
   - Scripts use `type="module"` (deferred by default)
   - Route-level code splitting: `React.lazy()` + `Suspense` for all routes except Home

3. **Image Optimization**
   - `scripts/compress-images.js`: Sharp converts PNG/JPG → WebP
   - Hero target: <150 KB; others: <100 KB
   - Output: `src/assets/optimized/*.webp` + `public/images/hero.webp` for LCP preload
   - All components import from `optimized/` WebP assets
   - `loading="lazy"` and `decoding="async"` on below-fold images

4. **Vite Build**
   - `manualChunks`: vendor (react, react-dom, react-router-dom), framer, supabase
   - `chunkSizeWarningLimit: 500`
   - `cssCodeSplit: true`

5. **Font**
   - `font-display: swap` in `@font-face` (index.css)

---

## Lighthouse Accessibility Fixes (95+ Score Target)

1. **ARIA-Hidden Focus (Mobile Drawer)**: `inert` when closed; focus trap when open; restore focus on close
2. **Color Contrast**: `text-emerald-300` in admin Sidebar (was emerald-400 on gray-800)
3. **Touch Target (48×48px)**: Carousel dots and nav buttons; focus-visible styles
4. **Heading Structure**: Doctors h1→h2→h3; Footer h4→h2, h5→h3
5. **Identical Links**: "View details" → "View {title} details" (Home, Kits, Doctors)
6. **Unused JS**: Login lazy-loaded in AdminRoute; separate chunk
7. **General**: Global `:focus-visible`; descriptive alt on images; aria-label on icon buttons

---

## Summary of Changes

### 1. Pagination (CRITICAL)
- **All list queries** use Supabase `.range()` with default page size 10
- **Reusable hook**: `usePaginatedFetch(table, columns, options)` in `src/hooks/usePaginatedFetch.js`
- Applied to: Blogs, Products (Kits/Doctors), Users, Orders
- UI: next/previous page, current page state, total count
- Cached per page; prefix-based invalidation (`admin:blogs:`, `admin:orders:`)

### 2. Image Delivery Optimization
- **Helper**: `getOptimizedImageUrl(path, type)` in `src/utils/imageUrl.js`
- Presets: `thumbnail` (200×70), `card` (400×70), `detail` (800×80)
- Supabase render URL: `/storage/v1/render/image/public/...?width=X&quality=Y` (Pro plan)
- Falls back to original URL for non-Supabase URLs

### 3. Cache Improvement (Memory + localStorage + SWR)
- **Memory TTL**: 5 minutes (was 60s)
- **localStorage TTL**: 30 minutes (was 5 min)
- **Stale-while-revalidate**: `getWithSWR(key, fetchFn, onRevalidate)` returns cached immediately, fetches fresh in background, updates cache silently
- Does NOT block UI while revalidating

### 4. Request Dedup + Debounce
- **Coalescing**: `fetchWithCoalescing(key, fetchFn)` prevents duplicate in-flight requests
- **Debounce**: 300ms for UI-triggered fetches (e.g. ProductManagement tab switches via `debounceMs: 300`)

### 5. Partial Updates
- **Helper**: `getChangedFields(original, updated, ignoreKeys)` in `src/utils/partialUpdate.js`
- Blog & Product updates send only changed fields instead of full objects
- Reduces payload size and DB write load

### 6. Storage Optimization
- **Hash-based filenames**: SHA-256 hash used as filename via `uploadWithHash(file, prefix)`
- **Skip upload if exists**: On "already exists" error, returns existing public URL
- **Delete old on update**: `deleteFromStorageByUrl(url)` removes replaced images

### 7. Image Validation
- **Before upload**: `validateImageFile(file)` rejects non-images and files > 10MB
- Runs before compression; output target < 500KB

### 8. Lazy + Async Images (Global)
- **All `<img>` tags** include `loading="lazy"` and `decoding="async"`
- Reduces initial load and improves LCP/CLS

### 9. Cache Invalidation Safety
- All create/update/delete actions call `invalidateCache()` with correct prefix
- Prefix-based: `blogs:list:`, `admin:blogs:`, `admin:orders:`, `products:` etc.

### 10. Database Query Optimization
- **List pages**: Explicit columns (no `*`)
- **Detail pages**: Only required columns

### 11. Request Coalescing
- Applied to all Supabase fetches (blogs, products, orders, profiles)

### 12. Rate Limiting
- **60 requests per minute** max for Supabase fetches
- Blocks for 30 seconds when exceeded
- Protects against spam refresh, bug loops, accidental abuse
- Note: Real DDoS protection requires server-side (Supabase Edge Functions, Cloudflare)

### 5. Security Layer
- **Input sanitization** before Supabase insert/update (Blog & Product forms)
- Strips `<script>`, `on*` handlers, `javascript:`, `data:` URIs
- Max length limits per field (title 500, content 10K, etc.)
- Helps prevent XSS and malformed data injection

### 14. Image Optimization
- **Compression**: WebP format, max 500KB, 1920px max dimension
- **Upload headers**: `cacheControl: 'public, max-age=31536000, immutable'`
- **All `<img>`**: `loading="lazy"` and `decoding="async"`

### 15. CMS State Updates
- Create/Update/Delete: Update local state instead of refetching entire table
- `upsertBlogInList`, `upsertProductInList`, `setOrders`, `setUsers` with optimistic updates

### 16. Storage Cleanup
- Blog Management: "Clean Unused Images" (cross-references blogs + products)
- Product Management: "Clean Up Storage" (cross-references products + blogs)

---

## Performance Impact Summary

| Optimization | Impact |
|-------------|--------|
| **Pagination** | ~60–80% less data per request; faster list loads |
| **Image URLs** | ~40–60% smaller image payloads (card/detail presets) |
| **Cache TTL + SWR** | Near-instant repeat visits; background refresh |
| **Partial updates** | ~50–90% smaller update payloads (only changed fields) |
| **Storage hash** | Avoids duplicate uploads; saves storage & bandwidth |
| **Debounce** | Prevents rapid duplicate fetches on tab/filter changes |
| **Lazy/async images** | Defers off-screen images; better LCP, lower initial bandwidth |
| **Image validation** | Blocks oversized/non-image uploads before processing |

**Estimated overall improvement:**
- **Bandwidth**: 40–60% reduction per session (pagination + image presets + lazy load)
- **Storage**: Fewer duplicates via hash; old images cleaned on update
- **Perceived speed**: Faster list loads, instant cache hits, non-blocking SWR

---

## Bandwidth & Storage Estimates

**Assumptions:**
- Each photo stored: **500 KB** (WebP, compressed)
- Supabase FREE plan: 500 MB database, 1 GB storage, 5 GB bandwidth/month

### Storage

| Scenario | Images | Storage Used |
|----------|--------|--------------|
| 1,000 images | 1,000 | 500 MB |
| 5,000 images | 5,000 | 2.5 GB (exceeds free) |
| 20,000 images | 20,000 | 10 GB |

**Supabase FREE plan limit: 1 GB storage.**  
With 500 KB per image: **~2,000 images** fit within free tier.

### Bandwidth (Monthly)

**Per visitor (typical session):**
- 1 DB query (blogs list): ~2 KB
- 1 DB query (products/kits): ~5 KB  
- 4–6 product images (lazy-loaded): ~2–3 MB
- Total: ~3 MB per visitor

| Monthly Visitors | Bandwidth (approx) | Supabase FREE (5 GB) |
|------------------|-------------------|----------------------|
| 1,000 | ~3 GB | ✅ |
| 5,000 | ~15 GB | ❌ |
| 10,000 | ~30 GB | ❌ |
| 30,000 | ~90 GB | ❌ |

**With optimizations (caching, lazy loading, WebP):**
- Repeat visitors: cached data, fewer DB calls
- Images: lazy load + long cache = lower effective bandwidth
- **Realistic:** 5,000–8,000 monthly visitors may stay within 5 GB if cache hit rate is high

### Recommended Limits (Supabase FREE)

| Metric | Limit | Safe Target |
|--------|-------|-------------|
| Stored images | 1 GB | ~1,500–2,000 images (500 KB each) |
| Monthly visitors | 5 GB bandwidth | ~1,500–2,000 visitors |
| Database | 500 MB | Fine for typical CMS data |

### Scaling

- **Pro plan**: 8 GB storage, 250 GB bandwidth
- **Images**: Use CDN (e.g. Cloudflare) in front of Supabase storage
- **Database**: Keep list queries lean; avoid `select('*')`
