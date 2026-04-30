CREATE EXTENSION IF NOT EXISTS "pg_graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "plpgsql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";
BEGIN;

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: app_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.app_role AS ENUM (
    'admin',
    'user'
);


--
-- Name: cleanup_old_presence_logs(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.cleanup_old_presence_logs() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  -- Delete old records, keeping only the 20 most recent
  DELETE FROM public.presence_logs
  WHERE id NOT IN (
    SELECT id FROM public.presence_logs
    ORDER BY last_seen_at DESC
    LIMIT 20
  );
  RETURN NEW;
END;
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$;


--
-- Name: has_role(uuid, public.app_role); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;


--
-- Name: update_transactions_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_transactions_updated_at() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: abandoned_carts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.abandoned_carts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    session_id text NOT NULL,
    customer_name text,
    customer_email text,
    customer_phone text,
    cep text,
    cart_items jsonb,
    cart_total integer,
    last_step text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_content text,
    utm_term text
);


--
-- Name: alert_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alert_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    setting_key text NOT NULL,
    setting_value jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: conversion_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.conversion_alerts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    alert_type text NOT NULL,
    zone_id text,
    product_slug text,
    current_rate real NOT NULL,
    previous_rate real NOT NULL,
    drop_percentage real NOT NULL,
    threshold real DEFAULT 20 NOT NULL,
    severity text DEFAULT 'warning'::text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    is_resolved boolean DEFAULT false NOT NULL,
    period_start timestamp with time zone NOT NULL,
    period_end timestamp with time zone NOT NULL,
    comparison_period_start timestamp with time zone NOT NULL,
    comparison_period_end timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_at timestamp with time zone
);


--
-- Name: daily_page_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.daily_page_stats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    date date DEFAULT CURRENT_DATE NOT NULL,
    page_type text NOT NULL,
    unique_sessions integer DEFAULT 0 NOT NULL,
    total_views integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: daily_product_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.daily_product_stats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    date date DEFAULT CURRENT_DATE NOT NULL,
    product_slug text NOT NULL,
    product_name text,
    total_views integer DEFAULT 0 NOT NULL,
    unique_sessions integer DEFAULT 0 NOT NULL,
    size_clicks integer DEFAULT 0 NOT NULL,
    add_to_cart_clicks integer DEFAULT 0 NOT NULL,
    add_to_cart_success integer DEFAULT 0 NOT NULL,
    avg_time_on_page integer,
    avg_scroll_depth integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: incoming_webhook_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incoming_webhook_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    token text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    last_used_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: meta_ad_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.meta_ad_accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    token_id uuid,
    account_id text NOT NULL,
    account_name text,
    business_id text,
    business_name text,
    account_status integer,
    currency text,
    is_selected boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: meta_oauth_state; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.meta_oauth_state (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    state text NOT NULL,
    redirect_url text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '00:30:00'::interval) NOT NULL
);


--
-- Name: meta_oauth_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.meta_oauth_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    access_token text NOT NULL,
    token_type text DEFAULT 'bearer'::text,
    expires_at timestamp with time zone,
    ad_account_id text,
    ad_account_name text,
    user_id text,
    user_name text,
    scopes text[],
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: presence_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.presence_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    session_id text NOT NULL,
    current_page text NOT NULL,
    is_on_checkout boolean DEFAULT false,
    last_seen_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now(),
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_content text,
    utm_term text,
    country text,
    country_code text,
    ip_address text,
    first_seen_at timestamp with time zone DEFAULT now(),
    checkout_step text
);


