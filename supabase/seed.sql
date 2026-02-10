SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- \restrict dIhVkLzju3Jleog1GqXIBKUGqlEVaXOnRnU8egQWWZbqeqbqZAXCx50rq1r3s1d

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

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
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."users" ("instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "invited_at", "confirmation_token", "confirmation_sent_at", "recovery_token", "recovery_sent_at", "email_change_token_new", "email_change", "email_change_sent_at", "last_sign_in_at", "raw_app_meta_data", "raw_user_meta_data", "is_super_admin", "created_at", "updated_at", "phone", "phone_confirmed_at", "phone_change", "phone_change_token", "phone_change_sent_at", "email_change_token_current", "email_change_confirm_status", "banned_until", "reauthentication_token", "reauthentication_sent_at", "is_sso_user", "deleted_at", "is_anonymous") VALUES
	('00000000-0000-0000-0000-000000000000', '9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', 'authenticated', 'authenticated', 'agent3@example.com', '$2a$10$CTANOYHfEIYQv.9HJnJh0u5VzHv4Xa2/D0oTxIInaLDDRrfuYkgDa', '2025-12-19 07:26:47.923827+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 07:26:47.915927+00', '2025-12-19 07:26:47.924554+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '274e5966-942e-40f6-8ab3-0a71a5c65604', 'authenticated', 'authenticated', 'agent12@example.com', '$2a$10$ZrSerbIK9YSIn3YxkQ9FPuZvgfx99RbrtDYujMvziERJy0ev5upQS', '2025-12-19 11:45:06.672343+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 11:45:06.61545+00', '2025-12-19 11:45:06.673978+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'c14f8431-75c5-4a76-aa88-c43f65082404', 'authenticated', 'authenticated', 'agent5@example.com', '$2a$10$oh5UeiGPUyuQy14AAxyhYexPmimKWx.2emFT1eTb5vF3pzenAaloi', '2025-12-22 11:23:34.030988+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-22 11:23:34.001358+00', '2025-12-22 11:23:34.031972+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'e8ec6f5c-108a-44f3-ae2d-e4d6d933e6cb', 'authenticated', 'authenticated', 'test1@example.com', '$2a$10$Rj3.6McJd7FRTeDBbTktHuFM.p8Ve4AjCbUS7qzf18Kd8OZBZ7nsm', '2025-12-29 09:10:11.56788+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-29 09:10:11.533752+00', '2025-12-29 09:10:11.570117+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'authenticated', 'authenticated', 'test@example.com', '$2a$10$JDGiDpwxuAqTJbCn9blSO.UB.I9RCaaN7YlUUlEts9Z9wdjZpVXs.', '2025-12-29 08:35:21.331431+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-13 12:13:26.690673+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-29 08:35:21.301501+00', '2026-01-13 12:13:26.734047+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', 'authenticated', 'authenticated', 'agent@example.com', '$2a$10$EQxbwBySkBPST2DrjTwyTOWIU6wsABzUe.kEZvHxdQj5pqvQCajvy', '2025-12-19 07:26:19.544072+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-13 19:16:26.810527+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 07:26:19.514962+00', '2026-01-13 19:16:26.815521+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '5720058c-70ce-4524-9082-8ae459137c28', 'authenticated', 'authenticated', 'agent2@example.com', '$2a$10$P1HBiLIq7lfvfNWZzIVmbeBZp2130KP1C8LuRMnLQhTPsN326UUuq', '2025-12-19 07:26:32.752686+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 07:26:32.744598+00', '2025-12-24 09:44:41.805146+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', 'authenticated', 'authenticated', 'admin@gzwholesaleclub.com', '$2a$10$19R45mIQN4uKdQDojkdBw.XHAMf4jjGwwOH7HMq5Gx/v8xtM4d.wy', '2026-01-22 11:37:10.006724+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-30 06:29:21.519336+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2026-01-22 11:37:09.974821+00', '2026-01-30 07:04:23.858399+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '{"sub": "6d7b87f6-7802-4b8d-a08a-e9e6171595a5", "email": "agent@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:26:19.537187+00', '2025-12-19 07:26:19.537246+00', '2025-12-19 07:26:19.537246+00', 'd7c604b8-a3f6-4a0f-af87-96018a75f3b6'),
	('5720058c-70ce-4524-9082-8ae459137c28', '5720058c-70ce-4524-9082-8ae459137c28', '{"sub": "5720058c-70ce-4524-9082-8ae459137c28", "email": "agent2@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:26:32.75067+00', '2025-12-19 07:26:32.750725+00', '2025-12-19 07:26:32.750725+00', '8eb2237f-1117-4a60-9f37-c4a12b436033'),
	('9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', '9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', '{"sub": "9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562", "email": "agent3@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:26:47.919357+00', '2025-12-19 07:26:47.919406+00', '2025-12-19 07:26:47.919406+00', '5c8dab01-3511-473a-acd5-cb48883e1e3a'),
	('274e5966-942e-40f6-8ab3-0a71a5c65604', '274e5966-942e-40f6-8ab3-0a71a5c65604', '{"sub": "274e5966-942e-40f6-8ab3-0a71a5c65604", "email": "agent12@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 11:45:06.667185+00', '2025-12-19 11:45:06.667253+00', '2025-12-19 11:45:06.667253+00', '0b46ab69-3efd-4189-af89-86019ff7ea7b'),
	('c14f8431-75c5-4a76-aa88-c43f65082404', 'c14f8431-75c5-4a76-aa88-c43f65082404', '{"sub": "c14f8431-75c5-4a76-aa88-c43f65082404", "email": "agent5@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-22 11:23:34.024067+00', '2025-12-22 11:23:34.024126+00', '2025-12-22 11:23:34.024126+00', '42705387-51ea-4dae-9608-ff096e0c7da6'),
	('ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '{"sub": "ffe41a87-ed53-4524-bfc1-aa4d3b3408cb", "email": "test@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-29 08:35:21.327448+00', '2025-12-29 08:35:21.327509+00', '2025-12-29 08:35:21.327509+00', '7591bd8b-fa03-49e6-b1bd-4916fa2326d9'),
	('e8ec6f5c-108a-44f3-ae2d-e4d6d933e6cb', 'e8ec6f5c-108a-44f3-ae2d-e4d6d933e6cb', '{"sub": "e8ec6f5c-108a-44f3-ae2d-e4d6d933e6cb", "email": "test1@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-29 09:10:11.560299+00', '2025-12-29 09:10:11.560368+00', '2025-12-29 09:10:11.560368+00', '325cab81-5836-4ab9-9bb5-dbae43512b91'),
	('69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '{"sub": "69a77ac0-6f46-4c58-ac26-24bf2d5710e1", "email": "admin@gzwholesaleclub.com", "email_verified": false, "phone_verified": false}', 'email', '2026-01-22 11:37:09.998906+00', '2026-01-22 11:37:09.998994+00', '2026-01-22 11:37:09.998994+00', '1c24c71a-bcb8-4828-a775-ddce414325b1');


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."sessions" ("id", "user_id", "created_at", "updated_at", "factor_id", "aal", "not_after", "refreshed_at", "user_agent", "ip", "tag", "oauth_client_id", "refresh_token_hmac_key", "refresh_token_counter", "scopes") VALUES
	('64d0f471-eff6-493d-a609-edf50664df81', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '2026-01-30 06:29:21.519451+00', '2026-01-30 06:29:21.519451+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '103.42.196.88', NULL, NULL, NULL, NULL, NULL),
	('30e0a874-2362-4e05-ab5f-55e78f449402', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '2026-01-30 06:05:06.637299+00', '2026-01-30 07:04:23.868334+00', NULL, 'aal1', NULL, '2026-01-30 07:04:23.866786', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '103.42.196.88', NULL, NULL, NULL, NULL, NULL),
	('ccf00ba4-31cf-4c14-8a41-0756ffd75715', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-12 08:59:47.060837+00', '2026-01-12 08:59:47.060837+00', NULL, 'aal1', NULL, NULL, 'Dart/3.9 (dart:io)', '49.47.192.150', NULL, NULL, NULL, NULL, NULL),
	('be4fb24d-1fa5-4bbc-ac75-e573976e6ece', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-12 09:01:05.481404+00', '2026-01-12 09:01:05.481404+00', NULL, 'aal1', NULL, NULL, 'Dart/3.9 (dart:io)', '49.47.192.150', NULL, NULL, NULL, NULL, NULL),
	('0f8bda3a-bd33-404b-8723-953e7d1ed5b3', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2025-12-29 18:21:18.885208+00', '2025-12-29 18:21:18.885208+00', NULL, 'aal1', NULL, NULL, 'curl/8.7.1', '117.243.246.229', NULL, NULL, NULL, NULL, NULL),
	('177c4d4a-b756-4a00-b55e-c8ee5c71cc3a', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2025-12-29 18:22:13.006869+00', '2025-12-29 18:22:13.006869+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.246.229', NULL, NULL, NULL, NULL, NULL),
	('672f1b46-ae81-4d19-9808-aca3f6b627d4', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-12 10:59:11.334438+00', '2026-01-13 11:03:42.519922+00', NULL, 'aal1', NULL, '2026-01-13 11:03:42.519817', 'Dart/3.9 (dart:io)', '49.47.195.82', NULL, NULL, NULL, NULL, NULL),
	('58ca34f5-4865-4a19-99ef-5961758bb22b', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2025-12-30 06:31:08.794867+00', '2025-12-30 06:31:08.794867+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('09f2559f-53cf-45bc-83ad-1a4edabaaffa', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-12 10:24:07.519686+00', '2026-01-12 10:24:07.519686+00', NULL, 'aal1', NULL, NULL, 'Dart/3.9 (dart:io)', '49.47.192.150', NULL, NULL, NULL, NULL, NULL),
	('4b7f3edc-c48a-414d-a96d-c17e94011b2a', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2025-12-30 07:43:40.237681+00', '2025-12-30 07:43:40.237681+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('dcf7a200-fc06-4505-8f75-7f6d6fe3186d', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2026-01-12 11:17:19.612924+00', '2026-01-12 11:17:19.612924+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.88', NULL, NULL, NULL, NULL, NULL),
	('0741bb1f-84fb-4122-b0a4-c5cff832758f', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-12 11:19:25.817885+00', '2026-01-12 11:19:25.817885+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.88', NULL, NULL, NULL, NULL, NULL),
	('04e3c557-467a-4e44-877d-85743d40f43f', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2025-12-30 08:35:51.457147+00', '2025-12-30 08:35:51.457147+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('71face34-7093-4794-87a6-40b19cae35f9', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2025-12-30 08:43:41.432469+00', '2025-12-30 08:43:41.432469+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('11d1ee1a-39de-4087-97ad-2acd02b16aa3', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2025-12-30 08:44:12.709728+00', '2025-12-30 08:44:12.709728+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('ed8d5419-042c-45ba-8efb-e412556c0df6', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2026-01-13 12:13:26.691394+00', '2026-01-13 12:13:26.691394+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.64', NULL, NULL, NULL, NULL, NULL),
	('16498855-8f1b-4016-a6d3-952612f3aa9b', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2025-12-30 10:22:40.248179+00', '2025-12-30 10:22:40.248179+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('021100ab-0ff8-4592-99cf-91fef5d6ff98', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2025-12-30 10:24:28.661929+00', '2025-12-30 10:24:28.661929+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '117.243.243.114', NULL, NULL, NULL, NULL, NULL),
	('baf67fd0-03d3-454d-9314-a8eb131bbbf2', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-13 19:14:52.917078+00', '2026-01-13 19:14:52.917078+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.64', NULL, NULL, NULL, NULL, NULL),
	('830f1b32-8ed5-4aed-bc96-fef3a8da1131', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-13 19:15:03.907443+00', '2026-01-13 19:15:03.907443+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.64', NULL, NULL, NULL, NULL, NULL),
	('639c15f7-4d80-42ec-a4a2-0edff4a8aa2e', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-13 19:16:26.81063+00', '2026-01-13 19:16:26.81063+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.64', NULL, NULL, NULL, NULL, NULL),
	('da296057-bd9a-4a47-aaa4-8f08b666bdc8', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-13 05:17:29.127974+00', '2026-01-13 05:17:29.127974+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.66', NULL, NULL, NULL, NULL, NULL),
	('83764a02-bc71-479a-8bcc-8de82825c757', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '2026-01-13 05:23:32.378628+00', '2026-01-13 05:23:32.378628+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.66', NULL, NULL, NULL, NULL, NULL),
	('a271ac2f-b2d6-4e80-8602-39f0fa59e875', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2026-01-13 06:20:02.508663+00', '2026-01-13 06:20:02.508663+00', NULL, 'aal1', NULL, NULL, 'PostmanRuntime/7.51.0', '103.42.196.81', NULL, NULL, NULL, NULL, NULL),
	('850e59de-bae3-4ac2-98d7-376897b1bb1b', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '2026-01-22 23:33:36.880745+00', '2026-01-27 20:12:28.803651+00', NULL, 'aal1', NULL, '2026-01-27 20:12:28.803528', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', '173.34.254.154', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('0f8bda3a-bd33-404b-8723-953e7d1ed5b3', '2025-12-29 18:21:18.942149+00', '2025-12-29 18:21:18.942149+00', 'password', '51fabee1-8d17-48e6-8dfd-05748c4f98a9'),
	('177c4d4a-b756-4a00-b55e-c8ee5c71cc3a', '2025-12-29 18:22:13.009174+00', '2025-12-29 18:22:13.009174+00', 'password', '04a5fba4-4c36-4924-8708-5e3e48468f41'),
	('58ca34f5-4865-4a19-99ef-5961758bb22b', '2025-12-30 06:31:08.841539+00', '2025-12-30 06:31:08.841539+00', 'password', 'b9220377-b68c-4bbf-8fcc-0c41cf85ecd7'),
	('4b7f3edc-c48a-414d-a96d-c17e94011b2a', '2025-12-30 07:43:40.278787+00', '2025-12-30 07:43:40.278787+00', 'password', '0b89f9f5-33d1-41d0-8703-1cabe9c0c86f'),
	('04e3c557-467a-4e44-877d-85743d40f43f', '2025-12-30 08:35:51.495019+00', '2025-12-30 08:35:51.495019+00', 'password', 'cb862a74-9362-41a3-9b25-56a2f236ed82'),
	('71face34-7093-4794-87a6-40b19cae35f9', '2025-12-30 08:43:41.437641+00', '2025-12-30 08:43:41.437641+00', 'password', 'b68221b5-ec43-4fab-b10f-24e9b519a73f'),
	('11d1ee1a-39de-4087-97ad-2acd02b16aa3', '2025-12-30 08:44:12.712388+00', '2025-12-30 08:44:12.712388+00', 'password', 'a897a704-3695-4c48-90d7-e7c7a8d3cc3e'),
	('16498855-8f1b-4016-a6d3-952612f3aa9b', '2025-12-30 10:22:40.344437+00', '2025-12-30 10:22:40.344437+00', 'password', '4faa721e-9876-48b8-83ba-bc9be3cc86a3'),
	('021100ab-0ff8-4592-99cf-91fef5d6ff98', '2025-12-30 10:24:28.66693+00', '2025-12-30 10:24:28.66693+00', 'password', '55e3f9fb-a3a7-44b6-be61-8639c3f9014b'),
	('ccf00ba4-31cf-4c14-8a41-0756ffd75715', '2026-01-12 08:59:47.086019+00', '2026-01-12 08:59:47.086019+00', 'password', 'ac384e5a-fec8-4ef7-a15b-c9c0b73bbb34'),
	('be4fb24d-1fa5-4bbc-ac75-e573976e6ece', '2026-01-12 09:01:05.488857+00', '2026-01-12 09:01:05.488857+00', 'password', 'ae0435ae-5e7f-43b9-be19-7ca4700f6c8f'),
	('09f2559f-53cf-45bc-83ad-1a4edabaaffa', '2026-01-12 10:24:07.530983+00', '2026-01-12 10:24:07.530983+00', 'password', 'bd96ab4d-597f-482f-86b3-fc3c2a624f1c'),
	('672f1b46-ae81-4d19-9808-aca3f6b627d4', '2026-01-12 10:59:11.416792+00', '2026-01-12 10:59:11.416792+00', 'password', '74556e32-119e-4c64-b418-13ac4720841f'),
	('dcf7a200-fc06-4505-8f75-7f6d6fe3186d', '2026-01-12 11:17:19.646203+00', '2026-01-12 11:17:19.646203+00', 'password', '22a5b82e-5da0-4ede-b36b-d4cbed50dbda'),
	('0741bb1f-84fb-4122-b0a4-c5cff832758f', '2026-01-12 11:19:25.826967+00', '2026-01-12 11:19:25.826967+00', 'password', '47462dfa-e924-4da7-a5c1-79ac81525f28'),
	('da296057-bd9a-4a47-aaa4-8f08b666bdc8', '2026-01-13 05:17:29.155341+00', '2026-01-13 05:17:29.155341+00', 'password', '05da1d62-2fcc-46db-b560-c802c6b15089'),
	('83764a02-bc71-479a-8bcc-8de82825c757', '2026-01-13 05:23:32.38475+00', '2026-01-13 05:23:32.38475+00', 'password', '43b15bb2-eecd-4409-a5df-dc60dfa224fd'),
	('a271ac2f-b2d6-4e80-8602-39f0fa59e875', '2026-01-13 06:20:02.5362+00', '2026-01-13 06:20:02.5362+00', 'password', 'b428733e-2116-43ea-94e5-e513a7a6bbd7'),
	('ed8d5419-042c-45ba-8efb-e412556c0df6', '2026-01-13 12:13:26.735419+00', '2026-01-13 12:13:26.735419+00', 'password', '7c7e81d6-6c36-4ac0-aa56-b281984cbc35'),
	('baf67fd0-03d3-454d-9314-a8eb131bbbf2', '2026-01-13 19:14:52.973017+00', '2026-01-13 19:14:52.973017+00', 'password', 'df9291a9-effb-48ea-8087-c7a9fd7f7b59'),
	('830f1b32-8ed5-4aed-bc96-fef3a8da1131', '2026-01-13 19:15:03.910782+00', '2026-01-13 19:15:03.910782+00', 'password', '5aaa022b-70a9-4e94-ae29-3539189c921f'),
	('639c15f7-4d80-42ec-a4a2-0edff4a8aa2e', '2026-01-13 19:16:26.817475+00', '2026-01-13 19:16:26.817475+00', 'password', 'd16e391c-70eb-4008-8dbc-116b705cbf24'),
	('850e59de-bae3-4ac2-98d7-376897b1bb1b', '2026-01-22 23:33:36.976988+00', '2026-01-22 23:33:36.976988+00', 'password', '6d164155-86d3-416f-8605-c65f4120bbfa'),
	('30e0a874-2362-4e05-ab5f-55e78f449402', '2026-01-30 06:05:06.720805+00', '2026-01-30 06:05:06.720805+00', 'password', '9e927f7b-0ff5-47e1-a23f-3d9f65ed312a'),
	('64d0f471-eff6-493d-a609-edf50664df81', '2026-01-30 06:29:21.556302+00', '2026-01-30 06:29:21.556302+00', 'password', '8c54b831-e881-40fb-95ae-91ccdf3cdf92');


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."refresh_tokens" ("instance_id", "id", "token", "user_id", "revoked", "created_at", "updated_at", "parent", "session_id") VALUES
	('00000000-0000-0000-0000-000000000000', 277, 'dkkob6clfdbt', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-13 19:14:52.948431+00', '2026-01-13 19:14:52.948431+00', NULL, 'baf67fd0-03d3-454d-9314-a8eb131bbbf2'),
	('00000000-0000-0000-0000-000000000000', 219, 'ewmjuhnsajls', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2025-12-30 06:31:08.820482+00', '2025-12-30 06:31:08.820482+00', NULL, '58ca34f5-4865-4a19-99ef-5961758bb22b'),
	('00000000-0000-0000-0000-000000000000', 278, '2la34kfv4kv6', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-13 19:15:03.908613+00', '2026-01-13 19:15:03.908613+00', NULL, '830f1b32-8ed5-4aed-bc96-fef3a8da1131'),
	('00000000-0000-0000-0000-000000000000', 279, 'jovh2o4gqksb', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-13 19:16:26.813446+00', '2026-01-13 19:16:26.813446+00', NULL, '639c15f7-4d80-42ec-a4a2-0edff4a8aa2e'),
	('00000000-0000-0000-0000-000000000000', 221, '3z2sinctzjwz', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2025-12-30 07:43:40.260515+00', '2025-12-30 07:43:40.260515+00', NULL, '4b7f3edc-c48a-414d-a96d-c17e94011b2a'),
	('00000000-0000-0000-0000-000000000000', 223, 'j65duayqqnk2', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2025-12-30 08:35:51.479373+00', '2025-12-30 08:35:51.479373+00', NULL, '04e3c557-467a-4e44-877d-85743d40f43f'),
	('00000000-0000-0000-0000-000000000000', 224, 'enpfun7mv2uu', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2025-12-30 08:43:41.43542+00', '2025-12-30 08:43:41.43542+00', NULL, '71face34-7093-4794-87a6-40b19cae35f9'),
	('00000000-0000-0000-0000-000000000000', 225, 'poi5jqhuevtn', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2025-12-30 08:44:12.710981+00', '2025-12-30 08:44:12.710981+00', NULL, '11d1ee1a-39de-4087-97ad-2acd02b16aa3'),
	('00000000-0000-0000-0000-000000000000', 228, 'p53mw7orqnsb', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2025-12-30 10:22:40.29797+00', '2025-12-30 10:22:40.29797+00', NULL, '16498855-8f1b-4016-a6d3-952612f3aa9b'),
	('00000000-0000-0000-0000-000000000000', 229, 'lif4httkqel7', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2025-12-30 10:24:28.663605+00', '2025-12-30 10:24:28.663605+00', NULL, '021100ab-0ff8-4592-99cf-91fef5d6ff98'),
	('00000000-0000-0000-0000-000000000000', 288, 'y5z5tpv6yyya', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', true, '2026-01-22 23:33:36.932445+00', '2026-01-24 18:16:45.027601+00', NULL, '850e59de-bae3-4ac2-98d7-376897b1bb1b'),
	('00000000-0000-0000-0000-000000000000', 289, 'x5zs2aexe4sd', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', true, '2026-01-24 18:16:45.060044+00', '2026-01-27 00:04:55.582732+00', 'y5z5tpv6yyya', '850e59de-bae3-4ac2-98d7-376897b1bb1b'),
	('00000000-0000-0000-0000-000000000000', 290, 'euphluym2acm', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', true, '2026-01-27 00:04:55.612962+00', '2026-01-27 20:12:28.761335+00', 'x5zs2aexe4sd', '850e59de-bae3-4ac2-98d7-376897b1bb1b'),
	('00000000-0000-0000-0000-000000000000', 291, 'v64xjzlsnfcy', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', false, '2026-01-27 20:12:28.786799+00', '2026-01-27 20:12:28.786799+00', 'euphluym2acm', '850e59de-bae3-4ac2-98d7-376897b1bb1b'),
	('00000000-0000-0000-0000-000000000000', 293, '4cxxmavb4nnz', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', false, '2026-01-30 06:29:21.536863+00', '2026-01-30 06:29:21.536863+00', NULL, '64d0f471-eff6-493d-a609-edf50664df81'),
	('00000000-0000-0000-0000-000000000000', 292, 'qvfsekepu43o', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', true, '2026-01-30 06:05:06.683594+00', '2026-01-30 07:04:23.82769+00', NULL, '30e0a874-2362-4e05-ab5f-55e78f449402'),
	('00000000-0000-0000-0000-000000000000', 294, '5ap6n2k4a2kx', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', false, '2026-01-30 07:04:23.845673+00', '2026-01-30 07:04:23.845673+00', 'qvfsekepu43o', '30e0a874-2362-4e05-ab5f-55e78f449402'),
	('00000000-0000-0000-0000-000000000000', 240, 'crekruxehahu', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-12 08:59:47.076317+00', '2026-01-12 08:59:47.076317+00', NULL, 'ccf00ba4-31cf-4c14-8a41-0756ffd75715'),
	('00000000-0000-0000-0000-000000000000', 241, 'slcixkp7ohsg', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-12 09:01:05.483962+00', '2026-01-12 09:01:05.483962+00', NULL, 'be4fb24d-1fa5-4bbc-ac75-e573976e6ece'),
	('00000000-0000-0000-0000-000000000000', 213, 'xldrxxlzvewj', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2025-12-29 18:21:18.915839+00', '2025-12-29 18:21:18.915839+00', NULL, '0f8bda3a-bd33-404b-8723-953e7d1ed5b3'),
	('00000000-0000-0000-0000-000000000000', 214, 'lwwa3fv6pthv', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2025-12-29 18:22:13.007859+00', '2025-12-29 18:22:13.007859+00', NULL, '177c4d4a-b756-4a00-b55e-c8ee5c71cc3a'),
	('00000000-0000-0000-0000-000000000000', 247, 'jh23g6ahbni5', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-12 10:24:07.529723+00', '2026-01-12 10:24:07.529723+00', NULL, '09f2559f-53cf-45bc-83ad-1a4edabaaffa'),
	('00000000-0000-0000-0000-000000000000', 249, 'emark3ltcfjt', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2026-01-12 11:17:19.627153+00', '2026-01-12 11:17:19.627153+00', NULL, 'dcf7a200-fc06-4505-8f75-7f6d6fe3186d'),
	('00000000-0000-0000-0000-000000000000', 250, 'k5jb5gixaype', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-12 11:19:25.824936+00', '2026-01-12 11:19:25.824936+00', NULL, '0741bb1f-84fb-4122-b0a4-c5cff832758f'),
	('00000000-0000-0000-0000-000000000000', 248, 'syfcno6kht2m', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-12 10:59:11.377552+00', '2026-01-12 11:58:37.552961+00', NULL, '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 252, 'cglrp6qul6zl', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-12 11:58:37.557932+00', '2026-01-12 12:58:35.067531+00', 'syfcno6kht2m', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 254, 'cpr7airbqp23', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-12 12:58:35.091317+00', '2026-01-12 13:58:02.592903+00', 'cglrp6qul6zl', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 255, 'ztxj6u5muv4g', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-12 13:58:02.61924+00', '2026-01-13 05:06:07.535477+00', 'cpr7airbqp23', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 259, 'wetth3qvpxnr', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-13 05:17:29.143445+00', '2026-01-13 05:17:29.143445+00', NULL, 'da296057-bd9a-4a47-aaa4-8f08b666bdc8'),
	('00000000-0000-0000-0000-000000000000', 260, 'pq7emga4f6fq', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2026-01-13 05:23:32.381693+00', '2026-01-13 05:23:32.381693+00', NULL, '83764a02-bc71-479a-8bcc-8de82825c757'),
	('00000000-0000-0000-0000-000000000000', 258, '73mnza2xsw5s', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-13 05:06:07.554811+00', '2026-01-13 06:05:38.823874+00', 'ztxj6u5muv4g', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 262, 'yclu4vjqw2lg', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-13 06:20:02.523352+00', '2026-01-13 06:20:02.523352+00', NULL, 'a271ac2f-b2d6-4e80-8602-39f0fa59e875'),
	('00000000-0000-0000-0000-000000000000', 261, 'wvoukjcal2jv', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-13 06:05:38.831028+00', '2026-01-13 07:05:05.746455+00', '73mnza2xsw5s', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 265, 'litxdud7xcha', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-13 07:05:05.771654+00', '2026-01-13 08:04:48.801987+00', 'wvoukjcal2jv', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 267, 'ycafppmyghqy', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-13 08:04:48.821108+00', '2026-01-13 09:04:28.340176+00', 'litxdud7xcha', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 269, 'gpplqcbhpwej', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-13 09:04:28.361447+00', '2026-01-13 10:04:03.389843+00', 'ycafppmyghqy', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 271, '4dqs4hkouelz', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', true, '2026-01-13 10:04:03.402403+00', '2026-01-13 11:03:42.47135+00', 'gpplqcbhpwej', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 272, 'ma32xdioeddf', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', false, '2026-01-13 11:03:42.494696+00', '2026-01-13 11:03:42.494696+00', '4dqs4hkouelz', '672f1b46-ae81-4d19-9808-aca3f6b627d4'),
	('00000000-0000-0000-0000-000000000000', 274, 'gg4awxihpn3f', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', false, '2026-01-13 12:13:26.713861+00', '2026-01-13 12:13:26.713861+00', NULL, 'ed8d5419-042c-45ba-8efb-e412556c0df6');


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: banners; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."banners" ("id", "title", "image", "is_active", "is_deleted", "created_at", "updated_at") VALUES
	('9a8feeca-d7b0-4261-8599-14af9da51acf', 'banner 2', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/banner/d174d1f4-bd40-44fb-a384-4d4d0d0921ea.png', true, true, '2025-12-24 09:36:39.240358+00', '2025-12-24 09:36:39.240358+00'),
	('d0fe2e01-f45d-482b-a9d1-52edc1bd91f7', 'banner 1', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/banner/f454a104-7d6d-4c12-9827-9f67d4e09652.png', true, false, '2025-12-23 05:46:42.481115+00', '2025-12-23 05:46:42.481115+00');


--
-- Data for Name: brands; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."brands" ("id", "name_en", "name_fr", "is_deleted", "created_at", "updated_at", "is_active", "image") VALUES
	('8637e95b-a479-4f72-98cd-1961165e07fd', 'Coca-Cola', 'Coca-Cola', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/ec727f05-6eed-45a3-98d2-caa7a722825f.png'),
	('4788b058-bd22-438e-8a44-7c62de74992e', 'Dove', 'Dove', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/ab4da828-d1c9-44db-85db-06d9025df588.png'),
	('7c07b4d4-b954-47e7-b8f2-b6308703cefd', 'Head & Shoulders', 'Head & Shoulders', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/80d259ff-fa4e-43a5-a75f-298f01c9d783.jpg'),
	('6612fb9b-6c6c-47d6-982a-0cec75508ee7', 'Lays', 'Lay’s', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/ad347e9f-5c66-439d-9007-7c41e880092f.webp'),
	('0b154239-4b11-4867-bb88-5ba3848c5c73', 'Lizol', 'Lizol', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/59155e75-8596-42f4-a3e9-0307f245e34a.jpg'),
	('448064eb-e62d-4ec0-8130-dd6b7bd2b6d5', 'Tropicana', 'Tropicana', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/4d389231-537b-4a58-94df-12583dd1f786.jpg'),
	('a7b81076-a1a2-45e4-9965-0c3764aef758', 'Vim', 'Vim', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/018ceccb-ae5a-42c0-b9f7-afb0110d2f7f.png'),
	('c4c3a7f0-d996-4127-9f48-e96417cc8934', 'India Gate', 'India Gate', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/7bd6062d-d592-4b5f-99bb-434dac2b7c34.jpg'),
	('1291f1f4-6783-473f-bb38-fae211beeafe', 'Aashirvaad', 'Aashirvaad', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/9b716b52-50a2-49db-aa86-713895f7754e.webp'),
	('89374730-a215-4039-ab36-3b9761e91c3e', 'Britannia', 'Britannia', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/9dc595d5-a66c-4b9a-84d3-e573b14f3d52.png');


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."categories" ("name_en", "name_fr", "is_deleted", "created_at", "updated_at", "id", "is_active") VALUES
	('Groceries', 'Épicerie', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', true),
	('Household Essentials', 'Articles ménagers', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'ddf38e7a-f4bc-4d8c-b77f-a8491ec412d4', true),
	('Personal Care', 'Soins personnels', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'e203c7f6-5740-4c93-84ad-4bde286635b0', true),
	('Snacks', 'Collations', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', '8aff71d1-0191-4165-85c3-8b87dac3e719', true),
	('Beverages', 'Boissons', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'b0c2136b-ccfe-4ea7-8fda-b9862039eaea', true);


--
-- Data for Name: pickup_locations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."pickup_locations" ("id", "name", "address", "is_deleted", "agent_user_id", "created_at", "is_active") VALUES
	('bb2a5380-e96d-4950-8381-0c673d14f5cb', 'Downtown Branch', '12 Market Road, Downtown', false, NULL, '2025-12-19 07:31:09.545627+00', true),
	('b6501dce-5b8e-420c-a5e6-390c6e3fd135', 'North Zone Branch', '88 North Street, North Zone', false, NULL, '2025-12-19 07:31:09.545627+00', true),
	('2de4b345-59db-4002-a1fd-e3291caeca90', 'City Center Branch', '45 Central Avenue, City Center', false, '274e5966-942e-40f6-8ab3-0a71a5c65604', '2025-12-19 07:31:09.545627+00', true),
	('5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'Airport Branch', 'Terminal 2, Airport Road', false, '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2025-12-19 07:31:09.545627+00', true);


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."products" ("id", "image_url", "name_en", "name_fr", "price", "points_earned", "stock_quantity", "is_deleted", "created_at", "updated_at", "category_id", "brand_id", "is_active", "quantity_label") VALUES
	('f70f16f8-d65c-408b-979d-1fd9f6e71c11', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/juice.avif', 'Orange Juice 1L', 'Jus d’orange 1L', 3.20, 2, 148, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'b0c2136b-ccfe-4ea7-8fda-b9862039eaea', '448064eb-e62d-4ec0-8130-dd6b7bd2b6d5', true, '1L'),
	('77813736-5aa3-457d-b524-2b492ecb75a7', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/4cb3b602-462a-4181-a709-82d8bc18d855.webp', 'test product', 'new prod', 20.00, 2, 3, false, '2026-01-30 06:51:23.421353+00', '2026-01-30 06:51:23.421353+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', '89374730-a215-4039-ab36-3b9761e91c3e', true, '200g'),
	('38fad0cc-ac35-4f32-aceb-7c2f26340f43', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/shampoo.avif', 'Anti-Dandruff Shampoo', 'Shampooing antipelliculaire', 4.50, 3, 9, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'e203c7f6-5740-4c93-84ad-4bde286635b0', '7c07b4d4-b954-47e7-b8f2-b6308703cefd', true, '200g'),
	('bc77d171-34fa-422f-807c-9beb624b4504', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/rice.avif', 'Basmati Rice 6kg', 'Riz Basmati 5kg', 28.50, 10, 100, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', 'c4c3a7f0-d996-4127-9f48-e96417cc8934', true, '100g'),
	('8a27f2ab-36c6-4a35-a70d-44095aeccb98', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/soap.avif', 'Bath Soap Pack of 4', 'Savon de bain (lot de 4)', 3.00, 2, 2, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'e203c7f6-5740-4c93-84ad-4bde286635b0', '4788b058-bd22-438e-8a44-7c62de74992e', true, '200g'),
	('13ff493d-693d-4175-bdac-9b960f891a6b', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/biscut.avif', 'Butter Biscuits 200g', 'Biscuits au beurre 200g', 1.20, 1, 10, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', '8aff71d1-0191-4165-85c3-8b87dac3e719', '89374730-a215-4039-ab36-3b9761e91c3e', true, '200g'),
	('6b9704b5-116c-4178-bf0a-2a7a2a441798', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/chips.avif', 'Potato Chips 150g', 'Chips de pommes de terre 150g', 1.50, 1, 300, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', '8aff71d1-0191-4165-85c3-8b87dac3e719', '6612fb9b-6c6c-47d6-982a-0cec75508ee7', true, '150g'),
	('7237501d-d459-442d-8319-36a87c1a24e2', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/flour.avif', 'Wheat Flour 10kg ', 'Farine de blé 10kg', 12.00, 5, 80, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', '1291f1f4-6783-473f-bb38-fae211beeafe', true, '10kg'),
	('c37a7042-a70a-4ad9-b3ed-4486a0423209', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/cola.avif', 'Cola Soft Drink 2L', 'Boisson Cola 2L', 2.50, 1, 178, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'b0c2136b-ccfe-4ea7-8fda-b9862039eaea', '8637e95b-a479-4f72-98cd-1961165e07fd', true, '2L'),
	('ea05c591-4034-4ff9-991d-b2588a079636', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/dishwash.avif', 'Dishwash Liquid 500ml', 'Liquide vaisselle 500ml', 1.80, 1, 119, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'ddf38e7a-f4bc-4d8c-b77f-a8491ec412d4', 'a7b81076-a1a2-45e4-9965-0c3764aef758', true, '500ml'),
	('2b7475c3-5fbe-4ba6-a1bb-550031fd4400', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/floorcleaner.avif', 'Floor Cleaner 1L', 'Nettoyant sol 1L', 2.90, 2, 88, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'ddf38e7a-f4bc-4d8c-b77f-a8491ec412d4', '0b154239-4b11-4867-bb88-5ba3848c5c73', true, '1L');


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."profiles" ("id", "membership_id", "membership_type", "membership_status", "total_points", "preferred_language", "role", "assigned_location_id", "membership_start_date", "membership_end_date", "is_deleted", "created_at", "updated_at", "full_name", "email", "blocked", "pincode", "landmark", "gender", "date_of_birth", "nationality", "state", "city", "address", "referral_code") VALUES
	('9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', '10020', 'none', 'pending_payment', 0, 'en', 'agent', '2de4b345-59db-4002-a1fd-e3291caeca90', NULL, NULL, false, '2025-12-19 07:26:47.91558+00', '2025-12-19 07:26:47.91558+00', 'agent 3', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ0EBAD5D1'),
	('274e5966-942e-40f6-8ab3-0a71a5c65604', '10021', 'none', 'pending_payment', 0, 'en', 'agent', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', NULL, NULL, false, '2025-12-19 11:45:06.615068+00', '2025-12-19 11:45:06.615068+00', 'agent 21', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ55D732C7'),
	('e8ec6f5c-108a-44f3-ae2d-e4d6d933e6cb', '10025', 'none', 'pending_payment', 0, 'en', 'customer', NULL, NULL, NULL, false, '2025-12-29 09:10:11.532736+00', '2025-12-29 09:10:11.532736+00', NULL, NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ2670D998'),
	('5720058c-70ce-4524-9082-8ae459137c28', '10019', 'none', 'pending_payment', 0, 'en', 'agent', 'b6501dce-5b8e-420c-a5e6-390c6e3fd135', NULL, NULL, false, '2025-12-19 07:26:32.741042+00', '2025-12-19 07:26:32.741042+00', 'agent 1', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZBEA57DCF'),
	('ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '10024', 'regular', 'active', 1483, 'en', 'customer', NULL, '2025-12-29', '2026-12-29', false, '2025-12-29 08:35:21.300483+00', '2025-12-29 08:35:21.300483+00', 'user', 'test@example.com', false, '673645', 'near school', 'male', '2000-06-01', 'indian', 'kerala', 'Kochi', 'Near medical college', 'GZB01B5707'),
	('69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '10014', 'none', 'pending_payment', 0, 'en', 'admin', NULL, NULL, NULL, false, '2025-12-19 07:07:00.046962+00', '2025-12-19 07:07:00.046962+00', NULL, NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ12BC1287'),
	('6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '10018', 'none', 'pending_payment', 0, 'fr', 'agent', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', NULL, NULL, false, '2025-12-19 07:26:19.512445+00', '2025-12-19 07:26:19.512445+00', 'agent', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZAC4BDF02');


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: charges_config; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."charges_config" ("id", "tax_percentage", "service_charge_percentage", "created_at", "is_active") VALUES
	(3, 12, 2, '2025-12-30 06:13:36.746425+00', true);


--
-- Data for Name: favorites; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: membership_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."membership_payments" ("id", "user_id", "amount", "currency", "payment_provider", "provider_payment_id", "status", "auto_renew", "created_at", "updated_at") VALUES
	('3445acfd-513c-4de1-bc17-3f72d90857e9', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 50.00, 'USD', 'stripe', NULL, 'success', false, '2025-12-29 08:41:53.040541+00', '2025-12-29 08:41:53.040541+00');


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."orders" ("id", "user_id", "pickup_location_id", "status", "payment_method", "total_amount", "total_points_redeemed", "created_at", "order_number", "subtotal_amount", "tax_amount", "service_charge_amount", "cancelled_at", "cancelled_by", "rejected_reason") VALUES
	('a4fb7fd8-b257-4b07-af83-20f09c149d53', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'pending', 'cash_at_pickup', 24.51, 0, '2026-01-13 06:16:33.296038+00', 'ORD-20260113-AE3F86', 21.50, 2.58, 0.43, NULL, NULL, NULL),
	('52049e2c-7c7f-4787-93ea-3f8280cd95c6', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'completed', 'points', 5.81, 581, '2025-12-30 09:40:32.331104+00', 'ORD-20251230-A41E0D', 5.10, 0.61, 0.10, '2025-12-30 10:27:07.989186+00', NULL, NULL),
	('b91746b7-a8db-4d91-aeee-2a218533ecda', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'b6501dce-5b8e-420c-a5e6-390c6e3fd135', 'pending', 'cash_at_pickup', 51.87, 0, '2026-01-12 12:05:20.223693+00', 'ORD-20260112-4D4B92', 45.50, 5.46, 0.91, NULL, NULL, NULL),
	('60a2b048-5ac4-44b1-a5a2-29b8ef8429c8', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'completed', 'cash_at_pickup', 66.12, 0, '2026-01-12 11:17:44.402482+00', 'ORD-20260112-FC6242', 58.00, 6.96, 1.16, NULL, NULL, NULL),
	('ddfc7c44-040e-4e39-b2f9-0862abbbd03f', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'completed', 'cash_at_pickup', 31.92, 0, '2026-01-12 11:17:38.19566+00', 'ORD-20260112-D96D98', 28.00, 3.36, 0.56, NULL, NULL, NULL),
	('23880b36-7470-48ef-8f5a-ea449cafa3e6', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'rejected', 'cash_at_pickup', 24.51, 0, '2026-01-13 05:51:26.411862+00', 'ORD-20260113-1DEE75', 21.50, 2.58, 0.43, NULL, NULL, 'dsds'),
	('952509b2-1e7a-4f91-8f11-3dfccbe6f6cb', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'completed', 'cash_at_pickup', 15.96, 0, '2026-01-13 05:51:18.951866+00', 'ORD-20260113-484CE8', 14.00, 1.68, 0.28, NULL, NULL, NULL),
	('da6080bb-fd2d-4dd6-a64e-6d6932352502', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'pending', 'cash_at_pickup', 24.51, 0, '2026-01-13 06:16:30.355342+00', 'ORD-20260113-8FE062', 21.50, 2.58, 0.43, NULL, NULL, NULL);


--
-- Data for Name: prepay_plans; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."notifications" ("id", "user_id", "event", "message", "order_id", "prepay_plan_id", "is_read", "created_at", "updated_at") VALUES
	('598cc69b-684a-4071-8b3b-8cf31abc62fa', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'alternative_suggested', 'An alternative product has been suggested for your order.', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', NULL, false, '2025-12-30 09:41:17.43987+00', '2025-12-30 09:41:17.43987+00'),
	('a6cf87d1-6fee-410e-9c77-f4b0d60d2a12', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_completed', 'Your order has been completed.', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', NULL, false, '2025-12-30 11:02:19.587728+00', '2025-12-30 11:02:19.587728+00'),
	('f7a435de-c9fe-4da0-9c6a-c8fa2bd8b5c2', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_completed', 'Your order has been completed.', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', NULL, false, '2026-01-12 11:18:15.027587+00', '2026-01-12 11:18:15.027587+00'),
	('cb30ed21-7505-4350-888a-d540d18885e3', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_confirmed', 'Your order has been confirmed by the pickup location.', '60a2b048-5ac4-44b1-a5a2-29b8ef8429c8', NULL, false, '2026-01-13 05:20:27.857689+00', '2026-01-13 05:20:27.857689+00'),
	('e28998ae-541d-4022-9018-07c840a396e8', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_completed', 'Your order has been completed.', '60a2b048-5ac4-44b1-a5a2-29b8ef8429c8', NULL, false, '2026-01-13 05:21:30.368844+00', '2026-01-13 05:21:30.368844+00'),
	('49ba7838-7f58-4e07-85a6-99cbe273cb9b', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_confirmed', 'Your order has been confirmed by the pickup location.', 'ddfc7c44-040e-4e39-b2f9-0862abbbd03f', NULL, false, '2026-01-13 05:47:31.61918+00', '2026-01-13 05:47:31.61918+00'),
	('72228db9-a577-4912-ab71-44cf0f5f5f33', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_completed', 'Your order has been completed.', 'ddfc7c44-040e-4e39-b2f9-0862abbbd03f', NULL, false, '2026-01-13 05:58:13.23932+00', '2026-01-13 05:58:13.23932+00'),
	('47dd4dcc-c589-4dd1-a044-ded95c2f318c', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_confirmed', 'Your order has been confirmed by the pickup location.', '952509b2-1e7a-4f91-8f11-3dfccbe6f6cb', NULL, false, '2026-01-13 06:01:32.679767+00', '2026-01-13 06:01:32.679767+00'),
	('038f816d-0d41-4f2e-a08e-4e761690ffb8', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 'order_completed', 'Your order has been completed.', '952509b2-1e7a-4f91-8f11-3dfccbe6f6cb', NULL, false, '2026-01-13 06:02:22.514449+00', '2026-01-13 06:02:22.514449+00');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_items" ("id", "order_id", "product_id", "quantity", "price_at_purchase", "removed_by_agent", "removal_reason", "points_earned_at_purchase", "created_at", "updated_at") VALUES
	('bf51ffc6-8943-4250-8e48-f2246285c0ba', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 1, 2.70, false, NULL, 2, '2025-12-30 09:40:32.331104+00', '2025-12-30 09:40:32.331104+00'),
	('fe58edf7-1c70-4fbd-81ed-e1d90be830f2', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 2, 1.50, true, 'Original item out of stock', 1, '2025-12-30 09:40:32.331104+00', '2025-12-30 09:41:17.43987+00'),
	('d65cd40f-13a3-42f4-b170-0e2775b0f9c3', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', '13ff493d-693d-4175-bdac-9b960f891a6b', 2, 1.20, false, NULL, 1, '2025-12-30 09:42:16.597727+00', '2025-12-30 09:42:16.597727+00'),
	('c68613dd-5597-40ce-a96d-9057a4144c96', 'ddfc7c44-040e-4e39-b2f9-0862abbbd03f', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 10, 2.50, false, NULL, 1, '2026-01-12 11:17:38.19566+00', '2026-01-12 11:17:38.19566+00'),
	('5cd76f10-cdc3-479f-9ccf-322e9f24193e', 'ddfc7c44-040e-4e39-b2f9-0862abbbd03f', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 1, 3.00, false, NULL, 2, '2026-01-12 11:17:38.19566+00', '2026-01-12 11:17:38.19566+00'),
	('995ba2d9-15a6-410e-b529-63db4556a435', '60a2b048-5ac4-44b1-a5a2-29b8ef8429c8', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 10, 2.50, false, NULL, 1, '2026-01-12 11:17:44.402482+00', '2026-01-12 11:17:44.402482+00'),
	('b9879f28-99d0-461f-a47d-52bd2393a0b8', '60a2b048-5ac4-44b1-a5a2-29b8ef8429c8', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 11, 3.00, false, NULL, 2, '2026-01-12 11:17:44.402482+00', '2026-01-12 11:17:44.402482+00'),
	('cbe2e380-dc71-4192-a398-8ddc129d33a9', 'b91746b7-a8db-4d91-aeee-2a218533ecda', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 5, 2.50, false, NULL, 1, '2026-01-12 12:05:20.223693+00', '2026-01-12 12:05:20.223693+00'),
	('82e0e4db-318e-4d4a-b31b-c6288b8d71a3', 'b91746b7-a8db-4d91-aeee-2a218533ecda', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 11, 3.00, false, NULL, 2, '2026-01-12 12:05:20.223693+00', '2026-01-12 12:05:20.223693+00'),
	('3c80206a-39fc-4ee9-86bd-aa388a5c8816', '952509b2-1e7a-4f91-8f11-3dfccbe6f6cb', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 2, 2.50, false, NULL, 1, '2026-01-13 05:51:18.951866+00', '2026-01-13 05:51:18.951866+00'),
	('688dea76-c583-4708-bd6d-226e51473ca6', '952509b2-1e7a-4f91-8f11-3dfccbe6f6cb', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 3, 3.00, false, NULL, 2, '2026-01-13 05:51:18.951866+00', '2026-01-13 05:51:18.951866+00'),
	('0d7e2a56-168c-4831-80e3-49c0a224f84d', '23880b36-7470-48ef-8f5a-ea449cafa3e6', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 5, 2.50, false, NULL, 1, '2026-01-13 05:51:26.411862+00', '2026-01-13 05:51:26.411862+00'),
	('c6f1c462-77ea-4e75-bba7-0aa3be8bd6ea', '23880b36-7470-48ef-8f5a-ea449cafa3e6', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 3, 3.00, false, NULL, 2, '2026-01-13 05:51:26.411862+00', '2026-01-13 05:51:26.411862+00'),
	('1876ca6d-6415-4c59-9c50-246d813f198a', 'da6080bb-fd2d-4dd6-a64e-6d6932352502', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 5, 2.50, false, NULL, 1, '2026-01-13 06:16:30.355342+00', '2026-01-13 06:16:30.355342+00'),
	('dad43418-63ec-4d69-a740-a5b3acaac1de', 'da6080bb-fd2d-4dd6-a64e-6d6932352502', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 3, 3.00, false, NULL, 2, '2026-01-13 06:16:30.355342+00', '2026-01-13 06:16:30.355342+00'),
	('9462ef2b-bac5-4dea-a4fc-e4caf5d0ed40', 'a4fb7fd8-b257-4b07-af83-20f09c149d53', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 5, 2.50, false, NULL, 1, '2026-01-13 06:16:33.296038+00', '2026-01-13 06:16:33.296038+00'),
	('943aecd4-43b1-4ca0-b844-61f373ad5f75', 'a4fb7fd8-b257-4b07-af83-20f09c149d53', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 3, 3.00, false, NULL, 2, '2026-01-13 06:16:33.296038+00', '2026-01-13 06:16:33.296038+00');


--
-- Data for Name: order_alternative_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_alternative_requests" ("id", "order_id", "order_item_id", "requested_by", "status", "note", "created_at", "updated_at", "suggested_product_id", "suggested_quantity") VALUES
	('d673acf2-5fd2-4bee-9a9f-ad698e95248e', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', 'fe58edf7-1c70-4fbd-81ed-e1d90be830f2', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', 'resolved', 'Original item out of stock', '2025-12-30 09:41:17.43987+00', '2025-12-30 09:42:16.597727+00', '13ff493d-693d-4175-bdac-9b960f891a6b', 2);


--
-- Data for Name: point_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."point_transactions" ("id", "user_id", "point", "transaction_type", "related_order_id", "description", "created_at", "updated_at") VALUES
	('2365e678-49b2-4179-9269-f49b1e7a3426', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', -581, 'redeemed_for_purchase', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', 'Redeemed points for POS order payment', '2025-12-30 11:02:19.587728+00', '2025-12-30 11:02:19.587728+00'),
	('6b006291-a3fc-4f74-a9aa-066393d69d8e', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 6, 'purchase_earned', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', 'Points earned from completed order', '2025-12-30 11:02:19.587728+00', '2025-12-30 11:02:19.587728+00'),
	('d4ee5d59-6b32-44ca-9ca4-b477b6700faf', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 6, 'purchase_earned', '52049e2c-7c7f-4787-93ea-3f8280cd95c6', 'Points earned from completed order', '2026-01-12 11:18:15.027587+00', '2026-01-12 11:18:15.027587+00'),
	('b9a9c7a0-9268-43a3-abff-daf358e52bc3', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 32, 'purchase_earned', '60a2b048-5ac4-44b1-a5a2-29b8ef8429c8', 'Points earned from completed order', '2026-01-13 05:21:30.368844+00', '2026-01-13 05:21:30.368844+00'),
	('489df5d6-98da-4817-8bc0-1f5a65d379c9', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 12, 'purchase_earned', 'ddfc7c44-040e-4e39-b2f9-0862abbbd03f', 'Points earned from completed order', '2026-01-13 05:58:13.23932+00', '2026-01-13 05:58:13.23932+00'),
	('493c130c-7caa-4150-90a9-191ce6a435ed', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', 8, 'purchase_earned', '952509b2-1e7a-4f91-8f11-3dfccbe6f6cb', 'Points earned from completed order', '2026-01-13 06:02:22.514449+00', '2026-01-13 06:02:22.514449+00');


--
-- Data for Name: prepay_bonus_schedule; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."prepay_bonus_schedule" ("id", "plan_type", "weekly_amount", "week_number", "remaining_bonus_value", "created_at") VALUES
	('2a03d19a-4e33-4cfd-814f-21ffbcaba1ad', 'silver', 20, 1, 200.00, '2025-12-24 09:13:05.124727+00'),
	('f77b3036-48d4-4250-b000-eb2d491f6cba', 'silver', 20, 2, 196.15, '2025-12-24 09:13:05.124727+00'),
	('b404981a-fb5f-4ae7-b961-8229f7c57a10', 'silver', 20, 3, 192.31, '2025-12-24 09:13:05.124727+00'),
	('5a464ef3-8d34-4f39-abbd-f152facd64cd', 'silver', 20, 4, 188.46, '2025-12-24 09:13:05.124727+00'),
	('e64eec22-0a03-4515-adf6-090857a5f754', 'silver', 20, 5, 184.62, '2025-12-24 09:13:05.124727+00'),
	('439a4109-7e03-43eb-818a-17371ee65985', 'silver', 20, 6, 180.77, '2025-12-24 09:13:05.124727+00'),
	('6a730121-eea3-478b-8feb-4704ae5af5e6', 'silver', 20, 7, 176.92, '2025-12-24 09:13:05.124727+00'),
	('142b63ce-c02d-4553-974d-53729393fe70', 'silver', 20, 8, 173.08, '2025-12-24 09:13:05.124727+00'),
	('57dca375-c4e9-4f6c-b296-3dad6efb1501', 'silver', 20, 9, 169.23, '2025-12-24 09:13:05.124727+00'),
	('7f880fc3-e56c-467c-b18f-18db9f171878', 'silver', 20, 10, 165.38, '2025-12-24 09:13:05.124727+00'),
	('40214ea9-c017-4fdd-bf05-dbf0e5175941', 'silver', 20, 11, 161.54, '2025-12-24 09:13:05.124727+00'),
	('85a616ed-e7c2-40dc-a9f6-efac6bae0e94', 'silver', 20, 12, 157.69, '2025-12-24 09:13:05.124727+00'),
	('dda0de70-24aa-4cf5-ba2a-b2aeb7091c0e', 'silver', 20, 13, 153.85, '2025-12-24 09:13:05.124727+00'),
	('4fb9a367-5604-4fa3-804e-ed3b12b8d3d2', 'silver', 20, 14, 150.00, '2025-12-24 09:13:05.124727+00'),
	('f37231c9-1836-4fe4-9454-1828e8fe26df', 'silver', 20, 15, 146.15, '2025-12-24 09:13:05.124727+00'),
	('ff0bc8dd-f705-4aea-bf73-1dc8b1c99e32', 'silver', 20, 16, 142.31, '2025-12-24 09:13:05.124727+00'),
	('222502e3-e82d-4202-a773-a7036d77af0a', 'silver', 20, 17, 138.46, '2025-12-24 09:13:05.124727+00'),
	('ec6569c0-56bd-4f8c-a2c8-6091a8f656d8', 'silver', 20, 18, 134.62, '2025-12-24 09:13:05.124727+00'),
	('5003356b-61c2-4e51-a786-392a572f4573', 'silver', 20, 19, 130.77, '2025-12-24 09:13:05.124727+00'),
	('10b98b31-c114-47ef-9583-faff5d32439b', 'silver', 20, 20, 126.92, '2025-12-24 09:13:05.124727+00'),
	('76950a35-53b9-4ab8-b804-9ecb99ff1035', 'silver', 20, 21, 123.08, '2025-12-24 09:13:05.124727+00'),
	('d8eb452b-34c4-4000-96e2-7dd0aec7a12b', 'silver', 20, 22, 119.23, '2025-12-24 09:13:05.124727+00'),
	('22f06f3b-9bd8-4fc4-809f-1d076983170c', 'silver', 20, 23, 115.38, '2025-12-24 09:13:05.124727+00'),
	('b31895c7-0532-46ee-b335-c88361d700bf', 'silver', 20, 24, 111.54, '2025-12-24 09:13:05.124727+00'),
	('cfca8ba3-3113-4eb2-91cf-444b285fc420', 'silver', 20, 25, 107.69, '2025-12-24 09:13:05.124727+00'),
	('e6039082-6b19-46bb-abfd-6115dd9e8c94', 'silver', 20, 26, 103.85, '2025-12-24 09:13:05.124727+00'),
	('c6ba4ac6-1cc8-46e8-a213-d5807af2028e', 'silver', 20, 27, 100.00, '2025-12-24 09:13:05.124727+00'),
	('b6939c86-0f08-4f74-8c04-6fb1dd1bf510', 'silver', 20, 28, 96.15, '2025-12-24 09:13:05.124727+00'),
	('7b55900e-6870-4277-a080-158745a30b0b', 'silver', 20, 29, 92.31, '2025-12-24 09:13:05.124727+00'),
	('0901e455-bf36-46c6-8804-55c77c67c4c6', 'silver', 20, 30, 88.46, '2025-12-24 09:13:05.124727+00'),
	('86417f93-19d0-4927-bba9-2f7fab6bf749', 'silver', 20, 31, 84.62, '2025-12-24 09:13:05.124727+00'),
	('03b6b271-bf32-4d34-8ac6-4607ce12d23a', 'silver', 20, 32, 80.77, '2025-12-24 09:13:05.124727+00'),
	('803aeb05-57f0-4e4f-b1c6-4064207d4be6', 'silver', 20, 33, 76.92, '2025-12-24 09:13:05.124727+00'),
	('54304fb7-02b3-4b0e-bb87-8c6db1b2c36b', 'silver', 20, 34, 73.08, '2025-12-24 09:13:05.124727+00'),
	('1310417c-4d65-472a-b293-8992461b93ee', 'silver', 20, 35, 69.23, '2025-12-24 09:13:05.124727+00'),
	('a638d82d-f7e4-4dcd-8e9f-9c855a02ffb9', 'silver', 20, 36, 65.38, '2025-12-24 09:13:05.124727+00'),
	('8a40ebc5-bd77-41a7-9579-cd7db0f02da3', 'silver', 20, 37, 61.54, '2025-12-24 09:13:05.124727+00'),
	('80020205-7a3c-4fa0-b6d2-9cb58e110e06', 'silver', 20, 38, 57.69, '2025-12-24 09:13:05.124727+00'),
	('f8161055-ea03-4212-a540-f545abde1f23', 'silver', 20, 39, 53.85, '2025-12-24 09:13:05.124727+00'),
	('56ef4567-551d-440b-8d79-9bdfeb393dc3', 'silver', 20, 40, 50.00, '2025-12-24 09:13:05.124727+00'),
	('f5eb9602-6571-4a8a-a328-ca6109d82ccd', 'silver', 20, 41, 46.15, '2025-12-24 09:13:05.124727+00'),
	('b0bf5779-7d9a-41b6-bac7-6c3679e5a2f0', 'silver', 20, 42, 42.31, '2025-12-24 09:13:05.124727+00'),
	('ba1b5608-a792-4f20-b7cd-deb16cf3fef5', 'silver', 20, 43, 38.46, '2025-12-24 09:13:05.124727+00'),
	('9e36639d-58ab-4790-bb91-8f974534c998', 'silver', 20, 44, 34.62, '2025-12-24 09:13:05.124727+00'),
	('aee6cb8e-4bcb-4220-8dbf-6c8efc09837d', 'silver', 20, 45, 30.77, '2025-12-24 09:13:05.124727+00'),
	('03426584-ff73-4a6d-8602-e9294edcab9d', 'silver', 20, 46, 26.92, '2025-12-24 09:13:05.124727+00'),
	('fb0121ab-50a7-41a1-b24b-aac99cdf812b', 'silver', 20, 47, 23.08, '2025-12-24 09:13:05.124727+00'),
	('995a6295-4b80-4f7b-bcc8-e8dee3b3806c', 'silver', 20, 48, 19.23, '2025-12-24 09:13:05.124727+00'),
	('96997f9c-ccbf-4197-80ac-e3c730c7f340', 'silver', 20, 49, 15.38, '2025-12-24 09:13:05.124727+00'),
	('7ee9ccc7-7f03-4783-b6a7-a698a8616e02', 'silver', 20, 50, 11.54, '2025-12-24 09:13:05.124727+00'),
	('b60b7b38-fbbd-46e7-b39e-020b47d760b7', 'silver', 20, 51, 7.69, '2025-12-24 09:13:05.124727+00'),
	('61bfc565-8a43-44ad-ac7a-af5bec67fd96', 'silver', 20, 52, 3.85, '2025-12-24 09:13:05.124727+00'),
	('4b5d87bf-f253-4f88-a00c-0f6b69ff29a5', 'gold', 50, 1, 600.00, '2025-12-24 09:13:05.124727+00'),
	('6aee2a65-7dca-407e-b6f4-4455abd3d0bb', 'gold', 50, 2, 588.46, '2025-12-24 09:13:05.124727+00'),
	('bd445f72-3c81-4402-9c31-de24d5c96f27', 'gold', 50, 3, 576.92, '2025-12-24 09:13:05.124727+00'),
	('1bdfc110-e0e0-458c-8bc4-a7d6575e8548', 'gold', 50, 4, 565.38, '2025-12-24 09:13:05.124727+00'),
	('5b4c0f77-43dc-467d-8129-035fd693ffa0', 'gold', 50, 5, 553.85, '2025-12-24 09:13:05.124727+00'),
	('e5cfb97a-3915-4c7c-8aeb-0fceadf64b60', 'gold', 50, 6, 542.31, '2025-12-24 09:13:05.124727+00'),
	('6847d928-cff8-43d1-9427-027e991a8cd6', 'gold', 50, 7, 530.77, '2025-12-24 09:13:05.124727+00'),
	('b612936a-8ca0-4d61-9e80-4de5f15d9600', 'gold', 50, 8, 519.23, '2025-12-24 09:13:05.124727+00'),
	('291703e5-7568-4dcf-81a4-088fc9cf3637', 'gold', 50, 9, 507.69, '2025-12-24 09:13:05.124727+00'),
	('5cd51959-b1b7-47a7-91d7-ee7f13b5b8f5', 'gold', 50, 10, 496.15, '2025-12-24 09:13:05.124727+00'),
	('32a86cd7-f3eb-4059-bac2-67d630ef9bad', 'gold', 50, 11, 484.62, '2025-12-24 09:13:05.124727+00'),
	('372716e6-28a2-4694-8058-76fb262b0c3e', 'gold', 50, 12, 473.08, '2025-12-24 09:13:05.124727+00'),
	('c004d477-7b3e-46b2-af4f-40c73a204e87', 'gold', 50, 13, 461.54, '2025-12-24 09:13:05.124727+00'),
	('2c8615e3-6ff4-4525-acbf-d4e1cc317535', 'gold', 50, 14, 450.00, '2025-12-24 09:13:05.124727+00'),
	('2a97d072-1c43-4e81-92cd-83f9de9ce265', 'gold', 50, 15, 438.46, '2025-12-24 09:13:05.124727+00'),
	('5748e6e6-86fd-41a7-b387-099059ccd542', 'gold', 50, 16, 426.92, '2025-12-24 09:13:05.124727+00'),
	('02a7b2da-069d-4b95-9ae0-e8d37c8b629c', 'gold', 50, 17, 415.38, '2025-12-24 09:13:05.124727+00'),
	('f90806fd-a06d-43a0-a57d-d3bacfd2ccc5', 'gold', 50, 18, 403.85, '2025-12-24 09:13:05.124727+00'),
	('ddf5c67a-2dc6-4d6b-89f2-a7252b0967e8', 'gold', 50, 19, 392.31, '2025-12-24 09:13:05.124727+00'),
	('4ada9626-cb8a-4aea-89b6-18468c42099c', 'gold', 50, 20, 380.77, '2025-12-24 09:13:05.124727+00'),
	('99f0751d-9e89-4fe1-9079-fae4462db147', 'gold', 50, 21, 369.23, '2025-12-24 09:13:05.124727+00'),
	('39b71e36-6137-4270-a976-3a154181fa1f', 'gold', 50, 22, 357.69, '2025-12-24 09:13:05.124727+00'),
	('27c22621-1dc7-4894-9e2b-46e5731f9a5f', 'gold', 50, 23, 346.15, '2025-12-24 09:13:05.124727+00'),
	('f7605357-8076-48a6-b498-bbba3c45fa0b', 'gold', 50, 24, 334.62, '2025-12-24 09:13:05.124727+00'),
	('b563c7c2-dfb0-4b3e-83ba-e00339e9dde4', 'gold', 50, 25, 323.08, '2025-12-24 09:13:05.124727+00'),
	('89d867b6-b9ea-4f1b-b415-8ba7045e36e2', 'gold', 50, 26, 311.54, '2025-12-24 09:13:05.124727+00'),
	('9e700e76-8d31-4a54-90ed-fbbd393dc5a3', 'gold', 50, 27, 300.00, '2025-12-24 09:13:05.124727+00'),
	('ead14d99-476b-4e50-bde0-0c21c509b444', 'gold', 50, 28, 288.46, '2025-12-24 09:13:05.124727+00'),
	('f6503e1a-8d53-4779-9d53-a36c966f8f3c', 'gold', 50, 29, 276.92, '2025-12-24 09:13:05.124727+00'),
	('a6887c7d-d31b-4f05-a743-0298d4270f59', 'gold', 50, 30, 265.38, '2025-12-24 09:13:05.124727+00'),
	('c88d866e-cf47-4dff-8466-7754c17172e4', 'gold', 50, 31, 253.85, '2025-12-24 09:13:05.124727+00'),
	('aaea0e68-6032-4bcf-983a-3ad8794477fa', 'gold', 50, 32, 242.31, '2025-12-24 09:13:05.124727+00'),
	('86831ca0-e71d-4699-b652-9d5d483a067c', 'gold', 50, 33, 230.77, '2025-12-24 09:13:05.124727+00'),
	('6553b12a-6301-44c4-8f31-4e640b3b185f', 'gold', 50, 34, 219.23, '2025-12-24 09:13:05.124727+00'),
	('715b0b22-7b3e-453d-bee5-4be08febef9b', 'gold', 50, 35, 207.69, '2025-12-24 09:13:05.124727+00'),
	('1df4f233-a669-4367-9654-0ed81f4993e2', 'gold', 50, 36, 196.15, '2025-12-24 09:13:05.124727+00'),
	('36db17ef-fdf6-4d1a-a9fd-7a5e12613535', 'gold', 50, 37, 184.62, '2025-12-24 09:13:05.124727+00'),
	('ae2ff9d0-4849-43a7-a5a8-da8e0e775d17', 'gold', 50, 38, 173.08, '2025-12-24 09:13:05.124727+00'),
	('3ae29103-dcbd-4d97-a08f-be4177cbde33', 'gold', 50, 39, 161.54, '2025-12-24 09:13:05.124727+00'),
	('b8757e62-f99e-45df-928f-887341d43958', 'gold', 50, 40, 150.00, '2025-12-24 09:13:05.124727+00'),
	('4cc2e21c-2942-4d5f-b417-6352874bfc27', 'gold', 50, 41, 138.46, '2025-12-24 09:13:05.124727+00'),
	('abda41f0-a42e-4704-8f20-e5ca559d2d56', 'gold', 50, 42, 126.92, '2025-12-24 09:13:05.124727+00'),
	('ac9c770c-22f2-47f3-a15f-b57c4a8ebd27', 'gold', 50, 43, 115.38, '2025-12-24 09:13:05.124727+00'),
	('631bdc8e-c1cc-4bb4-ae37-d2db35c63ac3', 'gold', 50, 44, 103.85, '2025-12-24 09:13:05.124727+00'),
	('9d27307b-8ca1-4de0-a1da-b04fa1f9b0e4', 'gold', 50, 45, 92.31, '2025-12-24 09:13:05.124727+00'),
	('2f189d54-8502-47b7-b378-364c7d354352', 'gold', 50, 46, 80.77, '2025-12-24 09:13:05.124727+00'),
	('64626781-e960-434a-ac1a-3499a298a77d', 'gold', 50, 47, 69.23, '2025-12-24 09:13:05.124727+00'),
	('9edab01a-ec16-4afd-8ccc-37d77592bfda', 'gold', 50, 48, 57.69, '2025-12-24 09:13:05.124727+00'),
	('fd361637-b503-4c49-bcb9-607fc082e2fd', 'gold', 50, 49, 46.15, '2025-12-24 09:13:05.124727+00'),
	('29e3f1d2-4a4d-43d1-9347-f46561dc5684', 'gold', 50, 50, 34.62, '2025-12-24 09:13:05.124727+00'),
	('f8582f70-53e5-4844-a87b-44b3879e4673', 'gold', 50, 51, 23.08, '2025-12-24 09:13:05.124727+00'),
	('ad000bf0-3a7a-48f0-8aea-bd4752b7aad4', 'gold', 50, 52, 11.54, '2025-12-24 09:13:05.124727+00');


--
-- Data for Name: prepay_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: product_offers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."product_offers" ("id", "product_id", "offer_type", "offer_value", "start_date", "end_date", "is_active", "is_deleted", "created_at", "updated_at") VALUES
	('6032406f-8e1f-4768-baf1-68e426888b17', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 'percentage', 10.00, '2025-12-16 00:00:00+00', '2025-12-31 00:00:00+00', true, false, '2025-12-23 05:49:26.805722+00', '2025-12-23 05:49:26.805722+00'),
	('2e14b456-261c-4f7a-b06c-b1e7a4a02bea', '13ff493d-693d-4175-bdac-9b960f891a6b', 'flat', 10.00, '2025-12-22 00:00:00+00', '2025-12-31 00:00:00+00', true, true, '2025-12-23 09:23:29.01528+00', '2025-12-23 09:23:29.01528+00'),
	('91fbf53c-61c4-4649-82c5-9666b8be153e', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 'flat', 1.00, '2025-12-15 00:00:00+00', '2025-12-31 00:00:00+00', true, false, '2025-12-23 05:57:12.22843+00', '2025-12-23 05:57:12.22843+00');


--
-- Data for Name: referrals; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES
	('images', 'images', NULL, '2025-12-17 18:58:08.193661+00', '2025-12-17 18:58:08.193661+00', true, false, NULL, NULL, NULL, 'STANDARD');


--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."objects" ("id", "bucket_id", "name", "owner", "created_at", "updated_at", "last_accessed_at", "metadata", "version", "owner_id", "user_metadata") VALUES
	('bfbc2dd9-41f1-4cc4-aa50-ee5a2c8f7f6c', 'images', 'product/cola.avif', NULL, '2025-12-19 06:40:24.580139+00', '2025-12-19 06:40:24.580139+00', '2025-12-19 06:40:24.580139+00', '{"eTag": "\"5081567579aa08bc760e19bb43ca96cc-1\"", "size": 10286, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 10286, "httpStatusCode": 200}', '23bbcc5e-3855-4073-8ae4-ff6d0cec6646', NULL, NULL),
	('9c0d2b6c-c3fb-405c-bfef-856b94d13490', 'images', 'product/rice.avif', NULL, '2025-12-19 06:40:24.593228+00', '2025-12-19 06:40:24.593228+00', '2025-12-19 06:40:24.593228+00', '{"eTag": "\"a97487e77067be54e836d37612e8d38d-1\"", "size": 21085, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 21085, "httpStatusCode": 200}', '76a6f43d-fe89-4c3c-bd38-b3842cc3f748', NULL, NULL),
	('a485ec95-7ba9-4cb7-a374-05c87bda6165', 'images', 'product/dishwash.avif', NULL, '2025-12-19 06:40:24.595366+00', '2025-12-19 06:40:24.595366+00', '2025-12-19 06:40:24.595366+00', '{"eTag": "\"1b098b5aae0a4404b56f71424ad146fa-1\"", "size": 8721, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 8721, "httpStatusCode": 200}', 'b26d850f-0a9c-4805-9455-60a2d43f5384', NULL, NULL),
	('8332db45-8585-4a5b-83e9-fb90a00060ad', 'images', 'product/juice.avif', NULL, '2025-12-19 06:40:24.594003+00', '2025-12-19 06:40:24.594003+00', '2025-12-19 06:40:24.594003+00', '{"eTag": "\"c95f4854853a8309e2bcd74aa42b4388-1\"", "size": 12410, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 12410, "httpStatusCode": 200}', '5ac3f15d-a5a3-4640-a920-834b3fd33236', NULL, NULL),
	('4f87f628-7624-434f-9008-264ae9bc6658', 'images', 'product/shampoo.avif', NULL, '2025-12-19 06:40:24.606196+00', '2025-12-19 06:40:24.606196+00', '2025-12-19 06:40:24.606196+00', '{"eTag": "\"15b5237cefbe0095da81330a4ab95511-1\"", "size": 11089, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 11089, "httpStatusCode": 200}', '17196ca7-3bc9-40ff-b6d5-013eb21b9262', NULL, NULL),
	('f2e1ec54-cb4a-40fb-a68c-00c59cd6d872', 'images', 'product/biscut.avif', NULL, '2025-12-19 06:40:24.605721+00', '2025-12-19 06:40:24.605721+00', '2025-12-19 06:40:24.605721+00', '{"eTag": "\"2240e16095a5b9d1299ccef5ba3ab560-1\"", "size": 19958, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 19958, "httpStatusCode": 200}', 'a19bd290-f727-425f-9490-cb0e4bc319f8', NULL, NULL),
	('f3514044-e71f-4716-b3ca-e5797578a77f', 'images', 'product/floorcleaner.avif', NULL, '2025-12-19 06:40:24.603404+00', '2025-12-19 06:40:24.603404+00', '2025-12-19 06:40:24.603404+00', '{"eTag": "\"dbd25880be3bea8fb2c916eb7f95ffdd-1\"", "size": 8880, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 8880, "httpStatusCode": 200}', 'aea0724a-2ece-493a-854d-7bc88f078755', NULL, NULL),
	('90eaaf48-5839-422f-85ae-b619542bf9a9', 'images', 'product/flour.avif', NULL, '2025-12-19 06:40:24.619686+00', '2025-12-19 06:40:24.619686+00', '2025-12-19 06:40:24.619686+00', '{"eTag": "\"9aaece444852a7757771512aa9e6dcd2-1\"", "size": 25527, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 25527, "httpStatusCode": 200}', '0eacc1c3-1ffe-49ca-ac1c-31016904edf9', NULL, NULL),
	('52effdad-d4e3-46a7-9a91-0ae14fd7e1e2', 'images', 'product/chips.avif', NULL, '2025-12-19 06:40:24.62559+00', '2025-12-19 06:40:24.62559+00', '2025-12-19 06:40:24.62559+00', '{"eTag": "\"bb735db89aff8cc374eb61a2836f0072-1\"", "size": 21583, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 21583, "httpStatusCode": 200}', 'e20502d5-2e2c-46e9-a7ec-95e38f53203e', NULL, NULL),
	('0fa44285-ed51-40ab-8a3d-d9d299ec905d', 'images', 'product/soap.avif', NULL, '2025-12-19 06:40:24.617764+00', '2025-12-19 06:40:24.617764+00', '2025-12-19 06:40:24.617764+00', '{"eTag": "\"10bd3f58128b16b6af4d74b41cecb460-1\"", "size": 6410, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 6410, "httpStatusCode": 200}', 'b056a785-62fc-4bac-9f21-41fc66ad5b16', NULL, NULL),
	('7f3f9a5e-adf0-431e-938f-164f6f853dd8', 'images', 'banner/b9fce4d5-49f2-432d-827d-cbfbe221ffc3.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 05:50:00.0147+00', '2025-12-23 05:50:00.0147+00', '2025-12-23 05:50:00.0147+00', '{"eTag": "\"068470e5ac9bf40eb4386a4e8af7ed1d\"", "size": 28120, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T05:50:00.000Z", "contentLength": 28120, "httpStatusCode": 200}', 'e9a53846-79c1-4ddd-b0a8-42bba738beec', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('a67883b1-57c7-4f24-a1f5-26f779f4debc', 'images', 'banner/6e109e98-52b3-4f13-867a-b691572a4aa3.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:22:39.231067+00', '2025-12-23 09:22:39.231067+00', '2025-12-23 09:22:39.231067+00', '{"eTag": "\"4552762154d5e739464cf6d73f142fa0\"", "size": 275937, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T09:22:40.000Z", "contentLength": 275937, "httpStatusCode": 200}', '3b3f252c-7059-41a3-a95d-7e8b2d33f221', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('bc87334b-f6e3-4171-8045-d3f27dcccf9a', 'images', 'brand/bd2876a0-1e46-444a-ae2b-34fa19a0d02f.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:31:59.267021+00', '2025-12-23 09:31:59.267021+00', '2025-12-23 09:31:59.267021+00', '{"eTag": "\"068470e5ac9bf40eb4386a4e8af7ed1d\"", "size": 28120, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T09:32:00.000Z", "contentLength": 28120, "httpStatusCode": 200}', '21412701-5036-41ac-9720-86735aabdf28', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('217c50de-9ef0-43dd-8403-209130540cfe', 'images', 'brand/3a68fded-01e3-4d7f-8760-f1dcbac046ba.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:32:09.950429+00', '2025-12-23 09:32:09.950429+00', '2025-12-23 09:32:09.950429+00', '{"eTag": "\"4552762154d5e739464cf6d73f142fa0\"", "size": 275937, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T09:32:10.000Z", "contentLength": 275937, "httpStatusCode": 200}', 'acbeb44f-fe49-4031-9221-200e68954e8d', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('49bbec08-5e3d-4985-93e6-0cc64b4e8514', 'images', 'brand/9b716b52-50a2-49db-aa86-713895f7754e.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:56:12.86504+00', '2025-12-24 04:56:12.86504+00', '2025-12-24 04:56:12.86504+00', '{"eTag": "\"0945c722a6c83196aea72ca22bcf586e\"", "size": 9624, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:56:13.000Z", "contentLength": 9624, "httpStatusCode": 200}', '4d73d544-9509-42ea-8b13-0fc6a8af6dd4', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('c7388cc2-bb2b-4d18-bff6-f938f5c2c143', 'images', 'brand/1bdacce8-7690-4779-9454-d60fe032773f.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:56:25.362075+00', '2025-12-24 04:56:25.362075+00', '2025-12-24 04:56:25.362075+00', '{"eTag": "\"0ca3fb67862435aa24b7096bca2fd404\"", "size": 33626, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:56:26.000Z", "contentLength": 33626, "httpStatusCode": 200}', '34f97af3-be77-4ed4-92f4-3b41a9f98cc5', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('e7fde813-85f6-41ec-8946-8065c3ae32c7', 'images', 'brand/9dc595d5-a66c-4b9a-84d3-e573b14f3d52.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:57:59.828409+00', '2025-12-24 04:57:59.828409+00', '2025-12-24 04:57:59.828409+00', '{"eTag": "\"5c0a1785177a535fbb49c57050658399\"", "size": 129366, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:58:00.000Z", "contentLength": 129366, "httpStatusCode": 200}', '2c743e62-39c3-4da2-9f1b-cf6a9bc740fc', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('100f7c72-3025-4e5f-8f91-ad1fd237b085', 'images', 'brand/ec727f05-6eed-45a3-98d2-caa7a722825f.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:59:52.620354+00', '2025-12-24 04:59:52.620354+00', '2025-12-24 04:59:52.620354+00', '{"eTag": "\"0f76c8b354dd2d9fd076f991dafaf008\"", "size": 148910, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:59:53.000Z", "contentLength": 148910, "httpStatusCode": 200}', 'aff194b2-03d9-4bba-a867-7f8fe34fa5be', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('d35d0992-6da4-47d6-80dc-099811da3bd2', 'images', 'brand/ab4da828-d1c9-44db-85db-06d9025df588.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:00:44.768774+00', '2025-12-24 05:00:44.768774+00', '2025-12-24 05:00:44.768774+00', '{"eTag": "\"a062ccf0a733d21ab0a46793456b3fb6\"", "size": 74657, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:00:45.000Z", "contentLength": 74657, "httpStatusCode": 200}', '51d20132-ea54-4481-aee1-ede556830e56', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('f4fbe5f2-aca5-4d82-9980-c4730ce41ea6', 'images', 'brand/80d259ff-fa4e-43a5-a75f-298f01c9d783.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:01:38.086184+00', '2025-12-24 05:01:38.086184+00', '2025-12-24 05:01:38.086184+00', '{"eTag": "\"a4be402ae390225fa4d9fd6dfb898c40\"", "size": 30615, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:01:39.000Z", "contentLength": 30615, "httpStatusCode": 200}', '9227cc4c-fe4f-4de0-8ce7-eb89a251aeb6', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('4077cf2e-e7c0-4ac2-a8b3-2184fcc7f788', 'images', 'brand/ccbba124-b45b-4f95-8306-61803c1e775c.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:02:33.64942+00', '2025-12-24 05:02:33.64942+00', '2025-12-24 05:02:33.64942+00', '{"eTag": "\"7801f3f4797addebd1ab77da00ae54e3\"", "size": 48526, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:02:34.000Z", "contentLength": 48526, "httpStatusCode": 200}', 'ef3a201e-2477-4355-9a29-e711f64c3834', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('e1b3e929-0c2a-471a-a76b-94069eaa47da', 'images', 'brand/ad347e9f-5c66-439d-9007-7c41e880092f.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:04:04.504672+00', '2025-12-24 05:04:04.504672+00', '2025-12-24 05:04:04.504672+00', '{"eTag": "\"75c372c21bc6e7325e84eb8b9d49c36d\"", "size": 57946, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:04:05.000Z", "contentLength": 57946, "httpStatusCode": 200}', '769ccd01-5cff-40cf-ab48-3735d443a629', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('227d228d-68f1-4241-9f34-2d829177a535', 'images', 'brand/59155e75-8596-42f4-a3e9-0307f245e34a.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:05:12.550254+00', '2025-12-24 05:05:12.550254+00', '2025-12-24 05:05:12.550254+00', '{"eTag": "\"56fc8fb1820800e2dbad87e8e1cd46ba\"", "size": 196715, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:05:13.000Z", "contentLength": 196715, "httpStatusCode": 200}', '93d5c03f-1c9e-48c1-a3ab-dec9de023c5e', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('06aff42b-ac30-435e-ac35-310478f89fe5', 'images', 'brand/4d389231-537b-4a58-94df-12583dd1f786.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:05:26.562445+00', '2025-12-24 05:05:26.562445+00', '2025-12-24 05:05:26.562445+00', '{"eTag": "\"6e0c40c88acc25c47a587fc3b041d2b4\"", "size": 103712, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:05:27.000Z", "contentLength": 103712, "httpStatusCode": 200}', '7b2edd82-8197-4d23-8505-5a7760d542ed', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('fe1ad590-8801-4f61-9693-086dbe6a675a', 'images', 'brand/018ceccb-ae5a-42c0-b9f7-afb0110d2f7f.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:06:48.27924+00', '2025-12-24 05:06:48.27924+00', '2025-12-24 05:06:48.27924+00', '{"eTag": "\"b9b1b9bcc7edbfea443d59dc71171802\"", "size": 251123, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:06:49.000Z", "contentLength": 251123, "httpStatusCode": 200}', '8dabdd2f-906d-4fbf-9501-da6810b7340c', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('6eb9e1c3-a128-48f7-8c48-d8e5673dd7b9', 'images', 'brand/7bd6062d-d592-4b5f-99bb-434dac2b7c34.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:10:51.6382+00', '2025-12-24 05:10:51.6382+00', '2025-12-24 05:10:51.6382+00', '{"eTag": "\"eb297b06c9001334a55c6b9a7dacc4a7\"", "size": 128375, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:10:52.000Z", "contentLength": 128375, "httpStatusCode": 200}', '9d13be5b-7650-4384-a5c5-08ae40d7b976', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('be62129b-a141-4929-87e4-8c63b46f9593', 'images', 'banner/f454a104-7d6d-4c12-9827-9f67d4e09652.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:21:24.629968+00', '2025-12-24 05:21:24.629968+00', '2025-12-24 05:21:24.629968+00', '{"eTag": "\"58fad2266008dc5d3aab7ea3aa8082b4\"", "size": 2314857, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:21:25.000Z", "contentLength": 2314857, "httpStatusCode": 200}', '2e9825eb-affe-4b22-a74c-da76de2aa22b', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('f3488980-e31d-4b2c-9800-1f305a0f3507', 'images', 'banner/d174d1f4-bd40-44fb-a384-4d4d0d0921ea.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 09:36:33.941976+00', '2025-12-24 09:36:33.941976+00', '2025-12-24 09:36:33.941976+00', '{"eTag": "\"58fad2266008dc5d3aab7ea3aa8082b4\"", "size": 2314857, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T09:36:34.000Z", "contentLength": 2314857, "httpStatusCode": 200}', '49ffcc2d-6dad-4fb0-8998-dbba313ab8c9', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}'),
	('df7a995b-04bc-447e-8106-8af1332bab93', 'images', 'product/4cb3b602-462a-4181-a709-82d8bc18d855.webp', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '2026-01-30 06:51:14.085572+00', '2026-01-30 06:51:14.085572+00', '2026-01-30 06:51:14.085572+00', '{"eTag": "\"8f4b5763351221b88ce5fb91100020e1\"", "size": 43346, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2026-01-30T06:51:15.000Z", "contentLength": 43346, "httpStatusCode": 200}', 'e839d422-a65b-47d6-bb46-eb90c3e20fcf', '69a77ac0-6f46-4c58-ac26-24bf2d5710e1', '{}');


--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 294, true);


--
-- Name: charges_config_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."charges_config_id_seq"', 3, true);


--
-- Name: membership_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."membership_id_seq"', 10026, true);


--
-- PostgreSQL database dump complete
--

-- \unrestrict dIhVkLzju3Jleog1GqXIBKUGqlEVaXOnRnU8egQWWZbqeqbqZAXCx50rq1r3s1d

RESET ALL;
