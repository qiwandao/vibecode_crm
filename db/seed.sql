-- PromptQuest Seed Data
-- Sample data for development and testing

-- Insert sample users
INSERT INTO users (id, email, password_hash, nickname, points, role, status) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@promptquest.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/9yQK.2O', 'AdminUser', 1000, 'admin', 'active'),
('550e8400-e29b-41d4-a716-446655440002', 'user1@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/9yQK.2O', 'PromptMaster', 850, 'user', 'active'),
('550e8400-e29b-41d4-a716-446655440003', 'user2@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/9yQK.2O', 'AIWizard', 720, 'user', 'active'),
('550e8400-e29b-41d4-a716-446655440004', 'user3@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/9yQK.2O', 'CodeGenius', 650, 'user', 'active');

-- Insert sample tasks
INSERT INTO tasks (id, title, description, difficulty, points_reward, created_by) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'Write a Creative Story Prompt', 'Create a prompt that will generate an engaging short story about a time traveler who discovers they can only travel to the past.', 'beginner', 25, '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440002', 'Code Generation Challenge', 'Write a prompt to generate clean, efficient Python code for a sorting algorithm with detailed comments.', 'intermediate', 50, '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440003', 'Advanced Reasoning Prompt', 'Create a complex reasoning prompt that challenges an AI to solve a multi-step logic puzzle involving probability and deduction.', 'advanced', 100, '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440004', 'Poetry Writing Prompt', 'Design a prompt that generates beautiful, structured poetry with specific themes and rhyme schemes.', 'intermediate', 40, '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440005', 'Data Analysis Prompt', 'Create a prompt that helps an AI analyze complex datasets and provide meaningful insights.', 'advanced', 75, '550e8400-e29b-41d4-a716-446655440001');

-- Insert sample titles
INSERT INTO titles (id, name, description, min_points, max_points, icon, color) VALUES
('770e8400-e29b-41d4-a716-446655440001', 'Novice', 'Just starting your prompt engineering journey', 0, 99, '🌱', '#10B981'),
('770e8400-e29b-41d4-a716-446655440002', 'Apprentice', 'Learning the basics of effective prompting', 100, 299, '📚', '#3B82F6'),
('770e8400-e29b-41d4-a716-446655440003', 'Practitioner', 'Developing solid prompt engineering skills', 300, 599, '⚡', '#F59E0B'),
('770e8400-e29b-41d4-a716-446655440004', 'Expert', 'Mastering advanced prompt techniques', 600, 999, '🎯', '#8B5CF6'),
('770e8400-e29b-41d4-a716-446655440005', 'Master', 'Prompt engineering virtuoso', 1000, NULL, '👑', '#EF4444');

-- Insert sample submissions
INSERT INTO submissions (id, user_id, task_id, prompt_text, ai_output, score, points_awarded, status) VALUES
('880e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 'Write a compelling short story about a time traveler who discovers they can only travel to the past, not the future. The story should explore themes of regret, second chances, and the butterfly effect. Include vivid descriptions and emotional depth.', 'Excellent prompt! Your story concept is compelling and well-structured. The themes you''ve chosen create rich narrative potential. Consider adding more specific character details and plot constraints to guide the AI more effectively.', 88, 22, 'completed'),
('880e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440002', 'Generate a Python function that implements quicksort algorithm with detailed comments explaining each step, including time complexity analysis and edge case handling.', 'Good technical prompt! You''ve specified the algorithm and requested detailed documentation. To improve, consider specifying the input/output format and adding examples of expected behavior.', 82, 41, 'completed'),
('880e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440003', 'Solve this logic puzzle: A detective must determine which of three suspects committed a crime. Each suspect gives contradictory statements, and the detective knows that exactly one is telling the truth. Create a step-by-step reasoning process.', 'Solid reasoning prompt! You''ve set up a clear problem structure. To enhance it, consider providing more specific constraints about the statements and adding hints about logical deduction techniques.', 76, 76, 'completed');

-- Assign titles to users based on their points
INSERT INTO user_titles (user_id, title_id) VALUES
('550e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440005'), -- AdminUser -> Master
('550e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440004'), -- PromptMaster -> Expert
('550e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440003'), -- AIWizard -> Practitioner
('550e8400-e29b-41d4-a716-446655440004', '770e8400-e29b-41d4-a716-446655440003'); -- CodeGenius -> Practitioner