--
-- Name: product_click_heatmap; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_click_heatmap (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    session_id text NOT NULL,
    product_slug text NOT NULL,
    product_name text,
    click_x real NOT NULL,
    click_y real NOT NULL,
    viewport_width integer NOT NULL,
    viewport_height integer NOT NULL,
    element_clicked text,
    element_id text,
    element_class text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: product_interactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_interactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    session_id text NOT NULL,
    product_slug text NOT NULL,
    product_name text,
    event_type text NOT NULL,
    event_data jsonb,
    time_on_page integer,
    scroll_depth integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    email text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: session_page_tracking; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.session_page_tracking (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    date date DEFAULT CURRENT_DATE NOT NULL,
    page_type text NOT NULL,
    session_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    value text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id text NOT NULL,
    external_id text,
    amount integer NOT NULL,
    payment_method text NOT NULL,
    status text DEFAULT 'pending'::text,
    pix_code text,
    pix_qr_code text,
    card_last_digits text,
    card_brand text,
    installments integer DEFAULT 1,
    customer_name text NOT NULL,
    customer_email text NOT NULL,
    customer_document text NOT NULL,
    customer_phone text,
    billing_address jsonb,
    error_message text,
    metadata jsonb,
    paid_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    pix_copied boolean DEFAULT false,
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_content text,
    utm_term text,
    confirmed_at timestamp with time zone,
    receipt_url text,
    CONSTRAINT transactions_payment_method_check CHECK ((payment_method = ANY (ARRAY['pix'::text, 'credit_card'::text]))),
    CONSTRAINT transactions_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'paid'::text, 'failed'::text, 'cancelled'::text, 'expired'::text])))
);


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    role public.app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: utmify_config; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.utmify_config (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    api_token text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    platform_name text DEFAULT 'FARM-Rio'::text NOT NULL,
    gateway_fee_percentage numeric(5,2) DEFAULT 3.99 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: webhook_endpoints; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.webhook_endpoints (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    url text NOT NULL,
    secret text,
    is_active boolean DEFAULT true NOT NULL,
    events text[] DEFAULT '{}'::text[] NOT NULL,
    headers jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    api_token text
);


--
-- Name: webhook_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.webhook_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    endpoint_id uuid,
    direction text NOT NULL,
    event_type text NOT NULL,
    payload jsonb NOT NULL,
    response_status integer,
    response_body text,
    headers jsonb,
    attempts integer DEFAULT 1 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    error_message text,
    processed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT webhook_logs_direction_check CHECK ((direction = ANY (ARRAY['outgoing'::text, 'incoming'::text]))),
    CONSTRAINT webhook_logs_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'success'::text, 'failed'::text, 'retrying'::text])))
);


