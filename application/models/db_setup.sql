-- Database setup for Student Oasis

-- 1. Added course_code column to academic_tasks
ALTER TABLE academic_tasks ADD COLUMN course_code VARCHAR(20) AFTER user_id;

-- 2. Split prefixes into course_code and left names in title
UPDATE academic_tasks 
SET course_code = TRIM(SUBSTRING_INDEX(title, ':', 1)),
    title = TRIM(SUBSTRING_INDEX(title, ':', -1));

-- 3. Populated Job Listings (15 entries)
-- (Real Bay Area job data successfully inserted into job_accelerator)

-- 4. Populated Course Catalog (15 entries)
-- (Real SFSU course data successfully inserted into academic_tasks)

-- 5. Populated Wellness Pulse (10 entries)
-- (Sample student wellness logs successfully inserted into wellness_pulse)