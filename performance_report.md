# Project Performance Audit Report

This report summarizes the findings of a comprehensive speed and performance audit conducted on the Laravel + React codebase.

## 📊 Summary of Findings

Overall, the project is well-structured and uses modern tools, but there are significant "low-hanging fruit" optimizations that can drastically improve the user experience and reduce infrastructure costs.

### 🔴 High Priority Bottlenecks

1.  **Missing Database Indexes**: The `properties`, `property_inquiries`, and `property_viewings` tables are missing indexes on frequently searched and joined columns (e.g., `status`, `user_id`, `city`).
2.  **Redundant Network Calls**: Although `@tanstack/react-query` is installed, most custom hooks (`useDashboardData`, `useProperties`) use `useEffect` + `axios` directly, causing a full data refetch every time a user navigates or a component remounts.
3.  **Lack of Backend Caching**: High-traffic dashboard KPIs and aggregated stats are calculated from scratch on every request. This will scale poorly as the database grows.
4.  **Slow Queries**: The use of `inRandomOrder()` for property recommendations in `RealEstateDashboardController` is expensive on large datasets.

---

## 🛠 Detailed Backend Audit

### 1. Database & Queries
*   **Recommendation**: Add indexes to foreign keys and status columns.
*   **Status**: Partial. `job_listings` and `job_applications` are indexed, but Real Estate tables are not.

### 2. Caching Strategy
*   **Observation**: No usage of `Cache::remember` was found in `DashboardController` or `RealEstateDashboardController`.
*   **Impact**: Every dashboard view triggers multiple `COUNT(*)` queries on active jobs, properties, and bookings.

### 3. Efficiency
*   **Issue**: `RecruitmentDashboardController@employerStats` calculates trends in a sub-optimal way.
*   **Issue**: `inRandomOrder()` in Real Estate recommendations should be replaced with a more efficient "seeded random" or cached recommendation engine.

---

## 🌐 Detailed Frontend Audit

### 1. Data Fetching
*   **Issue**: `useDashboardData.ts` and `useProperties.ts` bypass the React Query cache.
*   **Solution**: Refactor custom hooks to use `useQuery`. This will enable background refetching and near-instant navigation between views.

### 2. Asset Optimization
*   **Observation**: `App.tsx` correctly implements route-based code splitting using `lazy` and `Suspense`.
*   **Observation**: `Vite` config is basic. No manual chunking for large vendors (`recharts`, `framer-motion`).

### 3. Rendering Performance
*   **Observation**: Most lists are paginated, which is good.
*   **Risk**: Complex property cards with multiple hover effects and animations (`framer-motion`) may cause frame drops on low-end mobile devices if many are rendered at once.

---

## 🚀 Optimization Roadmap

### Phase 1: Immediate Wins
*   [ ] Create a migration to index Real Estate tables.
*   [ ] Implement 5-minute caching for Admin/User dashboard KPIs.
*   [ ] Add `staleTime` and `cacheTime` to existing React Query hooks (like `useSettings`).

### Phase 2: Refactoring
*   [ ] Migrate `useDashboardData` and `useProperties` to TanStack Query.
*   [ ] Replace `inRandomOrder()` with a better recommendation strategy.
*   [ ] Optimize `Vite` build for better vendor chunking.

### Phase 3: Advanced
*   [ ] Implement WebSockets (Reverb) for real-time notification count updates to avoid polling.
*   [ ] Use an image CDN or Laravel Media Library's responsive images for property thumbnails.
