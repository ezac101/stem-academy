INSERT OR IGNORE INTO sessions (id, label, is_current) VALUES ('ses_2024_2025', '2024/2025', 1);

INSERT OR IGNORE INTO terms (id, session_id, name, next_term_begins, times_opened) VALUES
  ('term_2024_1', 'ses_2024_2025', 'First', '', 0),
  ('term_2024_2', 'ses_2024_2025', 'Second', '20TH APRIL 2025', 122),
  ('term_2024_3', 'ses_2024_2025', 'Third', '', 0);

INSERT OR IGNORE INTO class_groups (id, label) VALUES ('grades', 'Grades');
INSERT OR IGNORE INTO class_groups (id, label) VALUES ('preparatory', 'Preparatory');

INSERT OR IGNORE INTO classes (id, group_id, name, sort_order) VALUES
  ('cls_g1', 'grades', 'GRADE 1', 1),
  ('cls_g2', 'grades', 'GRADE 2', 2),
  ('cls_g3', 'grades', 'GRADE 3', 3),
  ('cls_g4', 'grades', 'GRADE 4', 4),
  ('cls_g5', 'grades', 'GRADE 5', 5),
  ('cls_p1', 'preparatory', 'PREP 1', 11),
  ('cls_p2', 'preparatory', 'PREP 2', 12),
  ('cls_p3', 'preparatory', 'PREP 3', 13);

INSERT OR IGNORE INTO subjects (id, group_id, name, sort_order) VALUES
  ('g_0_basic_science', 'grades', 'Basic Science', 1),
  ('g_1_computer', 'grades', 'Computer', 2),
  ('g_2_creative_art', 'grades', 'Creative Art', 3),
  ('g_3_english_language', 'grades', 'English Language', 4),
  ('g_4_islamic_studies', 'grades', 'Islamic Studies', 5),
  ('g_5_literature_in_english', 'grades', 'Literature In English', 6),
  ('g_6_mathematics', 'grades', 'Mathematics', 7),
  ('g_7_quantitative_reasoning', 'grades', 'Quantitative Reasoning', 8),
  ('g_8_qur_an', 'grades', 'Qur''an', 9),
  ('g_9_phonics', 'grades', 'Phonics', 10),
  ('g_10_verbal_reasoning', 'grades', 'Verbal Reasoning', 11),
  ('g_11_home_economics', 'grades', 'Home Economics', 12),
  ('g_12_basic_english', 'grades', 'Basic English', 13),
  ('g_13_r_n_v', 'grades', 'R.N.V', 14),
  ('g_14_writing_skills', 'grades', 'Writing Skills', 15);

INSERT OR IGNORE INTO subjects (id, group_id, name, sort_order) VALUES
  ('p_0_qur_an', 'preparatory', 'Qur''an', 1),
  ('p_1_arabic', 'preparatory', 'العربية', 2),
  ('p_2_identifications_of_letter_alphabets', 'preparatory', 'Identifications of Letter/Alphabets', 3),
  ('p_3_colouring_art', 'preparatory', 'Colouring/Art', 4),
  ('p_4_verbal_skills', 'preparatory', 'Verbal Skills', 5),
  ('p_5_quantitative_skills', 'preparatory', 'Quantitative Skills', 6),
  ('p_6_social_studies', 'preparatory', 'Social Studies', 7),
  ('p_7_manner', 'preparatory', 'Manner', 8),
  ('p_8_identification_of_numbers', 'preparatory', 'Identification of Numbers', 9),
  ('p_9_health_habit', 'preparatory', 'Health Habit', 10),
  ('p_10_nursery_science', 'preparatory', 'Nursery Science', 11),
  ('p_11_rhymes', 'preparatory', 'Rhymes', 12),
  ('p_12_phonics', 'preparatory', 'Phonics', 13),
  ('p_13_writing', 'preparatory', 'Writing', 14);

INSERT OR IGNORE INTO school_settings (id, name, footer_year, current_session_id, current_term_id)
VALUES (1, 'STEM ACADEMY JOS', '1445 [2024]', 'ses_2024_2025', 'term_2024_2');
