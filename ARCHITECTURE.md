# TrustFlow Architecture

> **A Micro-SaaS Testimonial Collection Platform**
> 
> Built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Shadcn UI, and Supabase

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Database Schema](#database-schema)
3. [Embed Widget Strategy](#embed-widget-strategy)
4. [API Architecture](#api-architecture)
5. [Authentication & Authorization](#authentication--authorization)
6. [Implementation Roadmap](#implementation-roadmap)

---

## System Overview

### Core Components

**TrustFlow** consists of three primary user-facing components:

1. **Manager Dashboard** - Authenticated area for space management and testimonial moderation
2. **Submission Page** - Public form at `/submit/[space-id]` for collecting testimonials
3. **Embed Widget** - JavaScript snippet that displays approved testimonials on external websites

### Technology Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Shadcn UI
- **Backend/Database**: Supabase (PostgreSQL + Auth)
- **Hosting**: Vercel (recommended for Next.js optimization)

---

## Database Schema

### Tables

#### 1. `users` (Managed by Supabase Auth)

Supabase Auth handles user management. We'll reference `auth.users.id` in our custom tables.

#### 2. `spaces`

A "Space" represents a testimonial collection point (e.g., for a specific product or service).

```sql
CREATE TABLE spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  logo_url TEXT,
  brand_color VARCHAR(7) DEFAULT '#3B82F6', -- Hex color for widget theming
  
  -- Widget customization
  widget_title VARCHAR(255) DEFAULT 'What our customers say',
  widget_layout VARCHAR(20) DEFAULT 'grid', -- 'grid', 'carousel', 'masonry'
  max_testimonials_display INTEGER DEFAULT 12,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Indexes
  CONSTRAINT spaces_slug_check CHECK (slug ~ '^[a-z0-9-]+$')
);

CREATE INDEX idx_spaces_user_id ON spaces(user_id);
CREATE INDEX idx_spaces_slug ON spaces(slug);
```

#### 3. `testimonials`

Stores individual testimonials submitted by end-users.

```sql
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  
  -- Testimonial content
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255), -- Optional, for follow-up
  author_avatar_url TEXT,
  author_title VARCHAR(255), -- e.g., "CEO at Company"
  author_company VARCHAR(255),
  
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  
  -- Moderation
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  moderated_at TIMESTAMPTZ,
  moderated_by UUID REFERENCES auth.users(id),
  
  -- Metadata
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET, -- For spam prevention
  user_agent TEXT,
  
  -- Display order (for manual sorting)
  display_order INTEGER DEFAULT 0
);

CREATE INDEX idx_testimonials_space_id ON testimonials(space_id);
CREATE INDEX idx_testimonials_status ON testimonials(status);
CREATE INDEX idx_testimonials_space_status ON testimonials(space_id, status);
```

#### 4. `embed_analytics` (Optional - Future Enhancement)

Track widget impressions and interactions.

```sql
CREATE TABLE embed_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL, -- 'impression', 'click', 'expand'
  referrer_url TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analytics_space_id ON embed_analytics(space_id);
CREATE INDEX idx_analytics_recorded_at ON embed_analytics(recorded_at);
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Spaces: Users can only manage their own spaces
CREATE POLICY "Users can view own spaces"
  ON spaces FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own spaces"
  ON spaces FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own spaces"
  ON spaces FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own spaces"
  ON spaces FOR DELETE
  USING (auth.uid() = user_id);

-- Testimonials: Users can manage testimonials for their spaces
CREATE POLICY "Users can view testimonials for their spaces"
  ON testimonials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM spaces
      WHERE spaces.id = testimonials.space_id
      AND spaces.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can submit testimonials"
  ON testimonials FOR INSERT
  WITH CHECK (true); -- Public submission

CREATE POLICY "Users can update testimonials for their spaces"
  ON testimonials FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM spaces
      WHERE spaces.id = testimonials.space_id
      AND spaces.user_id = auth.uid()
    )
  );

-- Public read access for approved testimonials (for widget)
CREATE POLICY "Public can view approved testimonials"
  ON testimonials FOR SELECT
  USING (status = 'approved');
```

---

## Embed Widget Strategy

### The Challenge

The embed widget must:
1. Load on external domains (CORS considerations)
2. Display approved testimonials securely
3. Be lightweight and performant
4. Support customization (theming, layout)
5. Avoid conflicts with host site's CSS/JS

### Solution: Script Injection with Shadow DOM

**Approach**: Provide a `<script>` tag that dynamically creates an iframe or Shadow DOM container.

#### Why Script Injection Over Direct Iframe?

| Aspect | Script Injection | Direct Iframe |
|--------|------------------|---------------|
| **Flexibility** | Can dynamically size, use Shadow DOM | Fixed size, less flexible |
| **Styling** | Isolated via Shadow DOM | Fully isolated but harder to customize |
| **Performance** | Single request, lazy loading possible | Separate document load |
| **User Experience** | Seamless integration | Visible iframe borders |

**Recommended: Script Injection + Shadow DOM**

### Technical Implementation

#### Step 1: The Embed Code

Users copy this snippet into their website:

```html
<div id="trustflow-widget" data-space-id="your-space-slug"></div>
<script src="https://trustflow.app/widget.js" defer></script>
```

#### Step 2: The Widget Script (`public/widget.js`)

```javascript
(function() {
  'use strict';
  
  // Find all widget containers
  const containers = document.querySelectorAll('[id^="trustflow-widget"]');
  
  containers.forEach(container => {
    const spaceId = container.getAttribute('data-space-id');
    if (!spaceId) return;
    
    // Create Shadow DOM for CSS isolation
    const shadow = container.attachShadow({ mode: 'open' });
    
    // Create container
    const wrapper = document.createElement('div');
    wrapper.className = 'trustflow-container';
    
    // Inject styles (scoped to Shadow DOM)
    const style = document.createElement('style');
    style.textContent = `
      .trustflow-container {
        font-family: system-ui, -apple-system, sans-serif;
        /* Base styles */
      }
      /* Additional widget styles */
    `;
    
    shadow.appendChild(style);
    shadow.appendChild(wrapper);
    
    // Fetch testimonials from API
    fetch(`https://trustflow.app/api/widget/${spaceId}`)
      .then(res => res.json())
      .then(data => {
        renderTestimonials(wrapper, data);
      })
      .catch(err => {
        console.error('TrustFlow widget error:', err);
      });
  });
  
  function renderTestimonials(container, data) {
    // Render logic based on layout preference
    const { testimonials, config } = data;
    
    // Build HTML structure
    const html = testimonials.map(t => `
      <div class="testimonial-card">
        <div class="rating">${'★'.repeat(t.rating)}</div>
        <p class="content">${escapeHtml(t.content)}</p>
        <div class="author">
          ${t.author_avatar_url ? `<img src="${t.author_avatar_url}" alt="${t.author_name}">` : ''}
          <span>${escapeHtml(t.author_name)}</span>
        </div>
      </div>
    `).join('');
    
    container.innerHTML = html;
  }
  
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
})();
```

#### Step 3: Widget API Endpoint

**Route**: `/api/widget/[spaceSlug]/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: Request,
  { params }: { params: { spaceSlug: string } }
) {
  const supabase = createClient();
  
  // Fetch space configuration
  const { data: space } = await supabase
    .from('spaces')
    .select('id, widget_title, widget_layout, brand_color, max_testimonials_display')
    .eq('slug', params.spaceSlug)
    .single();
  
  if (!space) {
    return NextResponse.json({ error: 'Space not found' }, { status: 404 });
  }
  
  // Fetch approved testimonials
  const { data: testimonials } = await supabase
    .from('testimonials')
    .select('id, author_name, author_avatar_url, author_title, rating, content')
    .eq('space_id', space.id)
    .eq('status', 'approved')
    .order('display_order', { ascending: false })
    .limit(space.max_testimonials_display);
  
  // Set CORS headers
  const response = NextResponse.json({
    config: {
      title: space.widget_title,
      layout: space.widget_layout,
      brandColor: space.brand_color,
    },
    testimonials: testimonials || [],
  });
  
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET');
  response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  
  return response;
}
```

### CORS Handling

- **Widget Script**: Served from `/public/widget.js` with permissive CORS
- **API Endpoint**: Returns `Access-Control-Allow-Origin: *` for public data
- **Security**: Only approved testimonials are exposed; no sensitive data

### Alternative: Iframe Approach (Fallback)

If Shadow DOM compatibility is a concern:

```html
<iframe 
  src="https://trustflow.app/embed/your-space-slug" 
  width="100%" 
  height="600" 
  frameborder="0"
  style="border: none;">
