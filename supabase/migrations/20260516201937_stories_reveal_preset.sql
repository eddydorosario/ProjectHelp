/*
  # Add reveal_preset to stories table

  ## Changes
  - Adds `reveal_preset` column to `stories`
    - Values: 'anonymous' | 'partial_reveal' | 'open_reveal' | 'full_reveal'
    - Default: 'anonymous' — safe default ensures no story accidentally reveals identity

  ## Why
  The CinematicReveal system needs to know which starting visual state
  to apply to each story's cover image. Story creators select a preset
  when submitting; the platform applies all visual effects automatically.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'reveal_preset'
  ) THEN
    ALTER TABLE stories
      ADD COLUMN reveal_preset text
      DEFAULT 'anonymous'
      CHECK (reveal_preset IN ('anonymous', 'partial_reveal', 'open_reveal', 'full_reveal'));
  END IF;
END $$;
