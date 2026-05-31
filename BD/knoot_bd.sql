
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- TIPOS ENUMERADOS

CREATE TYPE idea_type AS ENUM ('conceito','exemplo','definicao');
CREATE TYPE connection_type AS ENUM ('depende_de','explica','exemplo_de','contradiz','complementa');
CREATE TYPE difficulty_level AS ENUM ('iniciante','intermediario','avancado');
CREATE TYPE tag_category AS ENUM ('grande_area','area_especifica','dificuldade');
CREATE TYPE audit_operation AS ENUM ('INSERT','UPDATE','DELETE');

--  TABELAS PRINCIPAIS 

-- TABELA users
CREATE TABLE users (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    avatar_url    TEXT,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- TABELA tags
CREATE TABLE tags (
    id          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100)    NOT NULL,
    category    tag_category    NOT NULL,
    difficulty  difficulty_level,
    created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_tag_name_category UNIQUE (name, category),
    CONSTRAINT chk_difficulty_category CHECK (
        (category = 'dificuldade' AND difficulty IS NOT NULL)
        OR (category <> 'dificuldade' AND difficulty IS NULL)
    )
);

-- TABELA ideas
CREATE TABLE ideas (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    content     TEXT         NOT NULL,
    type        idea_type    NOT NULL DEFAULT 'conceito',
    source_url  TEXT,
    view_count  INT          NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ideas_title_trgm   ON ideas USING GIN (title   gin_trgm_ops);
CREATE INDEX idx_ideas_content_trgm ON ideas USING GIN (content gin_trgm_ops);
CREATE INDEX idx_ideas_user_id      ON ideas (user_id);

-- TABELA  idea_tags 
CREATE TABLE idea_tags (
    idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    tag_id  UUID NOT NULL REFERENCES tags(id)  ON DELETE CASCADE,
    PRIMARY KEY (idea_id, tag_id)
);

-- TABELA  connections
CREATE TABLE connections (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    source_idea_id  UUID            NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    target_idea_id  UUID            NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    type            connection_type NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_no_self_loop CHECK (source_idea_id <> target_idea_id),
    CONSTRAINT uq_connection UNIQUE (source_idea_id, target_idea_id, type)
);

CREATE INDEX idx_connections_source ON connections (source_idea_id);
CREATE INDEX idx_connections_target ON connections (target_idea_id);

-- TABELA roadmaps
CREATE TABLE roadmaps (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    description TEXT,
    is_public   BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_roadmaps_user_id ON roadmaps (user_id);

-- TABELA roadmap_steps
CREATE TABLE roadmap_steps (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    roadmap_id UUID NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
    idea_id    UUID NOT NULL REFERENCES ideas(id)    ON DELETE CASCADE,
    step_order INT  NOT NULL,
    note       TEXT,
    CONSTRAINT uq_roadmap_step_order UNIQUE (roadmap_id, step_order)
);

CREATE INDEX idx_roadmap_steps_roadmap ON roadmap_steps (roadmap_id);

-- TABELA user_stats 
CREATE TABLE user_stats (
    user_id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total_ideas      INT  NOT NULL DEFAULT 0,
    total_connections INT NOT NULL DEFAULT 0,
    total_roadmaps   INT  NOT NULL DEFAULT 0,
    last_activity_at TIMESTAMPTZ,
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TABELA audit_log 
CREATE TABLE audit_log (
    id          BIGSERIAL    PRIMARY KEY,
    table_name  VARCHAR(50)  NOT NULL,
    record_id   TEXT         NOT NULL,
    operation   audit_operation NOT NULL,
    user_id     UUID         REFERENCES users(id) ON DELETE SET NULL,
    old_data    JSONB,
    new_data    JSONB,
    performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_table     ON audit_log (table_name);
CREATE INDEX idx_audit_log_user      ON audit_log (user_id);
CREATE INDEX idx_audit_log_performed ON audit_log (performed_at DESC);

-- TABELA idea_views 
CREATE TABLE idea_views (
    id         BIGSERIAL   PRIMARY KEY,
    idea_id    UUID        NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    user_id    UUID        REFERENCES users(id) ON DELETE SET NULL,
    viewed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_idea_views_idea ON idea_views (idea_id);
CREATE INDEX idx_idea_views_user ON idea_views (user_id);

-- FUNÇÕES AUXILIARES

-- Função atualizar updated_at
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Função auditoria
CREATE OR REPLACE FUNCTION fn_audit_log()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_record_id TEXT;
    v_old_data  JSONB;
    v_new_data  JSONB;
    v_operation audit_operation;
BEGIN
    IF TG_OP = 'INSERT' THEN
        v_record_id := NEW.id::TEXT;
        v_new_data  := row_to_json(NEW)::JSONB;
        v_old_data  := NULL;
        v_operation := 'INSERT';
    ELSIF TG_OP = 'UPDATE' THEN
        v_record_id := NEW.id::TEXT;
        v_old_data  := row_to_json(OLD)::JSONB;
        v_new_data  := row_to_json(NEW)::JSONB;
        v_operation := 'UPDATE';
    ELSIF TG_OP = 'DELETE' THEN
        v_record_id := OLD.id::TEXT;
        v_old_data  := row_to_json(OLD)::JSONB;
        v_new_data  := NULL;
        v_operation := 'DELETE';
    END IF;

    INSERT INTO audit_log (table_name, record_id, operation, old_data, new_data)
    VALUES (TG_TABLE_NAME, v_record_id, v_operation, v_old_data, v_new_data);

    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END;
$$;

-- TRIGGERS 

-- atualiza updated_at de users
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- atualiza updated_at de ideas
CREATE TRIGGER trg_ideas_updated_at
    BEFORE UPDATE ON ideas
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- atualiza updated_at de roadmaps
CREATE TRIGGER trg_roadmaps_updated_at
    BEFORE UPDATE ON roadmaps
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- auditoria de alterações em ideas
CREATE TRIGGER trg_audit_ideas
    AFTER INSERT OR UPDATE OR DELETE ON ideas
    FOR EACH ROW EXECUTE FUNCTION fn_audit_log();

-- auditoria de alterações em connections
CREATE TRIGGER trg_audit_connections
    AFTER INSERT OR UPDATE OR DELETE ON connections
    FOR EACH ROW EXECUTE FUNCTION fn_audit_log();

-- auditoria de alterações em users
CREATE TRIGGER trg_audit_users
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_audit_log();

-- cria user_stats automaticamente quando um usuário é criado
CREATE OR REPLACE FUNCTION fn_create_user_stats()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO user_stats (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_create_user_stats
    AFTER INSERT ON users
    FOR EACH ROW EXECUTE FUNCTION fn_create_user_stats();

-- incrementa/decrementa total_ideas em user_stats
CREATE OR REPLACE FUNCTION fn_update_stats_ideas()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE user_stats
        SET total_ideas = total_ideas + 1, last_activity_at = NOW(), updated_at = NOW()
        WHERE user_id = NEW.user_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE user_stats
        SET total_ideas = GREATEST(0, total_ideas - 1), updated_at = NOW()
        WHERE user_id = OLD.user_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_stats_ideas
    AFTER INSERT OR DELETE ON ideas
    FOR EACH ROW EXECUTE FUNCTION fn_update_stats_ideas();

-- incrementa/decrementa total_connections em user_stats
CREATE OR REPLACE FUNCTION fn_update_stats_connections()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_user_id UUID;
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT user_id INTO v_user_id FROM ideas WHERE id = NEW.source_idea_id;
        UPDATE user_stats
        SET total_connections = total_connections + 1, last_activity_at = NOW(), updated_at = NOW()
        WHERE user_id = v_user_id;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT user_id INTO v_user_id FROM ideas WHERE id = OLD.source_idea_id;
        UPDATE user_stats
        SET total_connections = GREATEST(0, total_connections - 1), updated_at = NOW()
        WHERE user_id = v_user_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_stats_connections
    AFTER INSERT OR DELETE ON connections
    FOR EACH ROW EXECUTE FUNCTION fn_update_stats_connections();

-- bloqueia exclusão de usuário que possui ideias públicas em roadmaps públicos
CREATE OR REPLACE FUNCTION fn_block_delete_active_user()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_public_roadmaps INT;
BEGIN
    SELECT COUNT(*) INTO v_public_roadmaps
    FROM roadmaps
    WHERE user_id = OLD.id AND is_public = TRUE;

    IF v_public_roadmaps > 0 THEN
        RAISE EXCEPTION 'Não é possível excluir usuário com % roadmap(s) público(s). Despublique-os antes.', v_public_roadmaps;
    END IF;
    RETURN OLD;
END;
$$;

CREATE TRIGGER trg_block_delete_active_user
    BEFORE DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_block_delete_active_user();

-- atualiza view_count de ideas quando registra visualização
CREATE OR REPLACE FUNCTION fn_increment_view_count()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE ideas SET view_count = view_count + 1 WHERE id = NEW.idea_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_increment_view_count
    AFTER INSERT ON idea_views
    FOR EACH ROW EXECUTE FUNCTION fn_increment_view_count();

-- impede conexão duplicada na direção inversa com mesmo tipo
CREATE OR REPLACE FUNCTION fn_check_duplicate_reverse_connection()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_count INT;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM connections
    WHERE source_idea_id = NEW.target_idea_id
      AND target_idea_id = NEW.source_idea_id
      AND type = NEW.type;

    IF v_count > 0 THEN
        RAISE EXCEPTION 'Já existe uma conexão do tipo "%" na direção oposta entre essas ideias.', NEW.type;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_check_duplicate_reverse_connection
    BEFORE INSERT ON connections
    FOR EACH ROW EXECUTE FUNCTION fn_check_duplicate_reverse_connection();

-- STORED PROCEDURES

-- registrar novo usuário
CREATE OR REPLACE PROCEDURE sp_register_user(
    p_name          VARCHAR,
    p_email         VARCHAR,
    p_password_hash TEXT
)
LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE email = p_email) THEN
        RAISE EXCEPTION 'E-mail já cadastrado: %', p_email;
    END IF;

    INSERT INTO users (name, email, password_hash)
    VALUES (p_name, p_email, p_password_hash);

    RAISE NOTICE 'Usuário "%" registrado com sucesso.', p_name;
END;
$$;

-- criar ideia com tags
CREATE OR REPLACE PROCEDURE sp_create_idea(
    p_user_id   UUID,
    p_title     VARCHAR,
    p_content   TEXT,
    p_type      idea_type,
    p_tag_ids   UUID[],
    OUT p_idea_id UUID
)
LANGUAGE plpgsql AS $$
DECLARE
    v_tag_id UUID;
BEGIN
    INSERT INTO ideas (user_id, title, content, type)
    VALUES (p_user_id, p_title, p_content, p_type)
    RETURNING id INTO p_idea_id;

    IF p_tag_ids IS NOT NULL THEN
        FOREACH v_tag_id IN ARRAY p_tag_ids LOOP
            INSERT INTO idea_tags (idea_id, tag_id)
            VALUES (p_idea_id, v_tag_id)
            ON CONFLICT DO NOTHING;
        END LOOP;
    END IF;

    RAISE NOTICE 'Ideia "%" criada com ID %.', p_title, p_idea_id;
END;
$$;

-- conectar duas ideias
CREATE OR REPLACE PROCEDURE sp_connect_ideas(
    p_source_id  UUID,
    p_target_id  UUID,
    p_type       connection_type,
    p_description TEXT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
BEGIN
    IF p_source_id = p_target_id THEN
        RAISE EXCEPTION 'Uma ideia não pode se conectar a si mesma.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM ideas WHERE id = p_source_id) THEN
        RAISE EXCEPTION 'Ideia de origem não encontrada: %', p_source_id;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM ideas WHERE id = p_target_id) THEN
        RAISE EXCEPTION 'Ideia de destino não encontrada: %', p_target_id;
    END IF;

    INSERT INTO connections (source_idea_id, target_idea_id, type, description)
    VALUES (p_source_id, p_target_id, p_type, p_description)
    ON CONFLICT ON CONSTRAINT uq_connection
    DO NOTHING;

    RAISE NOTICE 'Conexão "%" criada entre % e %.', p_type, p_source_id, p_target_id;
END;
$$;

-- criar roadmap com etapas
CREATE OR REPLACE PROCEDURE sp_create_roadmap(
    p_user_id    UUID,
    p_title      VARCHAR,
    p_description TEXT,
    p_idea_ids   UUID[],
    OUT p_roadmap_id UUID
)
LANGUAGE plpgsql AS $$
DECLARE
    v_step_order INT := 1;
    v_idea_id    UUID;
BEGIN
    INSERT INTO roadmaps (user_id, title, description)
    VALUES (p_user_id, p_title, p_description)
    RETURNING id INTO p_roadmap_id;

    IF p_idea_ids IS NOT NULL THEN
        FOREACH v_idea_id IN ARRAY p_idea_ids LOOP
            INSERT INTO roadmap_steps (roadmap_id, idea_id, step_order)
            VALUES (p_roadmap_id, v_idea_id, v_step_order);
            v_step_order := v_step_order + 1;
        END LOOP;
    END IF;

    UPDATE user_stats
    SET total_roadmaps = total_roadmaps + 1, updated_at = NOW()
    WHERE user_id = p_user_id;

    RAISE NOTICE 'Roadmap "%" criado com % etapas.', p_title, v_step_order - 1;
END;
$$;

-- excluir ideia e suas dependências de forma controlada
CREATE OR REPLACE PROCEDURE sp_delete_idea(
    p_idea_id UUID,
    p_user_id UUID
)
LANGUAGE plpgsql AS $$
DECLARE
    v_conn_count INT;
    v_step_count INT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM ideas WHERE id = p_idea_id AND user_id = p_user_id) THEN
        RAISE EXCEPTION 'Ideia não encontrada ou não pertence ao usuário.';
    END IF;

    SELECT COUNT(*) INTO v_conn_count FROM connections
    WHERE source_idea_id = p_idea_id OR target_idea_id = p_idea_id;

    SELECT COUNT(*) INTO v_step_count FROM roadmap_steps WHERE idea_id = p_idea_id;

    DELETE FROM connections WHERE source_idea_id = p_idea_id OR target_idea_id = p_idea_id;
    DELETE FROM roadmap_steps WHERE idea_id = p_idea_id;
    DELETE FROM idea_tags WHERE idea_id = p_idea_id;
    DELETE FROM ideas WHERE id = p_idea_id;

    RAISE NOTICE 'Ideia excluída. Conexões removidas: %. Etapas de roadmap removidas: %.', v_conn_count, v_step_count;
END;
$$;

-- buscar ideias por texto
CREATE OR REPLACE PROCEDURE sp_search_ideas(
    p_user_id UUID,
    p_search  TEXT,
    p_type    idea_type DEFAULT NULL
)
LANGUAGE plpgsql AS $$
BEGIN
    RAISE NOTICE 'Buscando ideias para usuário % com termo "%"', p_user_id, p_search;
    PERFORM id FROM ideas
    WHERE user_id = p_user_id
      AND (p_type IS NULL OR type = p_type)
      AND (
          title   ILIKE '%' || p_search || '%' OR
          content ILIKE '%' || p_search || '%'
      );

    RAISE NOTICE 'Busca concluída.';
END;
$$;

-- relatório de estatísticas do usuário
CREATE OR REPLACE PROCEDURE sp_user_report(p_user_id UUID)
LANGUAGE plpgsql AS $$
DECLARE
    v_user        RECORD;
    v_stats       RECORD;
    v_top_idea    RECORD;
BEGIN
    SELECT name, email, created_at INTO v_user FROM users WHERE id = p_user_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Usuário não encontrado: %', p_user_id;
    END IF;

    SELECT * INTO v_stats FROM user_stats WHERE user_id = p_user_id;

    SELECT i.title, i.view_count INTO v_top_idea
    FROM ideas i WHERE i.user_id = p_user_id
    ORDER BY i.view_count DESC LIMIT 1;

    RAISE NOTICE '======= RELATÓRIO DO USUÁRIO =======';
    RAISE NOTICE 'Nome:        %', v_user.name;
    RAISE NOTICE 'E-mail:      %', v_user.email;
    RAISE NOTICE 'Membro desde: %', v_user.created_at::DATE;
    RAISE NOTICE 'Total ideias: %', v_stats.total_ideas;
    RAISE NOTICE 'Total conexões: %', v_stats.total_connections;
    RAISE NOTICE 'Total roadmaps: %', v_stats.total_roadmaps;
    RAISE NOTICE 'Ideia mais vista: % (%x)', v_top_idea.title, v_top_idea.view_count;
    RAISE NOTICE 'Última atividade: %', v_stats.last_activity_at;
    RAISE NOTICE '=====================================';
END;
$$;

-- publicar/despublicar roadmap
CREATE OR REPLACE PROCEDURE sp_toggle_roadmap_visibility(
    p_roadmap_id UUID,
    p_user_id    UUID
)
LANGUAGE plpgsql AS $$
DECLARE
    v_is_public BOOLEAN;
BEGIN
    SELECT is_public INTO v_is_public
    FROM roadmaps WHERE id = p_roadmap_id AND user_id = p_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Roadmap não encontrado ou não pertence ao usuário.';
    END IF;

    UPDATE roadmaps SET is_public = NOT v_is_public, updated_at = NOW()
    WHERE id = p_roadmap_id;

    IF v_is_public THEN
        RAISE NOTICE 'Roadmap despublicado.';
    ELSE
        RAISE NOTICE 'Roadmap publicado com sucesso.';
    END IF;
END;
$$;

-- limpar logs de auditoria antigos
CREATE OR REPLACE PROCEDURE sp_clean_audit_logs(p_days_old INT DEFAULT 90)
LANGUAGE plpgsql AS $$
DECLARE
    v_deleted INT;
BEGIN
    DELETE FROM audit_log
    WHERE performed_at < NOW() - (p_days_old || ' days')::INTERVAL;

    GET DIAGNOSTICS v_deleted = ROW_COUNT;
    RAISE NOTICE '% registro(s) de auditoria removido(s) (mais antigos que % dias).', v_deleted, p_days_old;
END;
$$;

-- transferir ideias entre usuários
CREATE OR REPLACE PROCEDURE sp_transfer_ideas(
    p_from_user_id UUID,
    p_to_user_id   UUID,
    p_idea_ids     UUID[]
)
LANGUAGE plpgsql AS $$
DECLARE
    v_count INT := 0;
    v_idea_id UUID;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = p_from_user_id) THEN
        RAISE EXCEPTION 'Usuário de origem não encontrado.';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = p_to_user_id) THEN
        RAISE EXCEPTION 'Usuário de destino não encontrado.';
    END IF;

    FOREACH v_idea_id IN ARRAY p_idea_ids LOOP
        UPDATE ideas SET user_id = p_to_user_id
        WHERE id = v_idea_id AND user_id = p_from_user_id;

        IF FOUND THEN
            v_count := v_count + 1;
        END IF;
    END LOOP;

    RAISE NOTICE '% ideia(s) transferida(s) de % para %.', v_count, p_from_user_id, p_to_user_id;
END;
$$;

-- registrar visualização de ideia
CREATE OR REPLACE PROCEDURE sp_register_view(
    p_idea_id UUID,
    p_user_id UUID DEFAULT NULL
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM ideas WHERE id = p_idea_id) THEN
        RAISE EXCEPTION 'Ideia não encontrada: %', p_idea_id;
    END IF;

    INSERT INTO idea_views (idea_id, user_id) VALUES (p_idea_id, p_user_id);
    RAISE NOTICE 'Visualização registrada para ideia %.', p_idea_id;
END;
$$;

--  DADOS INICIAIS

INSERT INTO tags (name, category) VALUES
    ('Tecnologia',       'grande_area'),
    ('Saúde',            'grande_area'),
    ('Ciências Exatas',  'grande_area'),
    ('Humanas',          'grande_area'),
    ('Banco de Dados',   'area_especifica'),
    ('Machine Learning', 'area_especifica'),
    ('Programação',      'area_especifica'),
    ('Redes',            'area_especifica'),
    ('Anatomia',         'area_especifica'),
    ('Cálculo',          'area_especifica');

INSERT INTO tags (name, category, difficulty) VALUES
    ('Iniciante',    'dificuldade', 'iniciante'),
    ('Intermediário','dificuldade', 'intermediario'),
    ('Avançado',     'dificuldade', 'avancado');

