-- Creates the database. Sequelize (sync) creates the level_progress and level_results tables on startup.
CREATE DATABASE IF NOT EXISTS fulgora CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Databases created by an earlier build have a firstScore column that nothing reads anymore. It is nullable,
-- so it can stay; to drop it:
-- ALTER TABLE level_progress DROP COLUMN firstScore;