</iframe>
```

**Pros**: Maximum isolation, works everywhere  
**Cons**: Less flexible sizing, visible boundaries

---

## API Architecture

### Route Structure

```
app/
├── api/
│   ├── spaces/
│   │   ├── route.ts              # GET (list), POST (create)
│   │   └── [id]/
│   │       ├── route.ts          # GET, PATCH, DELETE
│   │       └── testimonials/
│   │           └── route.ts      # GET testimonials for space
│   ├── testimonials/
│   │   ├── route.ts              # POST (public submission)
│   │   └── [id]/
│   │       └── route.ts          # PATCH (approve/reject), DELETE
│   └── widget/
│       └── [spaceSlug]/
│           └── route.ts          # GET (public, CORS-enabled)
├── submit/
│   └── [spaceSlug]/
│       └── page.tsx              # Public submission form
├── dashboard/
│   ├── page.tsx                  # Dashboard home
│   ├── spaces/
│   │   ├── page.tsx              # List spaces
│   │   ├── new/
│   │   │   └── page.tsx          # Create space
│   │   └── [id]/
│   │       ├── page.tsx          # Manage space
│   │       └── testimonials/
│   │           └── page.tsx      # Moderate testimonials
│   └── settings/
│       └── page.tsx              # User settings
└── (auth)/
    ├── login/
    │   └── page.tsx
    └── signup/
        └── page.tsx
