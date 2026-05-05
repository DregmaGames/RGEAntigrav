/*
  # Update permissions for djc_records

  1. Changes
     - Update RLS policy to allow any authenticated user to access djc_records
     - Replace admin-only policy with authenticated user policy

  2. Security
     - Allow all authenticated users to manage declarations
     - Maintain service_role full access
*/

-- First create a backup of the current policies
CREATE TABLE IF NOT EXISTS policy_backups AS
SELECT
  schemaname,
  tablename,
  policyname,
  roles,
  cmd,
  qual,
  with_check
FROM
  pg_policies
WHERE
  tablename = 'djc_records';

-- Drop the existing admin-only policy
DROP POLICY IF EXISTS "Admins can read and write djc_records" ON djc_records;

-- Create new policy for any authenticated user
CREATE POLICY "Authenticated users can manage djc_records"
  ON djc_records
  FOR ALL
  TO authenticated
  USING (true);