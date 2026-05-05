/*
  # Remove assessment_procedure field from djc_records table

  1. Changes
    - Remove the 'assessment_procedure' column from the 'djc_records' table
  
  2. Background
    - This field is no longer required in the application
    - Removing to simplify the data model and form interface
*/

-- First create a backup of the current structure
CREATE TABLE IF NOT EXISTS djc_records_backup AS
SELECT * FROM djc_records;

-- Remove the column from the table
ALTER TABLE djc_records DROP COLUMN IF EXISTS assessment_procedure;