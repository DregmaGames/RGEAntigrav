-- First create a backup of the current structure
CREATE TABLE IF NOT EXISTS djc_records_backup AS
SELECT * FROM djc_records;

-- Remove the column from the table
ALTER TABLE djc_records DROP COLUMN IF EXISTS assessment_procedure;