import * as Dialog from '@radix-ui/react-dialog'
import { useEffect, useRef, useState } from 'react'

export default function App() {
  const [health, setHealth] = useState<string>('...')
  const defaultLanguages = ['go','javascript','typescript','python','rust','java']
  const [languages, setLanguages] = useState<string[]>(defaultLanguages)
  const [selectedLang, setSelectedLang] = useState<string>('')
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCat, setSelectedCat] = useState<string>('')
  const [libraries, setLibraries] = useState<{ name: string; desc: string; cats?: string[] }[]>([])
  const requestIdRef = useRef(0)
  // Client-side fallback to ensure instant UI feedback
  const clientFallback: Record<string, {categories: string[]; libraries: {name: string; desc: string; cats: string[]}[]}> = {
    go: {
      categories: ['web','cli','data','bots'],
      libraries: [
        { name: 'Fiber', desc: 'Веб-фреймворк с высокой производительностью', cats: ['web'] },
        { name: 'Gin', desc: 'Лёгкий HTTP веб-фреймворк', cats: ['web'] },
        { name: 'GORM', desc: 'ORM для работы с базами данных', cats: ['data'] },
        { name: 'Cobra', desc: 'Создание CLI приложений', cats: ['cli'] },
        { name: 'Telebot', desc: 'Телеграм-боты на Go', cats: ['bots'] },
      ],
    },
    javascript: {
      categories: ['web','cli','bots','desktop'],
      libraries: [
        { name: 'React', desc: 'UI библиотека для интерфейсов', cats: ['web'] },
        { name: 'Express', desc: 'Минималистичный веб-фреймворк', cats: ['web'] },
        { name: 'Axios', desc: 'HTTP-клиент', cats: ['web','desktop'] },
        { name: 'Electron', desc: 'Десктопные приложения', cats: ['desktop'] },
        { name: 'Telegraf', desc: 'Телеграм-боты', cats: ['bots'] },
      ],
    },
    typescript: {
      categories: ['web','cli','bots'],
      libraries: [
        { name: 'NestJS', desc: 'Серверный фреймворк на TS', cats: ['web'] },
        { name: 'Zod', desc: 'Схемы и валидация', cats: ['web'] },
        { name: 'ts-node', desc: 'Запуск TS без сборки', cats: ['cli'] },
        { name: 'grammY', desc: 'Телеграм-боты', cats: ['bots'] },
      ],
    },
    python: {
      categories: ['web','data','bots','cli'],
      libraries: [
        { name: 'FastAPI', desc: 'Современный веб-фреймворк', cats: ['web'] },
        { name: 'Django', desc: 'Полноценный веб-фреймворк', cats: ['web'] },
        { name: 'Requests', desc: 'HTTP-клиент', cats: ['web'] },
        { name: 'Pandas', desc: 'Аналитика данных', cats: ['data'] },
        { name: 'Aiogram', desc: 'Телеграм-боты', cats: ['bots'] },
        { name: 'Typer', desc: 'Красивые CLI', cats: ['cli'] },
      ],
    },
    rust: {
      categories: ['web','cli','data'],
      libraries: [
        { name: 'Actix-web', desc: 'Веб-фреймворк', cats: ['web'] },
        { name: 'Tokio', desc: 'Асинхронный runtime', cats: ['web'] },
        { name: 'Serde', desc: 'Сериализация', cats: ['web','data'] },
        { name: 'Clap', desc: 'CLI аргументы', cats: ['cli'] },
      ],
    },
    java: {
      categories: ['web','data','desktop'],
      libraries: [
        { name: 'Spring Boot', desc: 'Быстрые продакшн-сервисы', cats: ['web'] },
        { name: 'Hibernate', desc: 'ORM для Java', cats: ['data'] },
        { name: 'JavaFX', desc: 'Десктопные UI', cats: ['desktop'] },
      ],
    },
  }

  const listRef = typeof window !== 'undefined' ? (document.getElementById('lib-list-anchor') as HTMLDivElement | null) : null
  const [query, setQuery] = useState<string>('')
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false)
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('gwf:favorites')
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })
  const persistFavorites = (next: Record<string, boolean>) => {
    setFavorites(next)
    try { localStorage.setItem('gwf:favorites', JSON.stringify(next)) } catch {}
  }
  const favKey = (lang: string, name: string) => `${lang}:${name}`

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(data => setHealth(data.status ?? 'unknown'))
      .catch(() => setHealth('offline'))
  }, [])

  useEffect(() => {
    fetch('/api/libraries')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data.languages)) {
          setLanguages(data.languages)
        }
      })
      .catch(() => setLanguages(defaultLanguages))
  }, [])

  // Read ?lang from URL once languages are loaded or changed
  useEffect(() => {
    const url = new URL(window.location.href)
    const urlLang = url.searchParams.get('lang') || ''
    if (urlLang && languages.includes(urlLang) && urlLang !== selectedLang) {
      setSelectedLang(urlLang)
    }
  }, [languages])

  useEffect(() => {
    if (!selectedLang) return
    // Instant fallback update
    if (clientFallback[selectedLang]) {
      const fb = clientFallback[selectedLang]
      setLibraries(fb.libraries)
      setCategories(fb.categories)
      setSelectedCat((prev) => prev && fb.categories.includes(prev) ? prev : (fb.categories[0] || ''))
    }
    // Protect against race conditions
    const currentId = ++requestIdRef.current
    fetch(`/api/libraries?lang=${encodeURIComponent(selectedLang)}`)
      .then(r => r.json())
      .then(data => {
        if (currentId !== requestIdRef.current) return
        const libs = Array.isArray(data.libraries) ? data.libraries : []
        const cats = Array.isArray(data.categories) ? data.categories : []
        if (libs.length) setLibraries(libs)
        if (cats.length) {
          setCategories(cats)
          setSelectedCat((prev) => prev && cats.includes(prev) ? prev : (cats[0] || ''))
        }
      })
      .catch(() => {
        // keep fallback; do not clear state on error
      })
    // Scroll to list on selection
    setTimeout(() => {
      const anchor = document.getElementById('lib-list-anchor')
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }, [selectedLang])

  // Sync selected language to URL
  useEffect(() => {
    const url = new URL(window.location.href)
    if (selectedLang) url.searchParams.set('lang', selectedLang)
    else url.searchParams.delete('lang')
    window.history.replaceState(null, '', url.toString())
  }, [selectedLang])

  return (
    <div className="mx-auto max-w-4xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">GoWebsiteForum</h1>
        <span className={`text-sm ${health === 'ok' ? 'text-emerald-300' : 'text-rose-300'}`}>API: {health}</span>
      </header>

      <main className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="rounded-2xl border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur md:col-span-1">
          <h2 className="text-lg font-semibold text-white">Выбор языка программирования</h2>
          <div className="mt-4 flex w-full max-w-xs flex-col gap-3">
            {languages.map((lang) => {
              const isActive = selectedLang === lang
              const icon = {
                go: '🐹',
                javascript: '🟨',
                typescript: '🔷',
                python: '🐍',
                rust: '🦀',
                java: '☕'
              } as Record<string, string>
              return (
                <button
                  key={lang}
                  onClick={() => setSelectedLang(lang)}
                  className={`w-full rounded-xl border px-4 py-3 text-base md:text-lg transition backdrop-blur will-change-transform text-left ${
                    isActive
                      ? 'border-emerald-400/60 bg-emerald-400/20 text-emerald-100 shadow-emerald-500/20 scale-[1.01]'
                      : 'border-white/10 bg-white/5 text-white/90 hover:bg-white/10 hover:border-white/20 hover:scale-[1.01] hover:shadow-lg'
                  } duration-200 ease-out`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <span aria-hidden className="text-2xl md:text-3xl">{icon[lang] ?? '📦'}</span>
                      <span className="capitalize">{lang}</span>
                    </span>
                    
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="space-y-4 md:col-span-2" id="lib-list-anchor">
          {selectedLang && categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCat === cat
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCat(cat === selectedCat ? '' : cat)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${active ? 'border-sky-400/60 bg-sky-400/20 text-sky-100' : 'border-white/10 bg-white/5 text-white/90 hover:bg-white/10 hover:border-white/20'}`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          )}

          {selectedLang && (selectedCat ? libraries.filter(l => (l.cats||[]).includes(selectedCat)).length > 0 : libraries.length > 0) && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {libraries
                .filter((lib) => (selectedCat ? (lib.cats || []).includes(selectedCat) : true))
                .map((lib) => {
                  const key = favKey(selectedLang, lib.name)
                  const isFav = favorites[key] === true
                  return (
                    <div key={lib.name} className="rounded-xl border border-white/10 bg-white/10 p-4 shadow-xl backdrop-blur">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-white">{lib.name}</div>
                          <div className="mt-1 text-sm text-white/80">{lib.desc}</div>
                          {Array.isArray(lib.cats) && lib.cats.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {lib.cats.map((c) => (
                                <span key={c} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-white/70">{c}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
                          onClick={() => {
                            const next = { ...favorites }
                            if (isFav) delete next[key]; else next[key] = true
                            persistFavorites(next)
                          }}
                          className={`rounded-md border px-2 py-1 text-xs transition ${
                            isFav
                              ? 'border-yellow-400/60 bg-yellow-400/20 text-yellow-100'
                              : 'border-white/10 bg-white/10 text-white/80 hover:bg-white/20'
                          }`}
                        >
                          {isFav ? '★ Избранное' : '☆ В избранное'}
                        </button>
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </section>

        
      </main>
    </div>
  )
}


