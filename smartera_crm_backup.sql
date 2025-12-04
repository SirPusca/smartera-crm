--
-- PostgreSQL database dump
--

\restrict Eyla99WGTjqU3uUhd77LAavEKLchKqJF5ofRKTrk1y9f85wvNjoIQqSd7TtGZQ4

-- Dumped from database version 16.11 (b740647)
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    description text,
    client_id character varying NOT NULL,
    user_id character varying NOT NULL,
    start_time timestamp without time zone NOT NULL,
    end_time timestamp without time zone NOT NULL,
    location text,
    type text DEFAULT 'primo_appuntamento'::text NOT NULL,
    status text DEFAULT 'programmato'::text NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: clients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clients (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    company_name text NOT NULL,
    contact_name text NOT NULL,
    email text,
    phone text,
    address text,
    city text,
    postal_code text,
    website text,
    notes text,
    status text DEFAULT 'nuovo_lead'::text NOT NULL,
    user_id character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: contacts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contacts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    client_id character varying NOT NULL,
    user_id character varying NOT NULL,
    type text NOT NULL,
    subject text NOT NULL,
    content text,
    outcome text,
    follow_up_date date,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: pipeline_stages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pipeline_stages (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    "order" integer NOT NULL,
    color text DEFAULT '#3B82F6'::text NOT NULL
);


--
-- Name: quotes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quotes (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    quote_number text NOT NULL,
    client_id character varying NOT NULL,
    user_id character varying NOT NULL,
    title text NOT NULL,
    description text,
    category text NOT NULL,
    amount numeric(12,2) NOT NULL,
    status text DEFAULT 'bozza'::text NOT NULL,
    valid_until date,
    pdf_url text,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: sales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sales (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    sale_number text NOT NULL,
    client_id character varying NOT NULL,
    user_id character varying NOT NULL,
    quote_id character varying,
    title text NOT NULL,
    description text,
    category text NOT NULL,
    amount numeric(12,2) NOT NULL,
    commission numeric(12,2),
    sale_date date NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: targets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.targets (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying NOT NULL,
    period text NOT NULL,
    period_start date NOT NULL,
    period_end date NOT NULL,
    appointments_target integer DEFAULT 0 NOT NULL,
    quotes_target integer DEFAULT 0 NOT NULL,
    sales_target integer DEFAULT 0 NOT NULL,
    sales_amount_target numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    full_name text NOT NULL,
    email text NOT NULL,
    role text DEFAULT 'venditore'::text NOT NULL,
    phone text,
    avatar_url text
);


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, title, description, client_id, user_id, start_time, end_time, location, type, status, notes, created_at) FROM stdin;
06fca06e-bec5-4f06-935f-81cdfee1f466	Visita immobile	Primo appuntamento	6cc0ad77-4317-4948-b34c-f60c9e0ffdb5	c88ad979-6e41-451f-b5c1-d2dace5fd3db	2025-12-04 09:00:00	2025-12-04 10:00:00	Via Roma 15	primo_appuntamento	programmato	Il cliente sembra interessato	2025-12-04 10:14:02.751712
32adb8e5-74d2-4630-abed-fd09c9724621	Visita Appartamento Via Venezia	Primo appuntamento con cliente 2	af15cc20-e1c5-4214-9a18-66003e1c69f6	c88ad979-6e41-451f-b5c1-d2dace5fd3db	2025-12-05 10:00:00	2025-12-05 11:00:00	Via Venezia 1	primo_appuntamento	programmato	Il cliente è interessatissimo	2025-12-04 10:23:30.872469
d3f40a9d-a366-43e3-ac94-94010fa910b9	Visita a cliente 3	Descrizione appuntamento	98a8fe47-f20c-40ba-b891-7361aa504817	b6d63c35-2a1d-48e0-a733-d924fcf70265	2025-12-06 09:00:00	2025-12-06 10:00:00	Via bianchi	primo_appuntamento	programmato	Il cliente è brutto	2025-12-04 10:57:47.919363
\.


--
-- Data for Name: clients; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.clients (id, company_name, contact_name, email, phone, address, city, postal_code, website, notes, status, user_id, created_at) FROM stdin;
98fdc340-82b7-41ac-9728-7ed9b402543f	Test Immobiliare nrxohm	Mario Test	test@example.com	+39 02 1234567		Milano			Test client created by playwright	nuovo_lead	c88ad979-6e41-451f-b5c1-d2dace5fd3db	2025-12-03 17:28:01.468024
6cc0ad77-4317-4948-b34c-f60c9e0ffdb5	Test Company 40YQiJ	Test Referente	test@example.com	+39 02 9999999		Milano			Created by playwright test	nuovo_lead	c88ad979-6e41-451f-b5c1-d2dace5fd3db	2025-12-04 10:07:14.505396
af15cc20-e1c5-4214-9a18-66003e1c69f6	Cliente 2	Antonio Bianchi	antonio@nuovocliente.it	234289503285	Via Venezia 6	Milano	20100	https://nuovocliente.it	Il cliente sembra più interessato di quello di prima	nuovo_lead	c88ad979-6e41-451f-b5c1-d2dace5fd3db	2025-12-04 10:22:26.066117
98a8fe47-f20c-40ba-b891-7361aa504817	Cliente 3	Stefano Neri	cliente3@gmail.com	239823957u9	Via Casa sua	Milano 	20100	https://sito3.com		nuovo_lead	b6d63c35-2a1d-48e0-a733-d924fcf70265	2025-12-04 10:57:01.432098
\.


--
-- Data for Name: contacts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contacts (id, client_id, user_id, type, subject, content, outcome, follow_up_date, created_at) FROM stdin;
\.


--
-- Data for Name: pipeline_stages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pipeline_stages (id, name, "order", color) FROM stdin;
baf51250-aedc-4469-826b-143d413c9e4a	Nuovo Lead	0	#6B7280
741437ab-50ec-4d6c-9150-80966137541f	Primo Contatto	1	#3B82F6
518fb765-0de5-4784-8dc8-3b3cbcbe75ed	Appuntamento	2	#F59E0B
3716173b-b81a-4bd7-8403-4767b10dd5b8	Preventivo	3	#8B5CF6
f8984ea5-0ed2-44d0-8bc9-7533b6024d4e	Trattativa	4	#EC4899
4d205e6c-7048-4db7-970c-8da1ea2ef3cd	Venduto	5	#10B981
\.


--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quotes (id, quote_number, client_id, user_id, title, description, category, amount, status, valid_until, pdf_url, notes, created_at) FROM stdin;
356f55e8-72eb-4d7e-a962-73ddc6ea9c22	PRE-001	6cc0ad77-4317-4948-b34c-f60c9e0ffdb5	c88ad979-6e41-451f-b5c1-d2dace5fd3db	Appartamento Via Roma	Preventivo di Acquisto Immobile Via Roma 	immobili_residenziali	500000.00	inviato	2026-01-03		Il cliente sembra ancora interessato	2025-12-04 10:15:08.170454
165c86e2-a0b0-4a69-b1cf-27c587074e2a	PRE-002	98a8fe47-f20c-40ba-b891-7361aa504817	b6d63c35-2a1d-48e0-a733-d924fcf70265	Titolo preventivo	Descrizione Preventivo	immobili_residenziali	100000.00	inviato	2026-01-03		Il cliente è brutto	2025-12-04 10:58:14.942902
\.


--
-- Data for Name: sales; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sales (id, sale_number, client_id, user_id, quote_id, title, description, category, amount, commission, sale_date, notes, created_at) FROM stdin;
88ab8e9c-aad2-4852-b67d-3787479b9fe9	VEN-001	6cc0ad77-4317-4948-b34c-f60c9e0ffdb5	c88ad979-6e41-451f-b5c1-d2dace5fd3db	\N	Vendita test	\N	immobili_residenziali	250000.00	7500.00	2025-12-04	Test	2025-12-04 10:19:45.810214
7c4d0560-5006-4277-b478-54881fde8ff6	VEN-001	98a8fe47-f20c-40ba-b891-7361aa504817	b6d63c35-2a1d-48e0-a733-d924fcf70265	165c86e2-a0b0-4a69-b1cf-27c587074e2a	Titolo preventivo	Descrizione Vendita	immobili_residenziali	100000.00	0.00	2025-12-04	Note	2025-12-04 11:02:31.539494
\.


--
-- Data for Name: targets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.targets (id, user_id, period, period_start, period_end, appointments_target, quotes_target, sales_target, sales_amount_target, created_at) FROM stdin;
b69b2b65-c9c5-491b-aaec-809ea4d73a05	c88ad979-6e41-451f-b5c1-d2dace5fd3db	monthly	2026-01-01	2026-01-31	20	15	8	150000.00	2025-12-04 10:06:18.404292
c1e21af5-fbf9-4354-931d-f37d11355831	c88ad979-6e41-451f-b5c1-d2dace5fd3db	monthly	2026-01-01	2026-01-31	25	20	10	200000.00	2025-12-04 10:09:37.675777
6f73a2d8-deab-458c-8617-62cbd8343e2f	c88ad979-6e41-451f-b5c1-d2dace5fd3db	monthly	2026-01-01	2026-01-31	30	20	10	300000.00	2025-12-04 10:10:46.487244
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, username, password, full_name, email, role, phone, avatar_url) FROM stdin;
c88ad979-6e41-451f-b5c1-d2dace5fd3db	demo	demo123	Mario Rossi	mario.rossi@immobiliare.it	venditore	+39 02 1234567	\N
874c94cc-8835-4206-907d-dd8429e3ea37	immobilclub	$2b$10$MbF3l7SgOcxcKZNuMYCRnOgKV9V.MwxTgBY2WrFuESmwPoUfRe1SC	Immobilclub	puscastanislav@gmail.com	admin		\N
b6d63c35-2a1d-48e0-a733-d924fcf70265	Sir_Pusca	$2b$10$i4BatVfEjge/6imEt68mq.EH0PQzQTZwHLQzNtOEYUKsekiyLgDhK	Stanislav Pusca	luomochiamatocontratto@gmail.com	venditore	3202292929	\N
\.


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: contacts contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_pkey PRIMARY KEY (id);


--
-- Name: pipeline_stages pipeline_stages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pipeline_stages
    ADD CONSTRAINT pipeline_stages_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_pkey PRIMARY KEY (id);


--
-- Name: sales sales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_pkey PRIMARY KEY (id);


--
-- Name: targets targets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.targets
    ADD CONSTRAINT targets_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: appointments appointments_client_id_clients_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_client_id_clients_id_fk FOREIGN KEY (client_id) REFERENCES public.clients(id);


--
-- Name: appointments appointments_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: clients clients_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: contacts contacts_client_id_clients_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_client_id_clients_id_fk FOREIGN KEY (client_id) REFERENCES public.clients(id);


--
-- Name: contacts contacts_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: quotes quotes_client_id_clients_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_client_id_clients_id_fk FOREIGN KEY (client_id) REFERENCES public.clients(id);


--
-- Name: quotes quotes_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: sales sales_client_id_clients_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_client_id_clients_id_fk FOREIGN KEY (client_id) REFERENCES public.clients(id);


--
-- Name: sales sales_quote_id_quotes_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_quote_id_quotes_id_fk FOREIGN KEY (quote_id) REFERENCES public.quotes(id);


--
-- Name: sales sales_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: targets targets_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.targets
    ADD CONSTRAINT targets_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict Eyla99WGTjqU3uUhd77LAavEKLchKqJF5ofRKTrk1y9f85wvNjoIQqSd7TtGZQ4

