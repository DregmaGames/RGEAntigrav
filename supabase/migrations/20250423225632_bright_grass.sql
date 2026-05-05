/*
  # Update admin checking mechanism to use authentication

  1. Changes
     - This migration doesn't create any new database objects
     - It serves as documentation for the change in admin checking logic
     - Admin status is now determined using Supabase authentication metadata instead of the admins table

  2. Notes
     - The admins table will be kept for backward compatibility until it can be safely removed
     - New admin users should be managed through Supabase authentication dashboard by setting app_metadata.is_admin = true
     - Alternatively, specific email addresses can be designated as admin emails in the application code
*/

-- This is a documentation migration, no actual SQL changes