```

### Key API Endpoints

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/spaces` | GET | ✅ | List user's spaces |
| `/api/spaces` | POST | ✅ | Create new space |
| `/api/spaces/[id]` | PATCH | ✅ | Update space settings |
| `/api/testimonials` | POST | ❌ | Submit testimonial (public) |
| `/api/testimonials/[id]` | PATCH | ✅ | Approve/reject testimonial |
| `/api/widget/[slug]` | GET | ❌ | Fetch approved testimonials (CORS) |

---

## Authentication & Authorization

### Supabase Auth Integration

**Setup**: Use `@supabase/ssr` for Next.js App Router

```typescript
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createClient() {
  const cookieStore = cookies();
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
}
```

### Middleware Protection

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );
  
  const { data: { user } } = await supabase.auth.getUser();
  
  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith('/dashboard') && !user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  return response;
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
```

---

## Implementation Roadmap

### Phase 1: Foundation (Week 1)

#### 1.1 Project Setup
- [ ] Initialize Next.js 15 project with TypeScript
- [ ] Install dependencies: `tailwindcss`, `@supabase/ssr`, `shadcn-ui`
- [ ] Configure Tailwind CSS and Shadcn UI
- [ ] Set up environment variables

```bash
npx create-next-app@latest trustflow --typescript --tailwind --app
cd trustflow
npx shadcn-ui@latest init
```

#### 1.2 Supabase Configuration
- [ ] Create Supabase project
- [ ] Run database migrations (create tables)
- [ ] Configure RLS policies
- [ ] Set up Supabase Auth (email/password, OAuth providers)
- [ ] Test database connection

#### 1.3 Authentication Flow
- [ ] Create login/signup pages
- [ ] Implement Supabase Auth integration
- [ ] Set up middleware for route protection
- [ ] Create auth context/hooks for client components

---

### Phase 2: Manager Dashboard (Week 2)

#### 2.1 Space Management
- [ ] **Dashboard Home** (`/dashboard`)
  - Display list of user's spaces
  - Quick stats (total testimonials, pending reviews)
  
- [ ] **Create Space** (`/dashboard/spaces/new`)
  - Form with name, slug, description
  - Logo upload (Supabase Storage)
  - Brand color picker
  
- [ ] **Space Settings** (`/dashboard/spaces/[id]`)
  - Edit space details
  - Widget customization (title, layout, max display)
  - **Embed code generator** (copy-to-clipboard)

#### 2.2 Testimonial Moderation
- [ ] **Testimonials List** (`/dashboard/spaces/[id]/testimonials`)
  - Table/grid view with filters (pending, approved, rejected)
  - Approve/reject actions
  - Bulk actions
  - Search and sort functionality

#### 2.3 UI Components (Shadcn)
- [ ] Install required Shadcn components:
  - `button`, `card`, `form`, `input`, `label`
  - `table`, `dialog`, `dropdown-menu`, `badge`
  - `toast` (for notifications)
  - `select`, `textarea`, `switch`

---

### Phase 3: Submission Page (Week 3)

#### 3.1 Public Form
- [ ] **Submission Page** (`/submit/[spaceSlug]`)
  - Fetch space details (name, logo, brand color)
  - Form fields:
    - Star rating (1-5, interactive)
    - Name (required)
    - Email (optional)
    - Title/Company (optional)
    - Testimonial text (required, with character limit)
  - Form validation (client + server)
  - Success/error states

#### 3.2 API Implementation
- [ ] **POST `/api/testimonials`**
  - Validate space exists
  - Rate limiting (prevent spam)
  - Store IP address and user agent
  - Send confirmation email (optional)
  - Return success response

#### 3.3 Design
- [ ] Premium, clean design matching space branding
- [ ] Responsive layout (mobile-first)
- [ ] Loading states and animations
- [ ] Thank you page after submission

---

### Phase 4: Embed Widget (Week 4)

#### 4.1 Widget Script Development
- [ ] Create `public/widget.js`
  - Shadow DOM implementation
  - Fetch testimonials from API
  - Render based on layout preference (grid, carousel, masonry)
  - Responsive design
  - Error handling

#### 4.2 Widget API
- [ ] **GET `/api/widget/[spaceSlug]`**
  - Fetch space configuration
  - Fetch approved testimonials (with limit)
  - Set CORS headers
  - Implement caching (CDN-friendly)

#### 4.3 Widget Layouts
- [ ] **Grid Layout** - Responsive card grid
- [ ] **Carousel Layout** - Auto-rotating slider
- [ ] **Masonry Layout** - Pinterest-style (optional)

#### 4.4 Widget Customization
- [ ] Dynamic theming (brand color injection)
- [ ] Font loading (system fonts for performance)
- [ ] Dark mode support (optional)
- [ ] Animation options

#### 4.5 Testing
- [ ] Test on various websites (WordPress, Shopify, custom sites)
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsiveness
- [ ] Performance optimization (lazy loading, minification)

---

### Phase 5: Polish & Launch (Week 5)

#### 5.1 Performance Optimization
- [ ] Implement Next.js caching strategies
- [ ] Optimize images (next/image)
- [ ] Minify widget.js
- [ ] Set up CDN for widget script (Vercel Edge)
- [ ] Database query optimization (indexes)

#### 5.2 Security Hardening
- [ ] Rate limiting on submission endpoint
- [ ] Input sanitization (XSS prevention)
- [ ] CSRF protection
- [ ] Review RLS policies
- [ ] Environment variable security audit

#### 5.3 User Experience
- [ ] Onboarding flow for new users
- [ ] Empty states (no spaces, no testimonials)
- [ ] Loading skeletons
- [ ] Error boundaries
- [ ] Accessibility audit (WCAG 2.1)

#### 5.4 Documentation
- [ ] User guide (how to create space, embed widget)
- [ ] API documentation
- [ ] Widget customization guide
- [ ] Troubleshooting FAQ

#### 5.5 Deployment
- [ ] Deploy to Vercel
- [ ] Configure custom domain
- [ ] Set up monitoring (Vercel Analytics, Sentry)
- [ ] SSL/TLS configuration
- [ ] Backup strategy for database

---

### Phase 6: Future Enhancements (Post-Launch)

#### 6.1 Advanced Features
- [ ] **Video Testimonials** - Upload and display video reviews
- [ ] **Import from Social Media** - Pull reviews from Twitter, LinkedIn
- [ ] **Email Collection Campaigns** - Send automated testimonial requests
- [ ] **Analytics Dashboard** - Track widget impressions, clicks
- [ ] **A/B Testing** - Test different widget layouts

#### 6.2 Integrations
- [ ] Zapier integration
- [ ] Slack notifications for new testimonials
- [ ] Export to CSV/JSON
- [ ] WordPress plugin
- [ ] Shopify app

#### 6.3 Monetization
- [ ] Free tier (1 space, 10 testimonials)
- [ ] Pro tier (unlimited spaces, custom branding)
- [ ] Stripe integration for subscriptions
- [ ] Usage-based billing

---

## Technical Considerations

### Performance Targets

- **Widget Load Time**: < 500ms (first paint)
- **API Response Time**: < 200ms (p95)
- **Dashboard Load**: < 2s (LCP)
- **Widget Size**: < 15KB (gzipped)

### Scalability

- **Database**: Supabase handles up to 500GB (free tier: 500MB)
- **CDN**: Vercel Edge Network for global widget delivery
- **Caching**: 
  - Widget API: 5 minutes (stale-while-revalidate)
  - Static assets: 1 year
  - Dashboard: No cache (dynamic)

### Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Shadow DOM**: Supported in all modern browsers
- **Fallback**: Provide iframe option for legacy browsers

### Security Best Practices

1. **Input Validation**: Sanitize all user inputs (testimonial content, names)
2. **Rate Limiting**: Max 5 submissions per IP per hour
3. **CORS**: Whitelist origins for sensitive endpoints
4. **RLS**: Enforce database-level security
5. **Secrets Management**: Use environment variables, never commit keys

---

## Conclusion

This architecture provides a **scalable, secure, and performant** foundation for TrustFlow. The Shadow DOM-based widget approach offers the best balance of flexibility, performance, and user experience while avoiding CORS complications.

### Next Steps

1. Review and approve this architecture
2. Set up development environment
3. Begin Phase 1 implementation
4. Iterate based on user feedback

**Estimated Timeline**: 5-6 weeks for MVP launch

---

*Document Version: 1.0*  
*Last Updated: 2025-11-21*
