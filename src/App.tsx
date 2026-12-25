import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  GraduationCap,
  LayoutGrid,
  Moon,
  Sun,
} from 'lucide-react'
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
  GlassStyles,
  GlassSurfaceProvider,
  GlassTabs,
} from '@/components/liquid-glass'
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion'
import {
  COPY,
  I4_TUTORIAL_URL,
  LATEST_RELEASE_URL,
  LEGACY_IOS_BASE_URL,
  R2_BASE_URL,
  RELEASES_API_URL,
  REPO_URL,
  SIDELOADLY_URL,
  WEB_REPO_URL,
  type FeatureItem,
  type InstallMethod,
  type Lang,
  type Platform,
} from '@/data/content'

interface ReleaseAsset {
  name: string
  browser_download_url: string
  size?: number
  digest?: string
}

interface AndroidRelease {
  tag: string
  publishedAt?: string
  asset?: ReleaseAsset
  hasMirror: boolean
}

interface IosRelease {
  version: string
  date?: string
  size?: number
  downloadURL: string
  fallbackDownloadURL?: string
  sha256?: string
}

function formatBytes(bytes?: number) {
  if (!bytes || bytes <= 0) return null
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(1)} MB`
}

function formatDate(raw?: string, lang: Lang = 'zh') {
  if (!raw) return null
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function detectPlatform(): Platform {
  const params = new URLSearchParams(window.location.search)
  if (params.get('platform') === 'ios') return 'ios'
  if (params.get('platform') === 'android') return 'android'
  const ua = navigator.userAgent || ''
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios'
  return 'android'
}

function FeatureIcon({ icon }: { icon: FeatureItem['icon'] }) {
  const cls = 'size-5 text-[var(--brand)]'
  switch (icon) {
    case 'calendar':
      return <Calendar className={cls} />
    case 'academic':
      return <GraduationCap className={cls} />
    case 'card':
      return <CreditCard className={cls} />
    case 'clock':
      return <Clock className={cls} />
    case 'book':
      return <BookOpen className={cls} />
    case 'grid':
      return <LayoutGrid className={cls} />
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('zh')
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('ch-theme')
    if (saved) return saved === 'dark'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true
  })
  const [platform, setPlatform] = useState<Platform>(detectPlatform)
  const [installMethod, setInstallMethod] = useState<InstallMethod>(() =>
    detectPlatform() === 'ios' ? 'i4' : 'android',
  )
  const [android, setAndroid] = useState<AndroidRelease | null>(null)
  const [androidLoading, setAndroidLoading] = useState(true)
  const [ios, setIos] = useState<IosRelease | null>(null)
  const [iosLoading, setIosLoading] = useState(true)
  const [toast, setToast] = useState<string | null>(null)

  const t = COPY[lang]

  const sourceUrl = useMemo(() => {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return new URL('./ios/source.json', window.location.href).href
    }
    return `${LEGACY_IOS_BASE_URL}source.json`
  }, [])

  const iosFallbackUrl = useMemo(() => {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return new URL('./ios/CampusHub-latest.ipa', window.location.href).href
    }
    return `${LEGACY_IOS_BASE_URL}CampusHub-latest.ipa`
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    localStorage.setItem('ch-theme', dark ? 'dark' : 'light')
  }, [dark, lang])

  useEffect(() => {
    let active = true
    fetch(RELEASES_API_URL)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.assets)) return
        const assets = data.assets as ReleaseAsset[]
        const apks = assets.filter((a) => /\.apk$/i.test(a.name))
        const preferred = apks.find((a) => /arm64-v8a/i.test(a.name)) ?? apks[0]
        setAndroid({
          tag: typeof data.tag_name === 'string' ? data.tag_name : '',
          publishedAt: data.published_at || data.created_at,
          asset: preferred,
          hasMirror: assets.some((a) => a.name.toLowerCase() === 'r2-mirror.json'),
        })
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAndroidLoading(false)
      })

    fetch(`./ios/source.json?cb=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .catch(() =>
        fetch(`${LEGACY_IOS_BASE_URL}source.json?cb=${Date.now()}`).then((res) =>
          res.ok ? res.json() : Promise.reject(res.status),
        ),
      )
      .then((feed) => {
        if (!active) return
        const apps = Array.isArray(feed?.apps) ? feed.apps : []
        const app =
          apps.find((a: { bundleIdentifier?: string }) => a.bundleIdentifier === 'edu.zjxu.jxucampushub') ??
          apps[0]
        const v = app?.versions?.[0]
        if (v?.version && v?.downloadURL) {
          setIos({
            version: v.version,
            date: v.date,
            size: v.size,
            downloadURL: v.downloadURL,
            fallbackDownloadURL: v.fallbackDownloadURL ?? app?.fallbackDownloadURL,
            sha256: v.sha256,
          })
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIosLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur))
    }, 2200)
  }

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      showToast(t.toast.copied)
    } catch {
      showToast(t.toast.copyFail)
    }
  }

  const handlePlatformChange = (next: Platform) => {
    setPlatform(next)
    setInstallMethod(next === 'ios' ? 'i4' : 'android')
  }

  const androidPrimaryUrl =
    android?.hasMirror && android.tag && android.asset
      ? `${R2_BASE_URL}${android.tag}/${android.asset.name}`
      : android?.asset?.browser_download_url ?? LATEST_RELEASE_URL

  const androidFallbackUrl = android?.asset?.browser_download_url ?? LATEST_RELEASE_URL
  const androidSha = android?.asset?.digest?.replace(/^sha256:/i, '')

  const iosPrimaryUrl = ios?.downloadURL ?? iosFallbackUrl

  return (
    <GlassSurfaceProvider surface="hybrid">
      <GlassStyles />
      <div className="ambient-canvas" aria-hidden="true" />

      <div className="min-h-screen px-4 pb-20 sm:px-6 lg:px-8">
        {/* Top floating glass bar */}
        <header className="sticky top-3 z-30 mx-auto max-w-5xl">
          <GlassCard className="flex items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-5">
            <a href="#download" className="flex items-center gap-2.5 font-semibold tracking-tight">
              <img
                src="./ios/icon.png"
                alt="CampusHub"
                className="size-7 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15"
              />
              <span className="text-[15px]">{t.hero.title}</span>
            </a>

            <nav className="hidden items-center gap-5 text-sm font-medium text-[var(--ink-muted)] md:flex">
              <a href="#download" className="transition-colors hover:text-[var(--ink)]">
                {t.nav.download}
              </a>
              <a href="#install" className="transition-colors hover:text-[var(--ink)]">
                {t.nav.install}
              </a>
              <a href="#features" className="transition-colors hover:text-[var(--ink)]">
                {t.nav.features}
              </a>
              <a href="#faq" className="transition-colors hover:text-[var(--ink)]">
                {t.nav.faq}
              </a>
              <a
                href="./docs/"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--ink)]"
              >
                {t.nav.docs}
                <ArrowUpRight className="size-3.5" />
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <GlassTabs<Lang>
                aria-label="Language"
                size="sm"
                value={lang}
                onValueChange={setLang}
                options={[
                  { value: 'zh', label: '中' },
                  { value: 'en', label: 'EN' },
                ]}
              />
              <GlassButton
                size="sm"
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                onClick={() => setDark((d) => !d)}
                className="w-8 px-0"
              >
                {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </GlassButton>
            </div>
          </GlassCard>
        </header>

        <main className="mx-auto max-w-5xl">
          {/* Hero / Download */}
          <section id="download" className="pt-14 pb-16 sm:pt-20">
            <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[var(--brand)] uppercase">
                  {t.hero.eyebrow}
                </p>
                <h1 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">
                  <span className="text-[var(--brand)]">{t.hero.university}</span>{' '}
                  <span>{t.hero.title}</span>
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
                  {t.hero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <GlassTabs<Platform>
                    aria-label="Platform"
                    size="md"
                    value={platform}
                    onValueChange={handlePlatformChange}
                    options={[
                      { value: 'android', label: 'Android' },
                      { value: 'ios', label: 'iOS' },
                    ]}
                  />
                  <span className="text-xs text-[var(--ink-muted)]">{t.hero.detected}</span>
                </div>

                <GlassCard className="mt-5 p-5 sm:p-6">
                  {platform === 'android' ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm tabular-nums">
                        <span className="text-xl font-bold">
                          {android?.tag || (androidLoading ? t.hero.loading : 'Release')}
                        </span>
                        {formatBytes(android?.asset?.size) && (
                          <span className="text-[var(--ink-muted)]">
                            {t.hero.size} {formatBytes(android?.asset?.size)}
                          </span>
                        )}
                        {formatDate(android?.publishedAt, lang) && (
                          <span className="text-[var(--ink-muted)]">
                            {t.hero.releaseDate} {formatDate(android?.publishedAt, lang)}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <GlassButton
                          asChild
                          material="tinted"
                          size="lg"
                          icon={<Download />}
                          iconPosition="start"
                          className="bg-[var(--brand)] text-white"
                        >
                          <a href={androidPrimaryUrl} target="_blank" rel="noopener noreferrer">
                            {t.hero.androidBtn}
                          </a>
                        </GlassButton>

                        <GlassButtonGroup size="md">
                          {android?.hasMirror && androidPrimaryUrl !== androidFallbackUrl && (
                            <GlassButtonGroupItem asChild>
                              <a href={androidFallbackUrl} target="_blank" rel="noopener noreferrer">
                                GitHub
                              </a>
                            </GlassButtonGroupItem>
                          )}
                          <GlassButtonGroupItem asChild>
                            <a href={LATEST_RELEASE_URL} target="_blank" rel="noopener noreferrer">
                              {t.hero.allReleases}
                            </a>
                          </GlassButtonGroupItem>
                        </GlassButtonGroup>
                      </div>

                      <p className="text-xs text-[var(--ink-muted)]">{t.hero.abiNote}</p>

                      {androidSha && (
                        <div className="flex items-center justify-between gap-3 pt-1 text-xs text-[var(--ink-muted)]">
                          <code className="truncate font-mono select-all">
                            {t.hero.shaLabel} {androidSha}
                          </code>
                          <GlassButton
                            size="sm"
                            icon={<Copy className="size-3.5" />}
                            iconPosition="start"
                            onClick={() => copyText(androidSha)}
                          >
                            {t.hero.copySha}
                          </GlassButton>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm tabular-nums">
                        <span className="text-xl font-bold">
                          {ios ? `v${ios.version}` : iosLoading ? t.hero.loading : 'IPA'}
                        </span>
                        {formatBytes(ios?.size) && (
                          <span className="text-[var(--ink-muted)]">
                            {t.hero.size} {formatBytes(ios?.size)}
                          </span>
                        )}
                        {formatDate(ios?.date, lang) && (
                          <span className="text-[var(--ink-muted)]">
                            {t.hero.releaseDate} {formatDate(ios?.date, lang)}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <GlassButton
                          asChild
                          material="tinted"
                          size="lg"
                          icon={<Download />}
                          iconPosition="start"
                          className="bg-[var(--brand)] text-white"
                        >
                          <a href={iosPrimaryUrl} target="_blank" rel="noopener noreferrer">
                            {t.hero.iosBtn}
                          </a>
                        </GlassButton>

                        <GlassButtonGroup size="md">
                          <GlassButtonGroupItem asChild>
                            <a href={`sidestore://source?url=${encodeURIComponent(sourceUrl)}`}>
                              SideStore
                            </a>
                          </GlassButtonGroupItem>
                          <GlassButtonGroupItem asChild>
                            <a href={`altstore://source?url=${encodeURIComponent(sourceUrl)}`}>
                              AltStore
                            </a>
                          </GlassButtonGroupItem>
                        </GlassButtonGroup>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1 text-xs text-[var(--ink-muted)]">
                        <code className="truncate font-mono select-all">{sourceUrl}</code>
                        <GlassButton
                          size="sm"
                          icon={<Copy className="size-3.5" />}
                          iconPosition="start"
                          onClick={() => copyText(sourceUrl)}
                        >
                          {t.hero.copySource}
                        </GlassButton>
                      </div>
                    </div>
                  )}
                </GlassCard>
              </div>

              <div className="flex justify-center">
                <GlassCard surface="clear" className="grid aspect-square w-64 place-items-center p-7 sm:w-72">
                  <img
                    src="./ios/icon.png"
                    alt="CampusHub app icon"
                    className="size-full rounded-[24%] object-cover shadow-2xl"
                  />
                </GlassCard>
              </div>
            </div>
          </section>

          {/* Install Guide */}
          <section id="install" className="py-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-3xl font-bold tracking-tight">{t.install.title}</h2>
              <GlassTabs<InstallMethod>
                aria-label="Install method"
                size="sm"
                value={installMethod}
                onValueChange={setInstallMethod}
                options={[
                  { value: 'android', label: t.install.tabs.android },
                  { value: 'i4', label: t.install.tabs.i4 },
                  { value: 'sidestore', label: t.install.tabs.sidestore },
                  { value: 'altstore', label: t.install.tabs.altstore },
                ]}
              />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {t.install.steps[installMethod].map((step, idx) => (
                <GlassCard key={step.title} className="p-5">
                  <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {step.body}
                  </p>
                </GlassCard>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <GlassButton asChild size="sm" icon={<ArrowUpRight className="size-3.5" />}>
                <a href={installMethod === 'android' ? './docs/guide/android' : './docs/guide/ios'}>
                  {t.install.guideLink}
                </a>
              </GlassButton>
              {installMethod === 'i4' && (
                <GlassButton asChild size="sm" icon={<ArrowUpRight className="size-3.5" />}>
                  <a href={I4_TUTORIAL_URL} target="_blank" rel="noopener noreferrer">
                    i4Tools Guide
                  </a>
                </GlassButton>
              )}
              {installMethod !== 'android' && (
                <GlassButton asChild size="sm" icon={<ArrowUpRight className="size-3.5" />}>
                  <a href={SIDELOADLY_URL} target="_blank" rel="noopener noreferrer">
                    Sideloadly
                  </a>
                </GlassButton>
              )}
            </div>
          </section>

          {/* Features */}
          <section id="features" className="py-12">
            <h2 className="text-3xl font-bold tracking-tight">{t.features.title}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {t.features.items.map((item) => (
                <GlassCard key={item.title} className="p-5">
                  <FeatureIcon icon={item.icon} />
                  <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.desc}
                  </p>
                </GlassCard>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="py-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-3xl font-bold tracking-tight">{t.faq.title}</h2>
              <GlassButton asChild size="sm" icon={<ArrowUpRight className="size-3.5" />}>
                <a href="./docs/">{t.faq.more}</a>
              </GlassButton>
            </div>

            <div className="mt-6">
              <GlassAccordion variant="tiles" defaultValue={['app-store']}>
                {t.faq.items.map((item) => (
                  <GlassAccordionItem key={item.id} value={item.id}>
                    <GlassAccordionTrigger>{item.q}</GlassAccordionTrigger>
                    <GlassAccordionContent>{item.a}</GlassAccordionContent>
                  </GlassAccordionItem>
                ))}
              </GlassAccordion>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mx-auto mt-8 max-w-5xl">
          <GlassCard className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-xs text-[var(--ink-muted)]">
            <span>{t.footer.disclaimer}</span>
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <a href="./docs/" className="transition-colors hover:text-[var(--ink)]">
                {t.footer.docs}
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--ink)]"
              >
                {t.footer.repo}
              </a>
              <a
                href={WEB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--ink)]"
              >
                {t.footer.webRepo}
              </a>
              <a
                href={LATEST_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--ink)]"
              >
                {t.footer.releases}
              </a>
            </div>
          </GlassCard>
        </footer>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <GlassCard className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
            <Check className="size-4 text-[var(--brand)]" />
            <span>{toast}</span>
          </GlassCard>
        </div>
      )}
    </GlassSurfaceProvider>
  )
}