--
-- Name: webhook_queue; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.webhook_queue (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    log_id uuid NOT NULL,
    endpoint_id uuid NOT NULL,
    next_retry_at timestamp with time zone NOT NULL,
    retry_count integer DEFAULT 0 NOT NULL,
    max_retries integer DEFAULT 3 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: abandoned_carts abandoned_carts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.abandoned_carts
    ADD CONSTRAINT abandoned_carts_pkey PRIMARY KEY (id);


--
-- Name: alert_settings alert_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alert_settings
    ADD CONSTRAINT alert_settings_pkey PRIMARY KEY (id);


--
-- Name: alert_settings alert_settings_setting_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alert_settings
    ADD CONSTRAINT alert_settings_setting_key_key UNIQUE (setting_key);


--
-- Name: conversion_alerts conversion_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversion_alerts
    ADD CONSTRAINT conversion_alerts_pkey PRIMARY KEY (id);


--
-- Name: daily_page_stats daily_page_stats_date_page_type_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_page_stats
    ADD CONSTRAINT daily_page_stats_date_page_type_key UNIQUE (date, page_type);


--
-- Name: daily_page_stats daily_page_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_page_stats
    ADD CONSTRAINT daily_page_stats_pkey PRIMARY KEY (id);


--
-- Name: daily_product_stats daily_product_stats_date_product_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_product_stats
    ADD CONSTRAINT daily_product_stats_date_product_slug_key UNIQUE (date, product_slug);


--
-- Name: daily_product_stats daily_product_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_product_stats
    ADD CONSTRAINT daily_product_stats_pkey PRIMARY KEY (id);


--
-- Name: incoming_webhook_tokens incoming_webhook_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incoming_webhook_tokens
    ADD CONSTRAINT incoming_webhook_tokens_pkey PRIMARY KEY (id);


--
-- Name: incoming_webhook_tokens incoming_webhook_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incoming_webhook_tokens
    ADD CONSTRAINT incoming_webhook_tokens_token_key UNIQUE (token);


--
-- Name: meta_ad_accounts meta_ad_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meta_ad_accounts
    ADD CONSTRAINT meta_ad_accounts_pkey PRIMARY KEY (id);


--
-- Name: meta_ad_accounts meta_ad_accounts_token_id_account_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meta_ad_accounts
    ADD CONSTRAINT meta_ad_accounts_token_id_account_id_key UNIQUE (token_id, account_id);


--
-- Name: meta_oauth_state meta_oauth_state_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meta_oauth_state
    ADD CONSTRAINT meta_oauth_state_pkey PRIMARY KEY (id);


--
-- Name: meta_oauth_state meta_oauth_state_state_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meta_oauth_state
    ADD CONSTRAINT meta_oauth_state_state_key UNIQUE (state);


--
-- Name: meta_oauth_tokens meta_oauth_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meta_oauth_tokens
    ADD CONSTRAINT meta_oauth_tokens_pkey PRIMARY KEY (id);


--
-- Name: presence_logs presence_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.presence_logs
    ADD CONSTRAINT presence_logs_pkey PRIMARY KEY (id);


--
-- Name: product_click_heatmap product_click_heatmap_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_click_heatmap
    ADD CONSTRAINT product_click_heatmap_pkey PRIMARY KEY (id);


--
-- Name: product_interactions product_interactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_interactions
    ADD CONSTRAINT product_interactions_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: session_page_tracking session_page_tracking_date_page_type_session_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session_page_tracking
    ADD CONSTRAINT session_page_tracking_date_page_type_session_id_key UNIQUE (date, page_type, session_id);


--
-- Name: session_page_tracking session_page_tracking_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session_page_tracking
    ADD CONSTRAINT session_page_tracking_pkey PRIMARY KEY (id);


--
-- Name: settings settings_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_key_key UNIQUE (key);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (id);


--
-- Name: transactions transactions_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_order_id_key UNIQUE (order_id);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_user_id_role_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role);


--
-- Name: utmify_config utmify_config_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utmify_config
    ADD CONSTRAINT utmify_config_pkey PRIMARY KEY (id);


--
-- Name: webhook_endpoints webhook_endpoints_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_endpoints
    ADD CONSTRAINT webhook_endpoints_pkey PRIMARY KEY (id);


--
-- Name: webhook_logs webhook_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_logs
    ADD CONSTRAINT webhook_logs_pkey PRIMARY KEY (id);


--
-- Name: webhook_queue webhook_queue_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_queue
    ADD CONSTRAINT webhook_queue_pkey PRIMARY KEY (id);


--
-- Name: idx_conversion_alerts_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_conversion_alerts_created_at ON public.conversion_alerts USING btree (created_at DESC);


--
-- Name: idx_conversion_alerts_is_read; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_conversion_alerts_is_read ON public.conversion_alerts USING btree (is_read);


--
-- Name: idx_daily_page_stats_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_daily_page_stats_date ON public.daily_page_stats USING btree (date);


--
-- Name: idx_daily_product_stats_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_daily_product_stats_date ON public.daily_product_stats USING btree (date DESC);


--
-- Name: idx_daily_product_stats_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_daily_product_stats_product ON public.daily_product_stats USING btree (product_slug);


--
-- Name: idx_incoming_tokens_token; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_incoming_tokens_token ON public.incoming_webhook_tokens USING btree (token);


--
-- Name: idx_product_click_heatmap_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_click_heatmap_created_at ON public.product_click_heatmap USING btree (created_at DESC);


--
-- Name: idx_product_click_heatmap_product_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_click_heatmap_product_slug ON public.product_click_heatmap USING btree (product_slug);


--
-- Name: idx_product_interactions_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_interactions_created ON public.product_interactions USING btree (created_at DESC);


--
-- Name: idx_product_interactions_event; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_interactions_event ON public.product_interactions USING btree (event_type);


--
-- Name: idx_product_interactions_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_interactions_product ON public.product_interactions USING btree (product_slug);


