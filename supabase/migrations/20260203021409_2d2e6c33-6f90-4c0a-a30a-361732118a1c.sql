-- Atualizar valor padrão da coluna platform_name para Amale
ALTER TABLE utmify_config 
ALTER COLUMN platform_name SET DEFAULT 'Amale';

-- Atualizar registros existentes que usam o nome antigo
UPDATE utmify_config 
SET platform_name = 'Amale' 
WHERE platform_name = 'FARM-Rio';