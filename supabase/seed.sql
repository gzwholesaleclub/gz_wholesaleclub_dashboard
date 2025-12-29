SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- \restrict i6sMM0Tu3iul0Tqt2Mgu3xSUPIJYHRs7puJlmLu9O9Pc5tV9pmOjMEPnjttrzMf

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
	('00000000-0000-0000-0000-000000000000', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', 'authenticated', 'authenticated', 'agent@example.com', '$2a$10$EQxbwBySkBPST2DrjTwyTOWIU6wsABzUe.kEZvHxdQj5pqvQCajvy', '2025-12-19 07:26:19.544072+00', NULL, '', NULL, '', NULL, '', '', NULL, '2025-12-21 18:15:32.494476+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 07:26:19.514962+00', '2025-12-24 11:34:49.724883+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'authenticated', 'authenticated', 'test@example.com', '$2a$10$bzzHXKmEBGpFW2wcsxw1EuK0rj46ZKHzNDH9zJqi1odFGSIqdmqom', '2025-12-24 10:01:58.830104+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-24 10:01:58.797736+00', '2025-12-24 11:47:41.1425+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '5f40fd5e-7277-4cc8-a110-503ad993996d', 'authenticated', 'authenticated', 'admin@example.com', '$2a$10$BIPSgAc/vXlCZQQ.3ML/YeTGR4ahkKk5rTXaRhfJTkF9D6OTrW/.6', '2025-12-19 07:07:00.083895+00', NULL, '', NULL, '', NULL, '', '', NULL, '2025-12-29 04:30:27.555074+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 07:07:00.047275+00', '2025-12-29 04:54:02.876656+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '5720058c-70ce-4524-9082-8ae459137c28', 'authenticated', 'authenticated', 'agent2@example.com', '$2a$10$P1HBiLIq7lfvfNWZzIVmbeBZp2130KP1C8LuRMnLQhTPsN326UUuq', '2025-12-19 07:26:32.752686+00', NULL, '', NULL, '', NULL, '', '', NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-19 07:26:32.744598+00', '2025-12-24 09:44:41.805146+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('5f40fd5e-7277-4cc8-a110-503ad993996d', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{"sub": "5f40fd5e-7277-4cc8-a110-503ad993996d", "email": "admin@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:07:00.077806+00', '2025-12-19 07:07:00.077877+00', '2025-12-19 07:07:00.077877+00', '3e89cdb8-df60-4027-bc2a-112d09a25da9'),
	('6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '{"sub": "6d7b87f6-7802-4b8d-a08a-e9e6171595a5", "email": "agent@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:26:19.537187+00', '2025-12-19 07:26:19.537246+00', '2025-12-19 07:26:19.537246+00', 'd7c604b8-a3f6-4a0f-af87-96018a75f3b6'),
	('5720058c-70ce-4524-9082-8ae459137c28', '5720058c-70ce-4524-9082-8ae459137c28', '{"sub": "5720058c-70ce-4524-9082-8ae459137c28", "email": "agent2@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:26:32.75067+00', '2025-12-19 07:26:32.750725+00', '2025-12-19 07:26:32.750725+00', '8eb2237f-1117-4a60-9f37-c4a12b436033'),
	('9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', '9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', '{"sub": "9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562", "email": "agent3@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 07:26:47.919357+00', '2025-12-19 07:26:47.919406+00', '2025-12-19 07:26:47.919406+00', '5c8dab01-3511-473a-acd5-cb48883e1e3a'),
	('274e5966-942e-40f6-8ab3-0a71a5c65604', '274e5966-942e-40f6-8ab3-0a71a5c65604', '{"sub": "274e5966-942e-40f6-8ab3-0a71a5c65604", "email": "agent12@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-19 11:45:06.667185+00', '2025-12-19 11:45:06.667253+00', '2025-12-19 11:45:06.667253+00', '0b46ab69-3efd-4189-af89-86019ff7ea7b'),
	('c14f8431-75c5-4a76-aa88-c43f65082404', 'c14f8431-75c5-4a76-aa88-c43f65082404', '{"sub": "c14f8431-75c5-4a76-aa88-c43f65082404", "email": "agent5@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-22 11:23:34.024067+00', '2025-12-22 11:23:34.024126+00', '2025-12-22 11:23:34.024126+00', '42705387-51ea-4dae-9608-ff096e0c7da6'),
	('18107857-36e2-4f85-8e24-2aea3f7fb1cd', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', '{"sub": "18107857-36e2-4f85-8e24-2aea3f7fb1cd", "email": "test@example.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-24 10:01:58.824132+00', '2025-12-24 10:01:58.824191+00', '2025-12-24 10:01:58.824191+00', '91b21b9c-40f5-4cff-b322-84358d01f8b5');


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
	('3cd9ecde-ebd9-4468-92ea-4c5fce29066e', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 06:26:25.02162+00', '2025-12-24 12:12:49.194366+00', NULL, 'aal1', NULL, '2025-12-24 12:12:49.194249', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0', '59.182.133.195', NULL, NULL, NULL, NULL, NULL),
	('21d5eae3-40b9-414a-9d78-9ae6a9228cfa', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-29 04:30:27.555205+00', '2025-12-29 04:30:27.555205+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0', '117.243.246.229', NULL, NULL, NULL, NULL, NULL),
	('456e391d-bbfb-42c5-b904-424864d499de', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-22 05:10:51.139358+00', '2025-12-29 04:53:28.366684+00', NULL, 'aal1', NULL, '2025-12-29 04:53:28.366567', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', '49.47.192.66', NULL, NULL, NULL, NULL, NULL),
	('d2ba5b67-e276-4055-9600-79d14b186f42', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-22 12:26:43.420587+00', '2025-12-29 04:54:02.878532+00', NULL, 'aal1', NULL, '2025-12-29 04:54:02.878434', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', '117.243.246.229', NULL, NULL, NULL, NULL, NULL),
	('097227e5-1d5e-4779-8ad2-f857453a1b01', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:22:12.180366+00', '2025-12-23 09:22:12.180366+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0', '120.61.175.164', NULL, NULL, NULL, NULL, NULL),
	('5bf8729c-533c-4714-9185-8bb1b20b0a28', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-22 05:03:15.916778+00', '2025-12-24 05:34:51.248551+00', NULL, 'aal1', NULL, '2025-12-24 05:34:51.247833', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0', '117.211.224.147', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('5bf8729c-533c-4714-9185-8bb1b20b0a28', '2025-12-22 05:03:15.939749+00', '2025-12-22 05:03:15.939749+00', 'password', 'eb3cff43-3a68-409a-a753-4224a2608952'),
	('456e391d-bbfb-42c5-b904-424864d499de', '2025-12-22 05:10:51.144615+00', '2025-12-22 05:10:51.144615+00', 'password', 'f9a26143-3c56-4b01-b831-38dba7400c3e'),
	('d2ba5b67-e276-4055-9600-79d14b186f42', '2025-12-22 12:26:43.447109+00', '2025-12-22 12:26:43.447109+00', 'password', 'ffd1c873-08e3-450b-80bd-7ef739dd2658'),
	('097227e5-1d5e-4779-8ad2-f857453a1b01', '2025-12-23 09:22:12.204876+00', '2025-12-23 09:22:12.204876+00', 'password', '14d483aa-b857-414a-960e-dfd7977e85f0'),
	('3cd9ecde-ebd9-4468-92ea-4c5fce29066e', '2025-12-24 06:26:25.075435+00', '2025-12-24 06:26:25.075435+00', 'password', '0eedc660-480c-4749-9767-37c0d31feae4'),
	('21d5eae3-40b9-414a-9d78-9ae6a9228cfa', '2025-12-29 04:30:27.65726+00', '2025-12-29 04:30:27.65726+00', 'password', '432ad538-6b5c-4034-b560-faf876ba1a82');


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
	('00000000-0000-0000-0000-000000000000', 184, 'yog2tgqihtnx', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 12:26:43.437868+00', '2025-12-23 18:21:34.733449+00', NULL, 'd2ba5b67-e276-4055-9600-79d14b186f42'),
	('00000000-0000-0000-0000-000000000000', 193, 'xwvqn35ix2sz', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 11:56:57.320963+00', '2025-12-24 04:36:42.701241+00', 'lhqjc33gtbjo', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 195, 'pyaxp6lepdnt', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-24 04:36:42.710236+00', '2025-12-24 05:34:51.197607+00', 'xwvqn35ix2sz', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 196, 'a5nnxua3ybec', '5f40fd5e-7277-4cc8-a110-503ad993996d', false, '2025-12-24 05:34:51.223391+00', '2025-12-24 05:34:51.223391+00', 'pyaxp6lepdnt', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 197, 'ozydour4jk6d', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-24 06:26:25.047138+00', '2025-12-24 08:12:05.282526+00', NULL, '3cd9ecde-ebd9-4468-92ea-4c5fce29066e'),
	('00000000-0000-0000-0000-000000000000', 198, '2eoaxbm5qdqi', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-24 08:12:05.290617+00', '2025-12-24 09:15:48.238796+00', 'ozydour4jk6d', '3cd9ecde-ebd9-4468-92ea-4c5fce29066e'),
	('00000000-0000-0000-0000-000000000000', 199, 'dvcvyvvxsigc', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-24 09:15:48.249073+00', '2025-12-24 10:15:10.607772+00', '2eoaxbm5qdqi', '3cd9ecde-ebd9-4468-92ea-4c5fce29066e'),
	('00000000-0000-0000-0000-000000000000', 200, 'aka76hu5pnjr', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-24 10:15:10.613752+00', '2025-12-24 11:13:48.822974+00', 'dvcvyvvxsigc', '3cd9ecde-ebd9-4468-92ea-4c5fce29066e'),
	('00000000-0000-0000-0000-000000000000', 201, '7kmcq2p5kjzi', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-24 11:13:48.830396+00', '2025-12-24 12:12:49.167965+00', 'aka76hu5pnjr', '3cd9ecde-ebd9-4468-92ea-4c5fce29066e'),
	('00000000-0000-0000-0000-000000000000', 202, '2qworftfdqgd', '5f40fd5e-7277-4cc8-a110-503ad993996d', false, '2025-12-24 12:12:49.179177+00', '2025-12-24 12:12:49.179177+00', '7kmcq2p5kjzi', '3cd9ecde-ebd9-4468-92ea-4c5fce29066e'),
	('00000000-0000-0000-0000-000000000000', 203, '6tydscopxr3r', '5f40fd5e-7277-4cc8-a110-503ad993996d', false, '2025-12-29 04:30:27.605633+00', '2025-12-29 04:30:27.605633+00', NULL, '21d5eae3-40b9-414a-9d78-9ae6a9228cfa'),
	('00000000-0000-0000-0000-000000000000', 187, 'czvjmqpzu5fn', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 04:46:25.865038+00', '2025-12-29 04:53:28.326726+00', 'u6zntto4ocou', '456e391d-bbfb-42c5-b904-424864d499de'),
	('00000000-0000-0000-0000-000000000000', 204, 't7zj2diu5xwj', '5f40fd5e-7277-4cc8-a110-503ad993996d', false, '2025-12-29 04:53:28.3412+00', '2025-12-29 04:53:28.3412+00', 'czvjmqpzu5fn', '456e391d-bbfb-42c5-b904-424864d499de'),
	('00000000-0000-0000-0000-000000000000', 194, '2vdklznftwre', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 18:21:34.762979+00', '2025-12-29 04:54:02.872325+00', 'yog2tgqihtnx', 'd2ba5b67-e276-4055-9600-79d14b186f42'),
	('00000000-0000-0000-0000-000000000000', 205, 'tvpdexpxpzpj', '5f40fd5e-7277-4cc8-a110-503ad993996d', false, '2025-12-29 04:54:02.872831+00', '2025-12-29 04:54:02.872831+00', '2vdklznftwre', 'd2ba5b67-e276-4055-9600-79d14b186f42'),
	('00000000-0000-0000-0000-000000000000', 176, '5y25gt3ocg7s', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 05:03:15.931137+00', '2025-12-22 06:07:18.846064+00', NULL, '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 178, 'umclqljsdauv', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 06:07:18.857086+00', '2025-12-22 07:19:52.978612+00', '5y25gt3ocg7s', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 179, 'hc3egxixo775', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 07:19:52.988777+00', '2025-12-22 08:40:05.736824+00', 'umclqljsdauv', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 180, '63lfqkoriien', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 08:40:05.767031+00', '2025-12-22 09:39:26.374273+00', 'hc3egxixo775', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 181, 'rnkonmf3eq5g', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 09:39:26.383553+00', '2025-12-22 10:37:45.790976+00', '63lfqkoriien', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 182, 'lghpgrrq2kib', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 10:37:45.811444+00', '2025-12-22 11:40:31.838067+00', 'rnkonmf3eq5g', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 177, '63djctyxe7ku', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 05:10:51.141716+00', '2025-12-22 13:15:15.500037+00', NULL, '456e391d-bbfb-42c5-b904-424864d499de'),
	('00000000-0000-0000-0000-000000000000', 183, 'tb4nddnqy5f7', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 11:40:31.847377+00', '2025-12-23 03:54:06.338105+00', 'lghpgrrq2kib', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 185, 'u6zntto4ocou', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-22 13:15:15.521698+00', '2025-12-23 04:46:25.853632+00', '63djctyxe7ku', '456e391d-bbfb-42c5-b904-424864d499de'),
	('00000000-0000-0000-0000-000000000000', 186, 'v6bpcp7b3h5s', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 03:54:06.35531+00', '2025-12-23 04:56:26.994228+00', 'tb4nddnqy5f7', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 188, 'yl6lrtss426c', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 04:56:27.001985+00', '2025-12-23 05:55:05.065232+00', 'v6bpcp7b3h5s', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 189, 'rzexeokuh5ow', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 05:55:05.080587+00', '2025-12-23 07:43:54.197879+00', 'yl6lrtss426c', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 191, 'ckvwa7hmtlzn', '5f40fd5e-7277-4cc8-a110-503ad993996d', false, '2025-12-23 09:22:12.192171+00', '2025-12-23 09:22:12.192171+00', NULL, '097227e5-1d5e-4779-8ad2-f857453a1b01'),
	('00000000-0000-0000-0000-000000000000', 190, '52s5ptnwpuvb', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 07:43:54.226217+00', '2025-12-23 10:35:40.887039+00', 'rzexeokuh5ow', '5bf8729c-533c-4714-9185-8bb1b20b0a28'),
	('00000000-0000-0000-0000-000000000000', 192, 'lhqjc33gtbjo', '5f40fd5e-7277-4cc8-a110-503ad993996d', true, '2025-12-23 10:35:40.916045+00', '2025-12-23 11:56:57.311535+00', '52s5ptnwpuvb', '5bf8729c-533c-4714-9185-8bb1b20b0a28');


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
	('d0fe2e01-f45d-482b-a9d1-52edc1bd91f7', 'banner 1', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/banner/f454a104-7d6d-4c12-9827-9f67d4e09652.png', true, false, '2025-12-23 05:46:42.481115+00', '2025-12-23 05:46:42.481115+00'),
	('9a8feeca-d7b0-4261-8599-14af9da51acf', 'banner 2', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/banner/d174d1f4-bd40-44fb-a384-4d4d0d0921ea.png', true, true, '2025-12-24 09:36:39.240358+00', '2025-12-24 09:36:39.240358+00');


--
-- Data for Name: brands; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."brands" ("id", "name_en", "name_fr", "is_deleted", "created_at", "updated_at", "is_active", "image") VALUES
	('52724c72-6553-47c2-839d-d8854290268f', 'seconds', 'df', true, '2025-12-23 09:27:22.932368+00', '2025-12-23 09:27:22.932368+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/3a68fded-01e3-4d7f-8760-f1dcbac046ba.png'),
	('a3e5233f-12e7-4575-ba6f-96f4b37ab4c3', 'new', 'sd', true, '2025-12-23 09:27:12.226499+00', '2025-12-23 09:27:12.226499+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/bd2876a0-1e46-444a-ae2b-34fa19a0d02f.webp'),
	('1291f1f4-6783-473f-bb38-fae211beeafe', 'Aashirvaad', 'Aashirvaad', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/9b716b52-50a2-49db-aa86-713895f7754e.webp'),
	('89374730-a215-4039-ab36-3b9761e91c3e', 'Britannia', 'Britannia', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/9dc595d5-a66c-4b9a-84d3-e573b14f3d52.png'),
	('8637e95b-a479-4f72-98cd-1961165e07fd', 'Coca-Cola', 'Coca-Cola', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/ec727f05-6eed-45a3-98d2-caa7a722825f.png'),
	('4788b058-bd22-438e-8a44-7c62de74992e', 'Dove', 'Dove', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/ab4da828-d1c9-44db-85db-06d9025df588.png'),
	('7c07b4d4-b954-47e7-b8f2-b6308703cefd', 'Head & Shoulders', 'Head & Shoulders', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/80d259ff-fa4e-43a5-a75f-298f01c9d783.jpg'),
	('6612fb9b-6c6c-47d6-982a-0cec75508ee7', 'Lays', 'Lay’s', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/ad347e9f-5c66-439d-9007-7c41e880092f.webp'),
	('0b154239-4b11-4867-bb88-5ba3848c5c73', 'Lizol', 'Lizol', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/59155e75-8596-42f4-a3e9-0307f245e34a.jpg'),
	('448064eb-e62d-4ec0-8130-dd6b7bd2b6d5', 'Tropicana', 'Tropicana', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/4d389231-537b-4a58-94df-12583dd1f786.jpg'),
	('a7b81076-a1a2-45e4-9965-0c3764aef758', 'Vim', 'Vim', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/018ceccb-ae5a-42c0-b9f7-afb0110d2f7f.png'),
	('c4c3a7f0-d996-4127-9f48-e96417cc8934', 'India Gate', 'India Gate', false, '2025-12-24 04:50:44.50305+00', '2025-12-24 04:50:44.50305+00', true, 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/brand/7bd6062d-d592-4b5f-99bb-434dac2b7c34.jpg');


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."categories" ("name_en", "name_fr", "is_deleted", "created_at", "updated_at", "id", "is_active") VALUES
	('Groceries', 'Épicerie', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', true),
	('Beverages', 'Boissons', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'b0c2136b-ccfe-4ea7-8fda-b9862039eaea', true),
	('Household Essentials', 'Articles ménagers', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'ddf38e7a-f4bc-4d8c-b77f-a8491ec412d4', true),
	('Personal Care', 'Soins personnels', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'e203c7f6-5740-4c93-84ad-4bde286635b0', true),
	('Snacks', 'Collations', false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', '8aff71d1-0191-4165-85c3-8b87dac3e719', true);


--
-- Data for Name: pickup_locations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."pickup_locations" ("id", "name", "address", "is_deleted", "agent_user_id", "created_at") VALUES
	('bb2a5380-e96d-4950-8381-0c673d14f5cb', 'Downtown Branch', '12 Market Road, Downtown', false, NULL, '2025-12-19 07:31:09.545627+00'),
	('b6501dce-5b8e-420c-a5e6-390c6e3fd135', 'North Zone Branch', '88 North Street, North Zone', false, NULL, '2025-12-19 07:31:09.545627+00'),
	('2de4b345-59db-4002-a1fd-e3291caeca90', 'City Center Branch', '45 Central Avenue, City Center', false, '274e5966-942e-40f6-8ab3-0a71a5c65604', '2025-12-19 07:31:09.545627+00'),
	('5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'Airport Branch', 'Terminal 2, Airport Road', false, '6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '2025-12-19 07:31:09.545627+00');


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."products" ("id", "image_url", "name_en", "name_fr", "price", "points_earned", "stock_quantity", "is_deleted", "created_at", "updated_at", "category_id", "brand_id", "is_active") VALUES
	('c37a7042-a70a-4ad9-b3ed-4486a0423209', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/cola.avif', 'Cola Soft Drink 2L', 'Boisson Cola 2L', 2.50, 1, 200, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'b0c2136b-ccfe-4ea7-8fda-b9862039eaea', '8637e95b-a479-4f72-98cd-1961165e07fd', true),
	('8a27f2ab-36c6-4a35-a70d-44095aeccb98', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/soap.avif', 'Bath Soap Pack of 4', 'Savon de bain (lot de 4)', 3.00, 2, 110, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'e203c7f6-5740-4c93-84ad-4bde286635b0', '4788b058-bd22-438e-8a44-7c62de74992e', true),
	('bc77d171-34fa-422f-807c-9beb624b4504', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/rice.avif', 'Basmati Rice 6kg', 'Riz Basmati 5kg', 28.50, 10, 100, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', 'c4c3a7f0-d996-4127-9f48-e96417cc8934', true),
	('6b9704b5-116c-4178-bf0a-2a7a2a441798', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/chips.avif', 'Potato Chips 150g', 'Chips de pommes de terre 150g', 1.50, 1, 300, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', '8aff71d1-0191-4165-85c3-8b87dac3e719', '6612fb9b-6c6c-47d6-982a-0cec75508ee7', true),
	('13ff493d-693d-4175-bdac-9b960f891a6b', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/biscut.avif', 'Butter Biscuits 200g', 'Biscuits au beurre 200g', 1.20, 1, 250, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', '8aff71d1-0191-4165-85c3-8b87dac3e719', '89374730-a215-4039-ab36-3b9761e91c3e', true),
	('7237501d-d459-442d-8319-36a87c1a24e2', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/flour.avif', 'Wheat Flour 10kg ', 'Farine de blé 10kg', 12.00, 5, 80, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'dde8c908-a9da-4c92-9175-1fdf095c7ecc', '1291f1f4-6783-473f-bb38-fae211beeafe', true),
	('f70f16f8-d65c-408b-979d-1fd9f6e71c11', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/juice.avif', 'Orange Juice 1L', 'Jus d’orange 1L', 3.20, 2, 148, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'b0c2136b-ccfe-4ea7-8fda-b9862039eaea', '448064eb-e62d-4ec0-8130-dd6b7bd2b6d5', true),
	('ea05c591-4034-4ff9-991d-b2588a079636', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/dishwash.avif', 'Dishwash Liquid 500ml', 'Liquide vaisselle 500ml', 1.80, 1, 119, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'ddf38e7a-f4bc-4d8c-b77f-a8491ec412d4', 'a7b81076-a1a2-45e4-9965-0c3764aef758', true),
	('2b7475c3-5fbe-4ba6-a1bb-550031fd4400', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/floorcleaner.avif', 'Floor Cleaner 1L', 'Nettoyant sol 1L', 2.90, 2, 88, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'ddf38e7a-f4bc-4d8c-b77f-a8491ec412d4', '0b154239-4b11-4867-bb88-5ba3848c5c73', true),
	('38fad0cc-ac35-4f32-aceb-7c2f26340f43', 'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/shampoo.avif', 'Anti-Dandruff Shampoo', 'Shampooing antipelliculaire', 4.50, 3, 9, false, '2025-12-19 06:41:07.35823+00', '2025-12-19 06:41:07.35823+00', 'e203c7f6-5740-4c93-84ad-4bde286635b0', '7c07b4d4-b954-47e7-b8f2-b6308703cefd', true);


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."profiles" ("id", "membership_id", "membership_type", "membership_status", "total_points", "preferred_language", "role", "assigned_location_id", "membership_start_date", "membership_end_date", "is_deleted", "created_at", "updated_at", "full_name", "email", "blocked", "pincode", "landmark", "gender", "date_of_birth", "nationality", "state", "city", "address", "referral_code") VALUES
	('9c6ab909-5e9e-4c3a-8ed7-cbc61e51f562', '10020', 'none', 'pending_payment', 0, 'en', 'agent', '2de4b345-59db-4002-a1fd-e3291caeca90', NULL, NULL, false, '2025-12-19 07:26:47.91558+00', '2025-12-19 07:26:47.91558+00', 'agent 3', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ0EBAD5D1'),
	('274e5966-942e-40f6-8ab3-0a71a5c65604', '10021', 'none', 'pending_payment', 0, 'en', 'agent', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', NULL, NULL, false, '2025-12-19 11:45:06.615068+00', '2025-12-19 11:45:06.615068+00', 'agent 21', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ55D732C7'),
	('5f40fd5e-7277-4cc8-a110-503ad993996d', '10014', 'none', 'pending_payment', 0, 'en', 'admin', NULL, NULL, NULL, false, '2025-12-19 07:07:00.046962+00', '2025-12-19 07:07:00.046962+00', NULL, NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ12BC1287'),
	('5720058c-70ce-4524-9082-8ae459137c28', '10019', 'none', 'pending_payment', 0, 'en', 'agent', 'b6501dce-5b8e-420c-a5e6-390c6e3fd135', NULL, NULL, false, '2025-12-19 07:26:32.741042+00', '2025-12-19 07:26:32.741042+00', 'agent 1', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZBEA57DCF'),
	('6d7b87f6-7802-4b8d-a08a-e9e6171595a5', '10018', 'none', 'pending_payment', 0, 'fr', 'agent', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', NULL, NULL, false, '2025-12-19 07:26:19.512445+00', '2025-12-19 07:26:19.512445+00', 'agent', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZAC4BDF02'),
	('18107857-36e2-4f85-8e24-2aea3f7fb1cd', '10023', 'silver_prepay', 'active', 57222, 'en', 'customer', NULL, '2025-12-24', '2026-12-24', false, '2025-12-24 10:01:58.7968+00', '2025-12-24 10:01:58.7968+00', 'Test customer', 'test@gz.com', false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'GZ2ADCE75C');


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: favorites; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: membership_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."orders" ("id", "user_id", "pickup_location_id", "status", "payment_method", "total_amount", "total_points_redeemed", "created_at", "order_number") VALUES
	('48172646-c9bc-4ce2-a801-035319006585', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', '2de4b345-59db-4002-a1fd-e3291caeca90', 'completed', 'cash_at_pickup', 12.00, 0, '2025-12-24 10:42:14.44592+00', 'ORD-20251224-E37BDA'),
	('b58c9ae5-5410-4097-b17b-4f2d7a70d514', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', '2de4b345-59db-4002-a1fd-e3291caeca90', 'completed', 'cash_at_pickup', 8.20, 0, '2025-12-24 11:09:27.974597+00', 'ORD-20251224-E446C6'),
	('ab19e783-0f0b-4f36-a288-c236623eb867', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', '5c6d780b-150b-4f5b-b2d7-0871dd086ffa', 'completed', 'cash_at_pickup', 10.30, 0, '2025-12-24 11:24:26.162691+00', 'ORD-20251224-13C500');


--
-- Data for Name: prepay_plans; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."prepay_plans" ("id", "user_id", "plan_type", "weekly_deposit_amount", "start_date", "next_deposit_date", "status", "created_at", "updated_at", "end_date") VALUES
	('3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'silver', 20.00, '2025-12-24', '2025-12-24', 'active', '2025-12-24 10:19:35.519519+00', '2025-12-24 10:19:35.519519+00', '2026-12-24');


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."notifications" ("id", "user_id", "event", "message", "order_id", "prepay_plan_id", "is_read", "created_at", "updated_at") VALUES
	('87bba05e-f562-4950-98ad-66eb3712219b', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'prepay_joined', 'You have successfully joined the prepay plan.', NULL, '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', false, '2025-12-24 10:19:35.519519+00', '2025-12-24 10:19:35.519519+00'),
	('8e6d9842-70ab-41d5-99fc-d4a5ec8b7bb4', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'order_confirmed', 'Your order has been confirmed by the pickup location.', '48172646-c9bc-4ce2-a801-035319006585', NULL, false, '2025-12-24 10:52:30.517154+00', '2025-12-24 10:52:30.517154+00'),
	('53b2dc3c-c8e3-443f-9530-4b925cdc080e', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'order_completed', 'Your order has been completed.', '48172646-c9bc-4ce2-a801-035319006585', NULL, false, '2025-12-24 10:53:56.287023+00', '2025-12-24 10:53:56.287023+00'),
	('b8ae9bc5-9074-475b-8e57-448e8e81d41c', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'order_confirmed', 'Your order has been confirmed by the pickup location.', 'b58c9ae5-5410-4097-b17b-4f2d7a70d514', NULL, false, '2025-12-24 11:14:04.917156+00', '2025-12-24 11:14:04.917156+00'),
	('f0074c15-9289-446b-ae68-8fcb10d06074', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'order_completed', 'Your order has been completed.', 'b58c9ae5-5410-4097-b17b-4f2d7a70d514', NULL, false, '2025-12-24 11:14:21.894006+00', '2025-12-24 11:14:21.894006+00'),
	('ef592bf3-ce20-444b-a4f8-35b52f7aea64', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'order_confirmed', 'Your order has been confirmed by the pickup location.', 'ab19e783-0f0b-4f36-a288-c236623eb867', NULL, false, '2025-12-24 11:45:00.492373+00', '2025-12-24 11:45:00.492373+00'),
	('f4d786eb-7b2c-4336-8e90-94c94ec08273', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 'order_completed', 'Your order has been completed.', 'ab19e783-0f0b-4f36-a288-c236623eb867', NULL, false, '2025-12-24 11:45:23.975149+00', '2025-12-24 11:45:23.975149+00');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_items" ("id", "order_id", "product_id", "quantity", "price_at_purchase", "removed_by_agent", "removal_reason", "points_earned_at_purchase", "created_at", "updated_at") VALUES
	('d1cdc51e-5b87-4692-84bb-68bf149f4361', '48172646-c9bc-4ce2-a801-035319006585', '13ff493d-693d-4175-bdac-9b960f891a6b', 10, 1.20, false, NULL, 1, '2025-12-24 10:51:45.058256+00', '2025-12-24 10:51:45.058256+00'),
	('7003271d-641b-46a8-a465-384a9158f654', 'b58c9ae5-5410-4097-b17b-4f2d7a70d514', 'f70f16f8-d65c-408b-979d-1fd9f6e71c11', 2, 3.20, false, NULL, 2, '2025-12-24 11:09:27.974597+00', '2025-12-24 11:09:27.974597+00'),
	('0cd54e14-33e9-470c-9166-7c0e1407eadd', 'b58c9ae5-5410-4097-b17b-4f2d7a70d514', 'ea05c591-4034-4ff9-991d-b2588a079636', 1, 1.80, false, NULL, 1, '2025-12-24 11:09:27.974597+00', '2025-12-24 11:09:27.974597+00'),
	('0924a6c2-1360-41ba-bc78-1683b4fce40e', 'ab19e783-0f0b-4f36-a288-c236623eb867', '2b7475c3-5fbe-4ba6-a1bb-550031fd4400', 2, 2.90, false, NULL, 2, '2025-12-24 11:24:26.162691+00', '2025-12-24 11:24:26.162691+00'),
	('341d54ae-cffa-485f-bc88-a3701d46c155', 'ab19e783-0f0b-4f36-a288-c236623eb867', '38fad0cc-ac35-4f32-aceb-7c2f26340f43', 1, 4.50, false, NULL, 3, '2025-12-24 11:24:26.162691+00', '2025-12-24 11:24:26.162691+00');


--
-- Data for Name: order_alternative_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: point_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."point_transactions" ("id", "user_id", "point", "transaction_type", "related_order_id", "description", "created_at", "updated_at") VALUES
	('6b9f3d1c-e18d-4744-bc9e-e9ac99ef4be7', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:32:57.415857+00', '2025-12-24 10:32:57.415857+00'),
	('1b178e99-c50a-4d76-802e-24a844feb3a3', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('f3661dd2-ce39-4d4b-8271-67f84300bf94', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('4f801b26-2d77-4bb1-9d28-3ca4c3bc89b2', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('e35acb6f-a918-4e44-9b60-b7f2f30c78c2', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('3e05ddfc-65d0-4b71-b3dd-41279e1a0565', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('38feb0d7-11a6-46e7-90b6-0fa01a2126e5', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('a5f2d485-8642-4d3d-95d6-817c6131d8a2', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('b32069e8-4002-465c-bc8a-976e9cce8f6f', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('b988d1c4-5431-4188-84d8-09370e1c14a9', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('c41a0a11-d6f6-4cae-a193-d1df1af215ce', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('7af1cc1c-6fe7-4806-8bf4-eb49ca9189bd', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('93d7bb7e-111d-481a-a227-6a8d4a9a9a22', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('ad0dad8b-5723-4a38-88f3-8c77ecd5f8df', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('3346cfa5-8f51-480b-a8ca-a2633ec96565', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('ef735def-490f-46b7-bedf-3084387ba5ef', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('11318338-617b-4faf-a61e-cee712b7b9e7', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('49c2f3f4-4e18-44a8-885b-01043eb78e11', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('2af9abce-2f68-4740-9a16-5421c0551c15', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('74a5ccfd-4c3f-4513-b24e-1a40950aabb4', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('fbd11b50-b747-4044-8d39-3fc7195e1438', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('c68757cb-e3f6-4c7e-a218-5f84180754ff', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('a7fe6732-6f8f-4b5c-acc5-addce9e63ef1', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('cffb61a0-766f-4f6d-a990-064899fc7c72', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('af58f273-d976-4268-ab05-c5c1bc51cf2b', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('f6a58c1b-de3f-437b-9143-e2a54f7adc09', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 2200, 'weekly_bonus', NULL, 'Weekly prepay deposit bonus', '2025-12-24 10:37:11.00059+00', '2025-12-24 10:37:11.00059+00'),
	('002d7a12-2489-4501-bb93-aa9c69a54001', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 10, 'purchase_earned', '48172646-c9bc-4ce2-a801-035319006585', 'Points earned from completed order', '2025-12-24 10:53:56.287023+00', '2025-12-24 10:53:56.287023+00'),
	('6b5bac15-297d-47db-a592-7f0ba5be42cd', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 5, 'purchase_earned', 'b58c9ae5-5410-4097-b17b-4f2d7a70d514', 'Points earned from completed order', '2025-12-24 11:14:21.894006+00', '2025-12-24 11:14:21.894006+00'),
	('b3ebd09e-b5c9-4966-8c71-eff204b2732f', '18107857-36e2-4f85-8e24-2aea3f7fb1cd', 7, 'purchase_earned', 'ab19e783-0f0b-4f36-a288-c236623eb867', 'Points earned from completed order', '2025-12-24 11:45:23.975149+00', '2025-12-24 11:45:23.975149+00');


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

INSERT INTO "public"."prepay_payments" ("id", "prepay_plan_id", "amount", "payment_provider", "provider_reference", "deposit_date", "status", "created_at", "updated_at", "points_credited", "points_credited_at") VALUES
	('78c5f36f-7a3a-4a22-9b1c-153002d2ea98', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-19', 'success', '2025-12-24 10:26:41.039269+00', '2025-12-24 10:32:57.415857+00', true, '2025-12-24 10:32:57.415857+00'),
	('6e906340-6937-4d5a-b637-76631ce264af', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-18', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('89a3dbaa-577d-4ef0-aeb4-79ba8a05d3e5', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-17', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('0bf40b17-c85b-45a3-909f-b3c13ebd3996', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-16', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('195eafc6-400e-4ab6-83ee-7f1f588aa535', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-15', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('db52091a-0943-4257-b7a2-9f9d0b4fe9bb', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-14', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('e3d40370-cf9c-4510-b0a2-494f9b292048', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-13', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('7c31966b-b44f-4283-84d7-4d4915d27135', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-12', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('c73d2f55-b923-474a-8d7d-5f79ed074834', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-11', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('054e8c66-e7ca-4ecb-8043-f8d1024bb36a', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-10', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('edaac889-950b-4f84-af24-878c76fca4c3', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-09', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('c99a72eb-9b78-4511-92bc-d6f1a6482876', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-08', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('f6e1d9d6-74fa-4841-8b13-afb1cb1f5be0', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-07', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('0767d693-71f1-40f2-98ed-cd8d4b2b2880', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-06', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('d52c3782-f533-4349-835d-25f05c548eea', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-05', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('65c93fbe-4a31-4d4c-951a-e779aff7e326', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-04', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('719add07-06bd-4e92-bb9a-6512c6cc6615', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-03', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('c6b917ba-237b-4f12-886d-fc5f5a22de60', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-02', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('2089370f-2e84-4708-9f15-6c47bacece3e', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-12-01', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('6f18bbe0-0883-47e3-a7f1-ff954b633d2d', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-30', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('af95da3f-3e40-42b6-a791-d2078b0a463b', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-29', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('ced8e3e2-797d-4e93-8454-1668233662e8', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-28', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('bee43b04-78db-4540-80ff-1c5e744e8786', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-27', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('91715f41-b260-4459-b64a-80528e039f72', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-26', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('cf91ce31-aba5-4ff3-83a9-08cd63c3ee6f', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-25', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00'),
	('3e8a7521-b6f9-4c00-8109-adbbd32a1ff6', '3a2278ba-d96f-4d8a-90d5-928d9dd1dd06', 20.00, NULL, NULL, '2025-11-24', 'success', '2025-12-24 10:36:20.796683+00', '2025-12-24 10:37:11.00059+00', true, '2025-12-24 10:37:11.00059+00');


--
-- Data for Name: product_offers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."product_offers" ("id", "product_id", "offer_type", "offer_value", "start_date", "end_date", "is_active", "is_deleted", "created_at", "updated_at") VALUES
	('6032406f-8e1f-4768-baf1-68e426888b17', '8a27f2ab-36c6-4a35-a70d-44095aeccb98', 'percentage', 10.00, '2025-12-16 00:00:00+00', '2025-12-31 00:00:00+00', true, false, '2025-12-23 05:49:26.805722+00', '2025-12-23 05:49:26.805722+00'),
	('2e14b456-261c-4f7a-b06c-b1e7a4a02bea', '13ff493d-693d-4175-bdac-9b960f891a6b', 'flat', 10.00, '2025-12-22 00:00:00+00', '2025-12-31 00:00:00+00', true, true, '2025-12-23 09:23:29.01528+00', '2025-12-23 09:23:29.01528+00'),
	('91fbf53c-61c4-4649-82c5-9666b8be153e', 'c37a7042-a70a-4ad9-b3ed-4486a0423209', 'flat', 10.00, '2025-12-15 00:00:00+00', '2025-12-31 00:00:00+00', true, false, '2025-12-23 05:57:12.22843+00', '2025-12-23 05:57:12.22843+00');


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

INSERT INTO "storage"."objects" ("id", "bucket_id", "name", "owner", "created_at", "updated_at", "last_accessed_at", "metadata", "version", "owner_id", "user_metadata", "level") VALUES
	('bfbc2dd9-41f1-4cc4-aa50-ee5a2c8f7f6c', 'images', 'product/cola.avif', NULL, '2025-12-19 06:40:24.580139+00', '2025-12-19 06:40:24.580139+00', '2025-12-19 06:40:24.580139+00', '{"eTag": "\"5081567579aa08bc760e19bb43ca96cc-1\"", "size": 10286, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 10286, "httpStatusCode": 200}', '23bbcc5e-3855-4073-8ae4-ff6d0cec6646', NULL, NULL, 2),
	('9c0d2b6c-c3fb-405c-bfef-856b94d13490', 'images', 'product/rice.avif', NULL, '2025-12-19 06:40:24.593228+00', '2025-12-19 06:40:24.593228+00', '2025-12-19 06:40:24.593228+00', '{"eTag": "\"a97487e77067be54e836d37612e8d38d-1\"", "size": 21085, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 21085, "httpStatusCode": 200}', '76a6f43d-fe89-4c3c-bd38-b3842cc3f748', NULL, NULL, 2),
	('a485ec95-7ba9-4cb7-a374-05c87bda6165', 'images', 'product/dishwash.avif', NULL, '2025-12-19 06:40:24.595366+00', '2025-12-19 06:40:24.595366+00', '2025-12-19 06:40:24.595366+00', '{"eTag": "\"1b098b5aae0a4404b56f71424ad146fa-1\"", "size": 8721, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 8721, "httpStatusCode": 200}', 'b26d850f-0a9c-4805-9455-60a2d43f5384', NULL, NULL, 2),
	('8332db45-8585-4a5b-83e9-fb90a00060ad', 'images', 'product/juice.avif', NULL, '2025-12-19 06:40:24.594003+00', '2025-12-19 06:40:24.594003+00', '2025-12-19 06:40:24.594003+00', '{"eTag": "\"c95f4854853a8309e2bcd74aa42b4388-1\"", "size": 12410, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 12410, "httpStatusCode": 200}', '5ac3f15d-a5a3-4640-a920-834b3fd33236', NULL, NULL, 2),
	('4f87f628-7624-434f-9008-264ae9bc6658', 'images', 'product/shampoo.avif', NULL, '2025-12-19 06:40:24.606196+00', '2025-12-19 06:40:24.606196+00', '2025-12-19 06:40:24.606196+00', '{"eTag": "\"15b5237cefbe0095da81330a4ab95511-1\"", "size": 11089, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 11089, "httpStatusCode": 200}', '17196ca7-3bc9-40ff-b6d5-013eb21b9262', NULL, NULL, 2),
	('f2e1ec54-cb4a-40fb-a68c-00c59cd6d872', 'images', 'product/biscut.avif', NULL, '2025-12-19 06:40:24.605721+00', '2025-12-19 06:40:24.605721+00', '2025-12-19 06:40:24.605721+00', '{"eTag": "\"2240e16095a5b9d1299ccef5ba3ab560-1\"", "size": 19958, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 19958, "httpStatusCode": 200}', 'a19bd290-f727-425f-9490-cb0e4bc319f8', NULL, NULL, 2),
	('f3514044-e71f-4716-b3ca-e5797578a77f', 'images', 'product/floorcleaner.avif', NULL, '2025-12-19 06:40:24.603404+00', '2025-12-19 06:40:24.603404+00', '2025-12-19 06:40:24.603404+00', '{"eTag": "\"dbd25880be3bea8fb2c916eb7f95ffdd-1\"", "size": 8880, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 8880, "httpStatusCode": 200}', 'aea0724a-2ece-493a-854d-7bc88f078755', NULL, NULL, 2),
	('90eaaf48-5839-422f-85ae-b619542bf9a9', 'images', 'product/flour.avif', NULL, '2025-12-19 06:40:24.619686+00', '2025-12-19 06:40:24.619686+00', '2025-12-19 06:40:24.619686+00', '{"eTag": "\"9aaece444852a7757771512aa9e6dcd2-1\"", "size": 25527, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 25527, "httpStatusCode": 200}', '0eacc1c3-1ffe-49ca-ac1c-31016904edf9', NULL, NULL, 2),
	('52effdad-d4e3-46a7-9a91-0ae14fd7e1e2', 'images', 'product/chips.avif', NULL, '2025-12-19 06:40:24.62559+00', '2025-12-19 06:40:24.62559+00', '2025-12-19 06:40:24.62559+00', '{"eTag": "\"bb735db89aff8cc374eb61a2836f0072-1\"", "size": 21583, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 21583, "httpStatusCode": 200}', 'e20502d5-2e2c-46e9-a7ec-95e38f53203e', NULL, NULL, 2),
	('0fa44285-ed51-40ab-8a3d-d9d299ec905d', 'images', 'product/soap.avif', NULL, '2025-12-19 06:40:24.617764+00', '2025-12-19 06:40:24.617764+00', '2025-12-19 06:40:24.617764+00', '{"eTag": "\"10bd3f58128b16b6af4d74b41cecb460-1\"", "size": 6410, "mimetype": "image/avif", "cacheControl": "max-age=3600", "lastModified": "2025-12-19T06:40:25.000Z", "contentLength": 6410, "httpStatusCode": 200}', 'b056a785-62fc-4bac-9f21-41fc66ad5b16', NULL, NULL, 2),
	('7f3f9a5e-adf0-431e-938f-164f6f853dd8', 'images', 'banner/b9fce4d5-49f2-432d-827d-cbfbe221ffc3.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 05:50:00.0147+00', '2025-12-23 05:50:00.0147+00', '2025-12-23 05:50:00.0147+00', '{"eTag": "\"068470e5ac9bf40eb4386a4e8af7ed1d\"", "size": 28120, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T05:50:00.000Z", "contentLength": 28120, "httpStatusCode": 200}', 'e9a53846-79c1-4ddd-b0a8-42bba738beec', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('a67883b1-57c7-4f24-a1f5-26f779f4debc', 'images', 'banner/6e109e98-52b3-4f13-867a-b691572a4aa3.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:22:39.231067+00', '2025-12-23 09:22:39.231067+00', '2025-12-23 09:22:39.231067+00', '{"eTag": "\"4552762154d5e739464cf6d73f142fa0\"", "size": 275937, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T09:22:40.000Z", "contentLength": 275937, "httpStatusCode": 200}', '3b3f252c-7059-41a3-a95d-7e8b2d33f221', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('bc87334b-f6e3-4171-8045-d3f27dcccf9a', 'images', 'brand/bd2876a0-1e46-444a-ae2b-34fa19a0d02f.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:31:59.267021+00', '2025-12-23 09:31:59.267021+00', '2025-12-23 09:31:59.267021+00', '{"eTag": "\"068470e5ac9bf40eb4386a4e8af7ed1d\"", "size": 28120, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T09:32:00.000Z", "contentLength": 28120, "httpStatusCode": 200}', '21412701-5036-41ac-9720-86735aabdf28', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('217c50de-9ef0-43dd-8403-209130540cfe', 'images', 'brand/3a68fded-01e3-4d7f-8760-f1dcbac046ba.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-23 09:32:09.950429+00', '2025-12-23 09:32:09.950429+00', '2025-12-23 09:32:09.950429+00', '{"eTag": "\"4552762154d5e739464cf6d73f142fa0\"", "size": 275937, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-23T09:32:10.000Z", "contentLength": 275937, "httpStatusCode": 200}', 'acbeb44f-fe49-4031-9221-200e68954e8d', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('49bbec08-5e3d-4985-93e6-0cc64b4e8514', 'images', 'brand/9b716b52-50a2-49db-aa86-713895f7754e.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:56:12.86504+00', '2025-12-24 04:56:12.86504+00', '2025-12-24 04:56:12.86504+00', '{"eTag": "\"0945c722a6c83196aea72ca22bcf586e\"", "size": 9624, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:56:13.000Z", "contentLength": 9624, "httpStatusCode": 200}', '4d73d544-9509-42ea-8b13-0fc6a8af6dd4', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('c7388cc2-bb2b-4d18-bff6-f938f5c2c143', 'images', 'brand/1bdacce8-7690-4779-9454-d60fe032773f.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:56:25.362075+00', '2025-12-24 04:56:25.362075+00', '2025-12-24 04:56:25.362075+00', '{"eTag": "\"0ca3fb67862435aa24b7096bca2fd404\"", "size": 33626, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:56:26.000Z", "contentLength": 33626, "httpStatusCode": 200}', '34f97af3-be77-4ed4-92f4-3b41a9f98cc5', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('e7fde813-85f6-41ec-8946-8065c3ae32c7', 'images', 'brand/9dc595d5-a66c-4b9a-84d3-e573b14f3d52.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:57:59.828409+00', '2025-12-24 04:57:59.828409+00', '2025-12-24 04:57:59.828409+00', '{"eTag": "\"5c0a1785177a535fbb49c57050658399\"", "size": 129366, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:58:00.000Z", "contentLength": 129366, "httpStatusCode": 200}', '2c743e62-39c3-4da2-9f1b-cf6a9bc740fc', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('100f7c72-3025-4e5f-8f91-ad1fd237b085', 'images', 'brand/ec727f05-6eed-45a3-98d2-caa7a722825f.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 04:59:52.620354+00', '2025-12-24 04:59:52.620354+00', '2025-12-24 04:59:52.620354+00', '{"eTag": "\"0f76c8b354dd2d9fd076f991dafaf008\"", "size": 148910, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T04:59:53.000Z", "contentLength": 148910, "httpStatusCode": 200}', 'aff194b2-03d9-4bba-a867-7f8fe34fa5be', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('d35d0992-6da4-47d6-80dc-099811da3bd2', 'images', 'brand/ab4da828-d1c9-44db-85db-06d9025df588.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:00:44.768774+00', '2025-12-24 05:00:44.768774+00', '2025-12-24 05:00:44.768774+00', '{"eTag": "\"a062ccf0a733d21ab0a46793456b3fb6\"", "size": 74657, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:00:45.000Z", "contentLength": 74657, "httpStatusCode": 200}', '51d20132-ea54-4481-aee1-ede556830e56', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('f4fbe5f2-aca5-4d82-9980-c4730ce41ea6', 'images', 'brand/80d259ff-fa4e-43a5-a75f-298f01c9d783.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:01:38.086184+00', '2025-12-24 05:01:38.086184+00', '2025-12-24 05:01:38.086184+00', '{"eTag": "\"a4be402ae390225fa4d9fd6dfb898c40\"", "size": 30615, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:01:39.000Z", "contentLength": 30615, "httpStatusCode": 200}', '9227cc4c-fe4f-4de0-8ce7-eb89a251aeb6', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('4077cf2e-e7c0-4ac2-a8b3-2184fcc7f788', 'images', 'brand/ccbba124-b45b-4f95-8306-61803c1e775c.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:02:33.64942+00', '2025-12-24 05:02:33.64942+00', '2025-12-24 05:02:33.64942+00', '{"eTag": "\"7801f3f4797addebd1ab77da00ae54e3\"", "size": 48526, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:02:34.000Z", "contentLength": 48526, "httpStatusCode": 200}', 'ef3a201e-2477-4355-9a29-e711f64c3834', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('e1b3e929-0c2a-471a-a76b-94069eaa47da', 'images', 'brand/ad347e9f-5c66-439d-9007-7c41e880092f.webp', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:04:04.504672+00', '2025-12-24 05:04:04.504672+00', '2025-12-24 05:04:04.504672+00', '{"eTag": "\"75c372c21bc6e7325e84eb8b9d49c36d\"", "size": 57946, "mimetype": "image/webp", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:04:05.000Z", "contentLength": 57946, "httpStatusCode": 200}', '769ccd01-5cff-40cf-ab48-3735d443a629', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('227d228d-68f1-4241-9f34-2d829177a535', 'images', 'brand/59155e75-8596-42f4-a3e9-0307f245e34a.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:05:12.550254+00', '2025-12-24 05:05:12.550254+00', '2025-12-24 05:05:12.550254+00', '{"eTag": "\"56fc8fb1820800e2dbad87e8e1cd46ba\"", "size": 196715, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:05:13.000Z", "contentLength": 196715, "httpStatusCode": 200}', '93d5c03f-1c9e-48c1-a3ab-dec9de023c5e', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('06aff42b-ac30-435e-ac35-310478f89fe5', 'images', 'brand/4d389231-537b-4a58-94df-12583dd1f786.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:05:26.562445+00', '2025-12-24 05:05:26.562445+00', '2025-12-24 05:05:26.562445+00', '{"eTag": "\"6e0c40c88acc25c47a587fc3b041d2b4\"", "size": 103712, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:05:27.000Z", "contentLength": 103712, "httpStatusCode": 200}', '7b2edd82-8197-4d23-8505-5a7760d542ed', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('fe1ad590-8801-4f61-9693-086dbe6a675a', 'images', 'brand/018ceccb-ae5a-42c0-b9f7-afb0110d2f7f.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:06:48.27924+00', '2025-12-24 05:06:48.27924+00', '2025-12-24 05:06:48.27924+00', '{"eTag": "\"b9b1b9bcc7edbfea443d59dc71171802\"", "size": 251123, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:06:49.000Z", "contentLength": 251123, "httpStatusCode": 200}', '8dabdd2f-906d-4fbf-9501-da6810b7340c', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('6eb9e1c3-a128-48f7-8c48-d8e5673dd7b9', 'images', 'brand/7bd6062d-d592-4b5f-99bb-434dac2b7c34.jpg', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:10:51.6382+00', '2025-12-24 05:10:51.6382+00', '2025-12-24 05:10:51.6382+00', '{"eTag": "\"eb297b06c9001334a55c6b9a7dacc4a7\"", "size": 128375, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:10:52.000Z", "contentLength": 128375, "httpStatusCode": 200}', '9d13be5b-7650-4384-a5c5-08ae40d7b976', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('be62129b-a141-4929-87e4-8c63b46f9593', 'images', 'banner/f454a104-7d6d-4c12-9827-9f67d4e09652.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 05:21:24.629968+00', '2025-12-24 05:21:24.629968+00', '2025-12-24 05:21:24.629968+00', '{"eTag": "\"58fad2266008dc5d3aab7ea3aa8082b4\"", "size": 2314857, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T05:21:25.000Z", "contentLength": 2314857, "httpStatusCode": 200}', '2e9825eb-affe-4b22-a74c-da76de2aa22b', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2),
	('f3488980-e31d-4b2c-9800-1f305a0f3507', 'images', 'banner/d174d1f4-bd40-44fb-a384-4d4d0d0921ea.png', '5f40fd5e-7277-4cc8-a110-503ad993996d', '2025-12-24 09:36:33.941976+00', '2025-12-24 09:36:33.941976+00', '2025-12-24 09:36:33.941976+00', '{"eTag": "\"58fad2266008dc5d3aab7ea3aa8082b4\"", "size": 2314857, "mimetype": "image/png", "cacheControl": "max-age=3600", "lastModified": "2025-12-24T09:36:34.000Z", "contentLength": 2314857, "httpStatusCode": 200}', '49ffcc2d-6dad-4fb0-8998-dbba313ab8c9', '5f40fd5e-7277-4cc8-a110-503ad993996d', '{}', 2);


--
-- Data for Name: prefixes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."prefixes" ("bucket_id", "name", "created_at", "updated_at") VALUES
	('images', 'product', '2025-12-19 06:39:06.761467+00', '2025-12-19 06:39:06.761467+00'),
	('images', 'banner', '2025-12-23 05:50:00.0147+00', '2025-12-23 05:50:00.0147+00'),
	('images', 'brand', '2025-12-23 09:31:59.267021+00', '2025-12-23 09:31:59.267021+00');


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

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 205, true);


--
-- Name: membership_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."membership_id_seq"', 10023, true);


--
-- PostgreSQL database dump complete
--

-- \unrestrict i6sMM0Tu3iul0Tqt2Mgu3xSUPIJYHRs7puJlmLu9O9Pc5tV9pmOjMEPnjttrzMf

RESET ALL;