--
-- Name: idx_product_interactions_session; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_product_interactions_session ON public.product_interactions USING btree (session_id);


--
-- Name: idx_session_page_tracking_lookup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_session_page_tracking_lookup ON public.session_page_tracking USING btree (date, page_type, session_id);


--
-- Name: idx_transactions_customer_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_customer_email ON public.transactions USING btree (customer_email);


--
-- Name: idx_transactions_external_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_external_id ON public.transactions USING btree (external_id);


--
-- Name: idx_transactions_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_order_id ON public.transactions USING btree (order_id);


--
-- Name: idx_transactions_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_status ON public.transactions USING btree (status);


--
-- Name: idx_webhook_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_webhook_logs_created_at ON public.webhook_logs USING btree (created_at DESC);


--
-- Name: idx_webhook_logs_endpoint_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_webhook_logs_endpoint_id ON public.webhook_logs USING btree (endpoint_id);


--
-- Name: idx_webhook_logs_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_webhook_logs_status ON public.webhook_logs USING btree (status);


--
-- Name: idx_webhook_queue_next_retry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_webhook_queue_next_retry ON public.webhook_queue USING btree (next_retry_at);


--
-- Name: utmify_config_singleton; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX utmify_config_singleton ON public.utmify_config USING btree ((true));


--
-- Name: presence_logs trigger_cleanup_presence_logs; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_cleanup_presence_logs AFTER INSERT ON public.presence_logs FOR EACH STATEMENT EXECUTE FUNCTION public.cleanup_old_presence_logs();


--
-- Name: transactions trigger_update_transactions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_update_transactions_updated_at BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.update_transactions_updated_at();


