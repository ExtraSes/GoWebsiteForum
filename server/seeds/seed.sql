-- Seed purposes (категории)
INSERT INTO public.purposes(name) VALUES
  ('web'),('desktop'),('bots'),('cli'),('data')
ON CONFLICT (name) DO NOTHING;

-- Seed languages
INSERT INTO public.programming_languages(name) VALUES
  ('go'),('javascript'),('typescript'),('python'),('rust'),('java')
ON CONFLICT (name) DO NOTHING;

-- Sample libraries (дополняйте по мере необходимости)
INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Fiber', pl.id, p.id, 'https://gofiber.io/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='go' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Gin', pl.id, p.id, 'https://gin-gonic.com/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='go' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'GORM', pl.id, p.id, 'https://gorm.io/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='go' AND p.name='data'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Cobra', pl.id, p.id, 'https://cobra.dev/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='go' AND p.name='cli'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Telebot', pl.id, p.id, 'https://github.com/tucnak/telebot'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='go' AND p.name='bots'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

-- JS / TS
INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'React', pl.id, p.id, 'https://react.dev/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='javascript' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Express', pl.id, p.id, 'https://expressjs.com/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='javascript' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Electron', pl.id, p.id, 'https://www.electronjs.org/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='javascript' AND p.name='desktop'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Telegraf', pl.id, p.id, 'https://telegraf.js.org/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='javascript' AND p.name='bots'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'NestJS', pl.id, p.id, 'https://nestjs.com/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='typescript' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Zod', pl.id, p.id, 'https://zod.dev/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='typescript' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

-- Python
INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'FastAPI', pl.id, p.id, 'https://fastapi.tiangolo.com/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='python' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Django', pl.id, p.id, 'https://www.djangoproject.com/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='python' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Requests', pl.id, p.id, 'https://requests.readthedocs.io/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='python' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Pandas', pl.id, p.id, 'https://pandas.pydata.org/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='python' AND p.name='data'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Aiogram', pl.id, p.id, 'https://docs.aiogram.dev/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='python' AND p.name='bots'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

-- Rust / Java
INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Actix-web', pl.id, p.id, 'https://actix.rs/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='rust' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Tokio', pl.id, p.id, 'https://tokio.rs/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='rust' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Serde', pl.id, p.id, 'https://serde.rs/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='rust' AND p.name='data'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Spring Boot', pl.id, p.id, 'https://spring.io/projects/spring-boot'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='java' AND p.name='web'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'Hibernate', pl.id, p.id, 'https://hibernate.org/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='java' AND p.name='data'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;

INSERT INTO public.libraries(name, language_id, purpose_id, doc_url)
SELECT 'JavaFX', pl.id, p.id, 'https://openjfx.io/'
FROM public.programming_languages pl, public.purposes p
WHERE pl.name='java' AND p.name='desktop'
ON CONFLICT (name, language_id, purpose_id) DO NOTHING;
