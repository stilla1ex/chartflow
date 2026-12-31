-- Migration: Fix pattern_category enum values
-- PostgreSQL enums cannot be modified in-place, so we:
-- 1. Create new enum type with correct values
-- 2. Drop the default and rename column
-- 3. Update column type with USING clause
-- 4. Restore the default
-- 5. Drop old enum

DO $$
BEGIN
  -- Check if old enum exists
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pattern_category') THEN
    -- Create new enum type with correct values
    CREATE TYPE pattern_category_new AS ENUM ('Market Structure', 'Liquidity Concepts', 'Imbalances & Zones', 'Advanced Setups');
    
    -- Drop the default constraint on the patterns.category column first
    ALTER TABLE patterns 
      ALTER COLUMN category DROP DEFAULT;
    
    -- Update patterns table: convert column to new type with USING clause
    -- Cast text value to match new enum
    ALTER TABLE patterns 
      ALTER COLUMN category TYPE pattern_category_new USING (
        CASE category::text
          WHEN 'animation' THEN 'Market Structure'::pattern_category_new
          WHEN 'annotation' THEN 'Liquidity Concepts'::pattern_category_new
          WHEN 'transition' THEN 'Imbalances & Zones'::pattern_category_new
          WHEN 'effect' THEN 'Advanced Setups'::pattern_category_new
          WHEN 'other' THEN 'Market Structure'::pattern_category_new
          ELSE 'Market Structure'::pattern_category_new
        END
      );
    
    -- Restore the default
    ALTER TABLE patterns 
      ALTER COLUMN category SET DEFAULT 'Market Structure'::pattern_category_new;
    
    -- Drop old enum
    DROP TYPE pattern_category;
    
    -- Rename new enum to original name
    ALTER TYPE pattern_category_new RENAME TO pattern_category;
    
    RAISE NOTICE 'Successfully migrated pattern_category enum to: Market Structure, Liquidity Concepts, Imbalances & Zones, Advanced Setups';
  ELSE
    RAISE NOTICE 'pattern_category enum does not exist - nothing to migrate';
  END IF;
END $$;
