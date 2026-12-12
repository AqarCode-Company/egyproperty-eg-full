# PostgreSQL Database Schema

- **`developers`**: Master real estate developers (`id`, `slug`, localized `name_en`/`name_ar`, `land_bank_million_sqm`).
- **`projects`**: Master developments linked via `developer_id` (`starting_price_egp`, `delivery_year`, `construction_progress`).
- **`properties`**: Individual units linked via `project_id` with composite index `idx_properties_filter(district, status, type)`.
- **`leads`**: Buyer inquiries linked optionally to `property_id` and `project_id`, indexed by `(status, created_at DESC)`.