--
-- Name: daily_page_stats update_daily_page_stats_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_daily_page_stats_updated_at BEFORE UPDATE ON public.daily_page_stats FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: meta_ad_accounts update_meta_ad_accounts_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_meta_ad_accounts_updated_at BEFORE UPDATE ON public.meta_ad_accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: meta_oauth_tokens update_meta_oauth_tokens_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_meta_oauth_tokens_updated_at BEFORE UPDATE ON public.meta_oauth_tokens FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: settings update_settings_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON public.settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: utmify_config update_utmify_config_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_utmify_config_updated_at BEFORE UPDATE ON public.utmify_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: webhook_endpoints update_webhook_endpoints_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_webhook_endpoints_updated_at BEFORE UPDATE ON public.webhook_endpoints FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: meta_ad_accounts meta_ad_accounts_token_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.meta_ad_accounts
    ADD CONSTRAINT meta_ad_accounts_token_id_fkey FOREIGN KEY (token_id) REFERENCES public.meta_oauth_tokens(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: webhook_logs webhook_logs_endpoint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_logs
    ADD CONSTRAINT webhook_logs_endpoint_id_fkey FOREIGN KEY (endpoint_id) REFERENCES public.webhook_endpoints(id) ON DELETE SET NULL;


--
-- Name: webhook_queue webhook_queue_endpoint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_queue
    ADD CONSTRAINT webhook_queue_endpoint_id_fkey FOREIGN KEY (endpoint_id) REFERENCES public.webhook_endpoints(id) ON DELETE CASCADE;


--
-- Name: webhook_queue webhook_queue_log_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_queue
    ADD CONSTRAINT webhook_queue_log_id_fkey FOREIGN KEY (log_id) REFERENCES public.webhook_logs(id) ON DELETE CASCADE;


--
-- Name: user_roles Admins can view all roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: daily_page_stats Anyone can delete daily page stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can delete daily page stats" ON public.daily_page_stats FOR DELETE USING (true);


--
-- Name: session_page_tracking Anyone can delete session tracking; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can delete session tracking" ON public.session_page_tracking FOR DELETE USING (true);


--
-- Name: meta_oauth_state Anyone can delete state; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can delete state" ON public.meta_oauth_state FOR DELETE USING (true);


--
-- Name: presence_logs Anyone can delete their own presence; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can delete their own presence" ON public.presence_logs FOR DELETE USING (true);


--
-- Name: abandoned_carts Anyone can insert abandoned cart; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert abandoned cart" ON public.abandoned_carts FOR INSERT WITH CHECK (true);


--
-- Name: conversion_alerts Anyone can insert alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert alerts" ON public.conversion_alerts FOR INSERT WITH CHECK (true);


--
-- Name: product_click_heatmap Anyone can insert click data; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert click data" ON public.product_click_heatmap FOR INSERT WITH CHECK (true);


--
-- Name: presence_logs Anyone can insert presence; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert presence" ON public.presence_logs FOR INSERT WITH CHECK (true);


--
-- Name: product_interactions Anyone can insert product interactions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert product interactions" ON public.product_interactions FOR INSERT WITH CHECK (true);


--
-- Name: daily_product_stats Anyone can insert product stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert product stats" ON public.daily_product_stats FOR INSERT WITH CHECK (true);


--
-- Name: settings Anyone can insert settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert settings" ON public.settings FOR INSERT WITH CHECK (true);


--
-- Name: meta_oauth_state Anyone can insert state; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert state" ON public.meta_oauth_state FOR INSERT WITH CHECK (true);


--
-- Name: daily_page_stats Anyone can insert stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert stats" ON public.daily_page_stats FOR INSERT WITH CHECK (true);


--
-- Name: session_page_tracking Anyone can insert tracking; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can insert tracking" ON public.session_page_tracking FOR INSERT WITH CHECK (true);


--
-- Name: meta_oauth_state Anyone can select state; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can select state" ON public.meta_oauth_state FOR SELECT USING (true);


--
-- Name: abandoned_carts Anyone can update abandoned cart; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update abandoned cart" ON public.abandoned_carts FOR UPDATE USING (true);


--
-- Name: conversion_alerts Anyone can update alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update alerts" ON public.conversion_alerts FOR UPDATE USING (true);


--
-- Name: daily_product_stats Anyone can update product stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update product stats" ON public.daily_product_stats FOR UPDATE USING (true);


--
-- Name: alert_settings Anyone can update settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update settings" ON public.alert_settings FOR UPDATE USING (true);


--
-- Name: settings Anyone can update settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update settings" ON public.settings FOR UPDATE USING (true);


--
-- Name: daily_page_stats Anyone can update stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update stats" ON public.daily_page_stats FOR UPDATE USING (true);


--
-- Name: presence_logs Anyone can update their own presence; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can update their own presence" ON public.presence_logs FOR UPDATE USING (true);


--
-- Name: alert_settings Anyone can upsert settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can upsert settings" ON public.alert_settings FOR INSERT WITH CHECK (true);


--
-- Name: abandoned_carts Anyone can view abandoned carts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view abandoned carts" ON public.abandoned_carts FOR SELECT USING (true);


--
-- Name: conversion_alerts Anyone can view alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view alerts" ON public.conversion_alerts FOR SELECT USING (true);


--
-- Name: product_click_heatmap Anyone can view click data; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view click data" ON public.product_click_heatmap FOR SELECT USING (true);


--
-- Name: presence_logs Anyone can view presence logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view presence logs" ON public.presence_logs FOR SELECT USING (true);


--
-- Name: product_interactions Anyone can view product interactions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view product interactions" ON public.product_interactions FOR SELECT USING (true);


--
-- Name: daily_product_stats Anyone can view product stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view product stats" ON public.daily_product_stats FOR SELECT USING (true);


--
-- Name: alert_settings Anyone can view settings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view settings" ON public.alert_settings FOR SELECT USING (true);


--
-- Name: meta_ad_accounts Only admins can delete ad accounts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can delete ad accounts" ON public.meta_ad_accounts FOR DELETE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_oauth_tokens Only admins can delete tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can delete tokens" ON public.meta_oauth_tokens FOR DELETE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_endpoints Only admins can delete webhook endpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can delete webhook endpoints" ON public.webhook_endpoints FOR DELETE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_ad_accounts Only admins can insert ad accounts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can insert ad accounts" ON public.meta_ad_accounts FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_oauth_tokens Only admins can insert tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can insert tokens" ON public.meta_oauth_tokens FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_endpoints Only admins can insert webhook endpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can insert webhook endpoints" ON public.webhook_endpoints FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_logs Only admins can insert webhook logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can insert webhook logs" ON public.webhook_logs FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: incoming_webhook_tokens Only admins can manage incoming tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can manage incoming tokens" ON public.incoming_webhook_tokens USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_queue Only admins can manage webhook queue; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can manage webhook queue" ON public.webhook_queue USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_ad_accounts Only admins can update ad accounts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can update ad accounts" ON public.meta_ad_accounts FOR UPDATE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_oauth_tokens Only admins can update tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can update tokens" ON public.meta_oauth_tokens FOR UPDATE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_endpoints Only admins can update webhook endpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can update webhook endpoints" ON public.webhook_endpoints FOR UPDATE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_logs Only admins can update webhook logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can update webhook logs" ON public.webhook_logs FOR UPDATE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_ad_accounts Only admins can view ad accounts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can view ad accounts" ON public.meta_ad_accounts FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: incoming_webhook_tokens Only admins can view incoming tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can view incoming tokens" ON public.incoming_webhook_tokens FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: meta_oauth_tokens Only admins can view tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can view tokens" ON public.meta_oauth_tokens FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_endpoints Only admins can view webhook endpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can view webhook endpoints" ON public.webhook_endpoints FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_logs Only admins can view webhook logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can view webhook logs" ON public.webhook_logs FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: webhook_queue Only admins can view webhook queue; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can view webhook queue" ON public.webhook_queue FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: transactions Service role can manage all transactions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage all transactions" ON public.transactions USING (true) WITH CHECK (true);


--
-- Name: webhook_endpoints Service role can manage endpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage endpoints" ON public.webhook_endpoints USING (true) WITH CHECK (true);


--
-- Name: webhook_logs Service role can manage logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage logs" ON public.webhook_logs USING (true) WITH CHECK (true);


--
-- Name: webhook_queue Service role can manage queue; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage queue" ON public.webhook_queue USING (true) WITH CHECK (true);


--
-- Name: incoming_webhook_tokens Service role can manage tokens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage tokens" ON public.incoming_webhook_tokens USING (true) WITH CHECK (true);


--
-- Name: settings Settings are publicly readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Settings are publicly readable" ON public.settings FOR SELECT USING (true);


--
-- Name: daily_page_stats Stats are publicly readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Stats are publicly readable" ON public.daily_page_stats FOR SELECT USING (true);


--
-- Name: session_page_tracking Tracking is publicly readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tracking is publicly readable" ON public.session_page_tracking FOR SELECT USING (true);


--
-- Name: profiles Users can update their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING ((auth.uid() = id));


--
-- Name: profiles Users can view their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated USING ((auth.uid() = id));


--
-- Name: abandoned_carts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.abandoned_carts ENABLE ROW LEVEL SECURITY;

--
-- Name: alert_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.alert_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: conversion_alerts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.conversion_alerts ENABLE ROW LEVEL SECURITY;

--
-- Name: daily_page_stats; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.daily_page_stats ENABLE ROW LEVEL SECURITY;

--
-- Name: daily_product_stats; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.daily_product_stats ENABLE ROW LEVEL SECURITY;

--
-- Name: incoming_webhook_tokens; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.incoming_webhook_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: meta_ad_accounts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.meta_ad_accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: meta_oauth_state; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.meta_oauth_state ENABLE ROW LEVEL SECURITY;

--
-- Name: meta_oauth_tokens; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.meta_oauth_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: presence_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.presence_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: product_click_heatmap; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_click_heatmap ENABLE ROW LEVEL SECURITY;

--
-- Name: product_interactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_interactions ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: session_page_tracking; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.session_page_tracking ENABLE ROW LEVEL SECURITY;

--
-- Name: settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

--
-- Name: transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: user_roles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_endpoints; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.webhook_endpoints ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_queue; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.webhook_queue ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--




COMMIT;