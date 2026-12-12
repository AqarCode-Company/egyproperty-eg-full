INSERT INTO developers (slug, name_en, name_ar, founded_year, headquarters_en, headquarters_ar, summary_en, summary_ar, delivered_units, active_projects_count, land_bank_million_sqm, cover_image)
VALUES
  ('emaar-misr', 'Emaar Misr', 'إعمار مصر', 2005, 'Uptown Cairo, Cairo', 'أب تاون كايرو، القاهرة', 'Landmark integrated communities across New Cairo and North Coast.', 'مطور معماري لمشروعات ميفيدا ومراسي وأب تاون كايرو.', 26800, 8, 18.20, '/assets/hero_cairo_residence.jpg'),
  ('sodic', 'SODIC', 'سوديك', 1996, 'Sheikh Zayed, Giza', 'الشيخ زايد، الجيزة', 'Design-led urban communities prioritizing walkability and green spaces.', 'مجتمعات عمرانية تعتمد على التصميم المعاصر والمساحات الخضراء.', 21400, 11, 16.00, '/assets/villa_new_cairo.jpg')
ON CONFLICT (slug) DO NOTHING;
