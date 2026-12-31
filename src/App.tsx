import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Github,
  Moon,
  Sun,
} from 'lucide-react'
import {
  GlassButton,
  GlassStyles,
  GlassSurfaceProvider,
  GlassTabs,
} from '@/components/liquid-glass'
import { HeroMorphStage } from '@/components/HeroMorphStage'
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
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || '') ? 'ios' : 'android'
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
  const [openFaq, setOpenFaq] = useState<string>('app-store')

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
          apps.find(
            (a: { bundleIdentifier?: string }) =>
              a.bundleIdentifier === 'edu.zjxu.jxucampushub',
          ) ?? apps[0]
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

  const androidMirrorUrl =
    android?.hasMirror && android.tag && android.asset
      ? `${R2_BASE_URL}${android.tag}/${android.asset.name}`
      : null
  const androidPrimaryUrl = android?.asset?.browser_download_url ?? LATEST_RELEASE_URL
  const androidSha = android?.asset?.digest?.replace(/^sha256:/i, '')
  const iosPrimaryUrl = ios?.fallbackDownloadURL || ios?.downloadURL || iosFallbackUrl

  const versionBadge =
    platform === 'android'
      ? android?.tag || (androidLoading ? '...' : 'v1.6.0')
      : ios
        ? `v${ios.version}`
        : iosLoading
          ? '...'
          : 'iOS IPA'

  return (
    <GlassSurfaceProvider surface="hybrid">
      <GlassStyles />
      <div className="stage-backdrop" aria-hidden="true">
        <div className="stage-orb stage-orb-1" />
        <div className="stage-orb stage-orb-2" />
        <div className="stage-orb stage-orb-3" />
      </div>
      <div className="stage-grain" aria-hidden="true" />

      {/* Minimal floating Liquid Glass nav bar */}
      <header className="sticky top-3 z-30 mx-auto max-w-6xl px-3 sm:top-4 sm:px-6">
        <div className="surface-card flex items-center justify-between gap-2 rounded-full px-3 py-2 sm:gap-4 sm:px-5">
          <a href="#download" className="flex items-center gap-2 font-semibold tracking-tight sm:gap-2.5">
            <img
              src="./ios/icon.png"
              alt="CampusHub"
              className="size-7 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15"
            />
            <span className="text-[14px] font-bold sm:text-[14.5px]">CampusHub</span>
          </a>

          <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-[var(--ink-secondary)] md:flex">
            <a href="#download" className="transition-colors hover:text-[var(--ink)]">
              {t.nav.download}
            </a>
            <a href="#features" className="transition-colors hover:text-[var(--ink)]">
              {t.nav.features}
            </a>
            <a href="#install" className="transition-colors hover:text-[var(--ink)]">
              {t.nav.install}
            </a>
            <a href="#faq" className="transition-colors hover:text-[var(--ink)]">
              {t.nav.faq}
            </a>
            <a
              href="./docs/"
              className="inline-flex items-center gap-0.5 transition-colors hover:text-[var(--ink)]"
            >
              {t.nav.docs}
              <ArrowUpRight className="size-3.5 opacity-65" />
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <GlassButton
              asChild
              size="sm"
              className="w-8 px-0"
            >
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <Github className="size-4" />
              </a>
            </GlassButton>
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
              aria-label={dark ? 'Light mode' : 'Dark mode'}
              onClick={() => setDark((d) => !d)}
              className="w-8 px-0"
            >
              {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            </GlassButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Asymmetric Split Hero */}
        <section
          id="download"
          className="grid grid-cols-1 items-center gap-10 py-10 sm:py-12 lg:min-h-[calc(100dvh-96px)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10 lg:py-16"
        >
          <div className="min-w-0">
            <h1 className="text-[clamp(2.5rem,10.5vw,5.4rem)] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[clamp(3.2rem,7vw,5.4rem)] sm:leading-[0.98] sm:tracking-[-0.045em]">
              <span className="block text-[var(--brand)]">{t.hero.university}</span>
              <span className="block">{t.hero.title}</span>
            </h1>

            <p className="mt-5 max-w-[40ch] text-[17px] leading-[1.6] text-[var(--ink-secondary)]">
              {t.hero.subtitle}
            </p>

            {/* Platform Switcher */}
            <div className="mt-9 flex items-center gap-4">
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
            </div>

            {/* Clean unboxed version metadata + primary CTA */}
            <div className="mt-7 max-w-[500px] border-t border-[var(--line)] pt-6">
              {platform === 'android' ? (
                <>
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 font-mono text-[12.5px] tabular-nums">
                    <span className="font-sans text-[22px] font-bold tracking-tight">
                      {android?.tag || (androidLoading ? t.hero.loading : 'Release')}
                    </span>
                    {formatBytes(android?.asset?.size) && (
                      <span className="text-[var(--ink-muted)]">
                        {formatBytes(android?.asset?.size)}
                      </span>
                    )}
                    {formatDate(android?.publishedAt, lang) && (
                      <span className="text-[var(--ink-muted)]">
                        {formatDate(android?.publishedAt, lang)}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <GlassButton
                      key="android-cta"
                      asChild
                      material="tinted"
                      tempo="quick"
                      size="lg"
                      icon={<Download />}
                      iconPosition="start"
                      className="brand-cta w-full min-w-0 justify-center sm:w-auto sm:min-w-[220px]"
                    >
                      <a
                        href={androidPrimaryUrl}
                        aria-label={t.hero.androidBtn}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.hero.androidBtn}
                      </a>
                    </GlassButton>
                    {androidMirrorUrl && (
                      <GlassButton asChild size="lg">
                        <a href={androidMirrorUrl} target="_blank" rel="noopener noreferrer">
                          {t.hero.androidMirrorBtn}
                        </a>
                      </GlassButton>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[var(--ink-muted)]">
                    <a
                      href={LATEST_RELEASE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-[var(--ink-secondary)] underline underline-offset-4 transition-colors hover:text-[var(--brand)]"
                    >
                      {t.hero.allReleases}
                    </a>
                  </div>

                  {androidSha && (
                    <div className="mt-4 flex items-center gap-3 border-t border-[var(--line)] pt-3.5 text-[11.5px] text-[var(--ink-muted)]">
                      <code className="min-w-0 flex-1 truncate font-mono select-all">
                        SHA-256 {androidSha}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyText(androidSha)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--brand)]"
                      >
                        <Copy className="size-3.5" />
                        {t.hero.copySha}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 font-mono text-[12.5px] tabular-nums">
                    <span className="font-sans text-[22px] font-bold tracking-tight">
                      {ios ? `v${ios.version}` : iosLoading ? t.hero.loading : 'IPA'}
                    </span>
                    {formatBytes(ios?.size) && (
                      <span className="text-[var(--ink-muted)]">{formatBytes(ios?.size)}</span>
                    )}
                    {formatDate(ios?.date, lang) && (
                      <span className="text-[var(--ink-muted)]">
                        {formatDate(ios?.date, lang)}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <GlassButton
                      key="ios-cta"
                      asChild
                      material="tinted"
                      tempo="quick"
                      size="lg"
                      icon={<Download />}
                      iconPosition="start"
                      className="brand-cta w-full min-w-0 justify-center sm:w-auto sm:min-w-[200px]"
                    >
                      <a
                        href={iosPrimaryUrl}
                        aria-label={t.hero.iosBtn}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.hero.iosBtn}
                      </a>
                    </GlassButton>
                    <GlassButton asChild size="lg">
                      <a href={`sidestore://source?url=${encodeURIComponent(sourceUrl)}`}>
                        SideStore
                      </a>
                    </GlassButton>
                    <GlassButton asChild size="lg">
                      <a href={`altstore://source?url=${encodeURIComponent(sourceUrl)}`}>
                        AltStore
                      </a>
                    </GlassButton>
                  </div>

                  <div className="mt-4 flex items-center gap-3 border-t border-[var(--line)] pt-3.5 text-[11.5px] text-[var(--ink-muted)]">
                    <code className="min-w-0 flex-1 truncate font-mono select-all">
                      {sourceUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyText(sourceUrl)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--brand)]"
                    >
                      <Copy className="size-3.5" />
                      {t.hero.copySource}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <HeroMorphStage lang={lang} dark={dark} version={versionBadge} />
        </section>

        {/* Asymmetric Editorial Bento Features (no generic 3-equal-cards row) */}
        <section id="features" className="py-24">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <p className="font-mono text-[11.5px] font-medium tracking-[0.12em] text-[var(--brand)] uppercase">
                01
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                {t.features.title}
              </h2>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-12">
            {/* Row 1: 7 / 5 asymmetric split */}
            <div className="surface-card rounded-[24px] flex flex-col justify-between p-7 md:col-span-7 sm:p-8">
              <div>
                <p className="font-mono text-[11px] text-[var(--brand)]">01 / SCHEDULE</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight">
                  {t.features.items[0].title}
                </h3>
                <p className="mt-2 max-w-[44ch] text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {t.features.items[0].desc}
                </p>
              </div>
              <div className="mt-8 grid grid-cols-5 gap-2">
                {['08:00', '09:45', '13:30', '15:15', '18:30'].map((slot, i) => (
                  <div
                    key={slot}
                    className={`rounded-xl px-1 py-2.5 text-center font-mono text-[11px] tabular-nums sm:px-2.5 sm:py-3 ${
                      i === 1
                        ? 'bg-[var(--brand)] font-semibold text-white'
                        : 'bg-[var(--canvas)]/80 text-[var(--ink-secondary)] ring-1 ring-[var(--line)]'
                    }`}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-[24px] flex flex-col justify-between p-7 md:col-span-5 sm:p-8">
              <div>
                <p className="font-mono text-[11px] text-[var(--brand)]">02 / GRADES</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight">
                  {t.features.items[1].title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {t.features.items[1].desc}
                </p>
              </div>
              <div className="mt-8 flex items-baseline justify-between border-t border-[var(--line)] pt-5 font-mono tabular-nums">
                <span className="text-4xl font-bold tracking-tight">3.92</span>
                <span className="text-xs text-[var(--ink-muted)]">GPA · 78%</span>
              </div>
            </div>

            {/* Row 2: 5 / 7 asymmetric split */}
            <div className="surface-card rounded-[24px] flex flex-col justify-between p-7 md:col-span-5 sm:p-8">
              <div>
                <p className="font-mono text-[11px] text-[var(--brand)]">03 / CAMPUS</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight">
                  {t.features.items[2].title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {t.features.items[2].desc}
                </p>
              </div>
              <div className="mt-8 space-y-4 border-t border-[var(--line)] pt-5 font-mono tabular-nums">
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
                  <div className="h-full w-[72%] rounded-full bg-[var(--brand)]" />
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="block text-[10.5px] text-[var(--ink-muted)]">
                      {lang === 'zh' ? '校园卡' : 'BALANCE'}
                    </span>
                    <span className="text-2xl font-bold">128.50</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10.5px] text-[var(--ink-muted)]">
                      {lang === 'zh' ? '宿舍电费' : 'POWER'}
                    </span>
                    <span className="text-2xl font-bold text-[var(--brand)]">84.2°</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-[24px] flex flex-col justify-between p-7 md:col-span-7 sm:p-8">
              <div>
                <p className="font-mono text-[11px] text-[var(--brand)]">04 / DAILY TOOLS</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight">
                  {lang === 'zh' ? '日常提醒与校园服务' : 'Reminders & Campus Life'}
                </h3>
                <p className="mt-2 max-w-[46ch] text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {t.features.items[3].desc} {t.features.items[5].desc}
                </p>
              </div>
              <div className="mt-7 divide-y divide-[var(--line)] text-[13.5px]">
                {t.features.items.slice(3).map((item, i) => (
                  <div key={item.title} className="flex items-center justify-between py-2.5">
                    <span className="font-semibold">{item.title}</span>
                    <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                      0{i + 4}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Installation Guide (no card soup) */}
        <section id="install" className="py-24">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--line)] pb-6">
            <div>
              <p className="font-mono text-[11.5px] font-medium tracking-[0.12em] text-[var(--brand)] uppercase">
                02
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                {t.install.title}
              </h2>
            </div>
            <div className="no-scrollbar w-max max-w-full overflow-x-auto overflow-y-hidden">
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
          </div>

          {installMethod !== 'android' && (
            <p className="mt-6 text-[13px] leading-relaxed text-[var(--ink-muted)]">{t.install.iosNote}</p>
          )}

          <div className="mt-4 grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
            <ol className="divide-y divide-[var(--line)]">
              {t.install.steps[installMethod].map((step, idx) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-7"
                >
                  <span className="font-mono text-[13px] font-semibold text-[var(--brand)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-[17px] font-semibold tracking-tight">{step.title}</h3>
                    <p className="mt-1.5 max-w-[54ch] text-[14.5px] leading-[1.7] text-[var(--ink-secondary)]">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="lg:pt-7">
              <div className="surface-card rounded-[24px] p-6 lg:sticky lg:top-24">
                <p className="font-mono text-[11px] tracking-wider text-[var(--ink-muted)] uppercase">
                  DOCS & TOOLS
                </p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <GlassButton
                    asChild
                    size="md"
                    icon={<ArrowUpRight className="size-4" />}
                    className="w-full justify-between"
                  >
                    <a
                      href={installMethod === 'android' ? './docs/guide/android' : './docs/guide/ios'}
                    >
                      {t.install.guideLink}
                    </a>
                  </GlassButton>
                  {installMethod === 'i4' && (
                    <GlassButton
                      asChild
                      size="md"
                      icon={<ArrowUpRight className="size-4" />}
                      className="w-full justify-between"
                    >
                      <a href={I4_TUTORIAL_URL} target="_blank" rel="noopener noreferrer">
                        {lang === 'zh' ? '爱思助手官方教程' : 'i4Tools Guide'}
                      </a>
                    </GlassButton>
                  )}
                  {installMethod !== 'android' && (
                    <GlassButton
                      asChild
                      size="md"
                      icon={<ArrowUpRight className="size-4" />}
                      className="w-full justify-between"
                    >
                      <a href={SIDELOADLY_URL} target="_blank" rel="noopener noreferrer">
                        Sideloadly
                      </a>
                    </GlassButton>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-24">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <p className="font-mono text-[11.5px] font-medium tracking-[0.12em] text-[var(--brand)] uppercase">
                03
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                {t.faq.title}
              </h2>
            </div>
            <GlassButton asChild size="sm" icon={<ArrowUpRight className="size-3.5" />}>
              <a href="./docs/">{t.faq.more}</a>
            </GlassButton>
          </div>

          <div className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {t.faq.items.map((item) => {
              const open = openFaq === item.id
              return (
                <div key={item.id} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? '' : item.id)}
                    aria-expanded={open}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-[15.5px] font-semibold text-[var(--ink)]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <p className="mt-3 max-w-[68ch] text-[14.5px] leading-[1.75] text-[var(--ink-secondary)]">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mx-auto max-w-6xl border-t border-[var(--line)] px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--ink-muted)]">
          <span className="font-semibold text-[var(--ink-secondary)]">CampusHub</span>
          <div className="flex flex-wrap items-center gap-6 font-medium">
            <a href="./docs/" className="transition-colors hover:text-[var(--ink)]">
              {t.footer.docs}
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.footer.repo}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--ink)]"
            >
              <Github className="size-4" />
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
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className="surface-card rounded-[24px] flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
            <Check className="size-4 text-[var(--brand)]" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </GlassSurfaceProvider>
  )
}
