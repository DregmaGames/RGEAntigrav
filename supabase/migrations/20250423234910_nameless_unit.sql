/*
  # Create djc_records table

  1. New Tables
    - `djc_records` - Stores declaraciones juradas data
      - `id` (uuid, primary key)
      - `created_at` (timestamp with time zone)
      - `djc_id` (text)
      - `business_name` (text)
      - `cuit_number` (text)
      - `trade_name` (text)
      - `legal_address` (text)
      - `plant_address` (text)
      - `phone_number` (text)
      - `email` (text)
      - `rep_name` (text)
      - `rep_address` (text)
      - `rep_cuit` (text)
      - `product_info` (text)
      - `product_code` (text)
      - `manufacturer` (text)
      - `product_id` (text)
      - `regulations` (text)
      - `standards` (text)
      - `assessment_procedure` (text)
      - `assessment_reference` (text)
      - `intervening_oec` (text)
      - `declaration_link` (text)
  
  2. Security
    - Enable RLS on `djc_records` table
    - Add policies for admin access
*/

CREATE TABLE IF NOT EXISTS djc_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  
  -- Identification Section
  djc_id text NOT NULL,
  business_name text NOT NULL,
  cuit_number text NOT NULL,
  trade_name text NOT NULL,
  legal_address text NOT NULL,
  plant_address text NOT NULL,
  phone_number text NOT NULL,
  email text NOT NULL,
  
  -- Representative Information
  rep_name text NOT NULL,
  rep_address text NOT NULL,
  rep_cuit text NOT NULL,
  
  -- Product Details
  product_info text NOT NULL,
  product_code text NOT NULL,
  manufacturer text NOT NULL,
  product_id text NOT NULL,
  
  -- Regulations and Conformity
  regulations text NOT NULL,
  standards text NOT NULL,
  assessment_procedure text NOT NULL,
  assessment_reference text,
  intervening_oec text,
  declaration_link text
);

-- Enable Row Level Security
ALTER TABLE djc_records ENABLE ROW LEVEL SECURITY;

-- Define access policies
CREATE POLICY "Admins can read and write djc_records"
  ON djc_records
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.user_id = auth.uid()
    )
  );

-- Service role can access all records
CREATE POLICY "Service role can manage djc_records"
  ON djc_records
  FOR ALL
  TO service_role
  USING (true);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_djc_records_djc_id ON djc_records(djc_id);
CREATE INDEX IF NOT EXISTS idx_djc_records_created_at ON djc_records(created_at);