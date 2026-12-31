import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { RotateCcw, Smartphone, X } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import type { Lang } from '@/data/content'

const LazyLiquidMetal = lazy(() =>
  import('@paper-design/shaders-react').then((m) => ({ default: m.LiquidMetal })),
)

const SAIL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <path fill="#111315" d="M408 214Q413 199 433 206L651 260Q671 264 671 289C687 450 583 568 424 590Q399 592 414 574C526 489 517 348 408 214Z"/>
  <path fill="#111315" d="M245 628H435Q475 628 512 650Q550 628 589 628H779Q806 629 779 660H589Q554 660 512 684Q470 660 435 660H245Q215 629 245 628Z"/>
  <path fill="#4b4e54" d="M278 690H435Q475 690 512 712Q550 690 589 690H746Q773 691 746 722H589Q554 722 512 746Q470 722 435 722H278Q248 691 278 690Z"/>
  <path fill="#898d95" d="M330 752H438Q472 752 512 778Q552 752 586 752H694Q727 752 698 777Q512 895 326 777Q297 752 330 752Z"/>
</svg>`

const SAIL_SVG_DARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <path fill="#f4f4f6" d="M408 214Q413 199 433 206L651 260Q671 264 671 289C687 450 583 568 424 590Q399 592 414 574C526 489 517 348 408 214Z"/>
  <path fill="#f4f4f6" d="M245 628H435Q475 628 512 650Q550 628 589 628H779Q806 629 779 660H589Q554 660 512 684Q470 660 435 660H245Q215 629 245 628Z"/>
  <path fill="#b8bbc4" d="M278 690H435Q475 690 512 712Q550 690 589 690H746Q773 691 746 722H589Q554 722 512 746Q470 722 435 722H278Q248 691 278 690Z"/>
  <path fill="#7c808b" d="M330 752H438Q472 752 512 778Q552 752 586 752H694Q727 752 698 777Q512 895 326 777Q297 752 330 752Z"/>
</svg>`

const ICON_DATA_LIGHT = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SAIL_SVG)}`
const ICON_DATA_DARK = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SAIL_SVG_DARK)}`

// Fewer stacked slices keep the chunky Mac mini depth with lower 3D layer cost.
const DEPTH_SLICES = 10
const SLICE_STEP_PX = 2.9

// Squircle slab (collapsed) vs iPhone 18 Pro 19.5:9 (opened)
const SLAB_W = 246
const SLAB_H = 246
const PHONE_W = 294
const PHONE_H = Math.round(PHONE_W * (19.5 / 9)) // 637px — true 19.5:9

const REST_RX = -12
const REST_RY = 18

const UI_COPY = {
  zh: {
    openPhone: '打开交互预览',
    close: '收起为图标',
    reset: '重置角度',
  },
  en: {
    openPhone: 'Open preview',
    close: 'Back to icon',
    reset: 'Reset',
  },
}

export function HeroMorphStage({
  lang,
  dark,
  version,
}: {
  lang: Lang
  dark: boolean
  version: string
}) {
  const [opened, setOpened] = useState(false)
  const [mountShader, setMountShader] = useState(true)
  const [inView, setInView] = useState(true)
  const [allowLiquidMetal, setAllowLiquidMetal] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [rotated, setRotated] = useState(false)
  const [tilt, setTilt] = useState({ rx: REST_RX, ry: REST_RY })
  const [dragging, setDragging] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    rx: REST_RX,
    ry: REST_RY,
  })

  const m = UI_COPY[lang]

  // LiquidMetal runs a continuous WebGL loop on small screens' GPUs; only animate it on desktop.
  useEffect(() => {
    const mqWide = window.matchMedia('(min-width: 1024px)')
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setAllowLiquidMetal(mqWide.matches && !mqMotion.matches)
    sync()
    mqWide.addEventListener('change', sync)
    mqMotion.addEventListener('change', sync)
    return () => {
      mqWide.removeEventListener('change', sync)
      mqMotion.removeEventListener('change', sync)
    }
  }, [])

  // Unmount LiquidMetal after opening so it never competes with Flutter Web's WebGL context
  useEffect(() => {
    if (!opened) {
      setMountShader(true)
      return
    }
    const id = window.setTimeout(() => setMountShader(false), 420)
    return () => window.clearTimeout(id)
  }, [opened])

  // Pause the shader loop whenever the hero scrolls out of view
  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const openAsPhone = () => {
    // Always reset tilt dead-straight FIRST so the phone preview is never crooked
    dragRef.current.active = false
    dragRef.current.rx = 0
    dragRef.current.ry = 0
    setDragging(false)
    setTilt({ rx: 0, ry: 0 })
    setRotated(false)
    setOpened(true)
  }

  const collapseToIcon = () => {
    dragRef.current.rx = REST_RX
    dragRef.current.ry = REST_RY
    setOpened(false)
    setTilt({ rx: REST_RX, ry: REST_RY })
    setRotated(false)
  }

  const resetTilt = () => {
    dragRef.current.rx = REST_RX
    dragRef.current.ry = REST_RY
    setTilt({ rx: REST_RX, ry: REST_RY })
    setRotated(false)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (opened) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current.active = true
    dragRef.current.moved = false
    dragRef.current.startX = e.clientX
    dragRef.current.startY = e.clientY
    dragRef.current.x = e.clientX
    dragRef.current.y = e.clientY
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (opened || !dragRef.current.active) return
    const total = Math.hypot(
      e.clientX - dragRef.current.startX,
      e.clientY - dragRef.current.startY,
    )
    if (total > 6) dragRef.current.moved = true
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    dragRef.current.x = e.clientX
    dragRef.current.y = e.clientY
    const ry = Math.max(-42, Math.min(42, dragRef.current.ry + dx * 0.42))
    const rx = Math.max(-34, Math.min(34, dragRef.current.rx - dy * 0.42))
    dragRef.current.rx = rx
    dragRef.current.ry = ry
    setTilt({ rx, ry })
    if (!rotated && total > 6) setRotated(true)
  }

  const onPointerUp = () => {
    if (opened) return
    const wasClick = dragRef.current.active && !dragRef.current.moved
    dragRef.current.active = false
    setDragging(false)
    if (wasClick) {
      openAsPhone()
    }
  }

  const targetW = opened ? PHONE_W : SLAB_W
  const targetH = opened ? PHONE_H : SLAB_H
  const targetRadius = opened ? 50 : 58
  const activeStep = opened ? 0.35 : SLICE_STEP_PX
  const morphEase = 'cubic-bezier(0.22, 1, 0.36, 1)'

  const gx = 50 + tilt.ry * 1.3
  const gy = 50 - tilt.rx * 1.3

  return (
    <div ref={stageRef} className="relative mx-auto flex w-full max-w-[380px] flex-col items-center">
      {/* Soft ambient light pool behind the 3D slab (radial gradient — zero blur pass) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[min(380px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_25%,var(--orb-1),transparent_62%),radial-gradient(circle_at_70%_80%,var(--orb-3),transparent_60%)]"
      />

      {/* Single continuous morphing 3D container: Mac mini liquid-metal slab → 19.5:9 iPhone */}
      <div
        style={{
          perspective: '1100px',
          width: targetW,
          height: targetH,
          transition: `width 680ms ${morphEase}, height 680ms ${morphEase}`,
        }}
        className="relative flex items-center justify-center"
      >
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            dragRef.current.active = false
            setDragging(false)
          }}
          role={!opened ? 'button' : undefined}
          tabIndex={!opened ? 0 : undefined}
          onKeyDown={(e) => {
            if (!opened && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              openAsPhone()
            }
          }}
          aria-label={!opened ? m.openPhone : undefined}
          style={{
            width: targetW,
            height: targetH,
            borderRadius: targetRadius,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${opened ? 0 : tilt.rx}deg) rotateY(${opened ? 0 : tilt.ry}deg)`,
            cursor: opened ? 'default' : dragging ? 'grabbing' : 'grab',
            transition: dragging
              ? 'none'
              : `transform 680ms ${morphEase}, width 680ms ${morphEase}, height 680ms ${morphEase}, border-radius 680ms ${morphEase}`,
          }}
          className="relative touch-pan-y select-none will-change-transform"
        >
          {/* Extruded chunky Mac mini liquid-metal SIDE slices */}
          {Array.from({ length: DEPTH_SLICES }).map((_, i) => {
            const idx = i + 1
            const shade = idx / DEPTH_SLICES
            // Simulate metallic light banding across the side rim
            const lum = dark
              ? 18 + Math.round(Math.sin(shade * Math.PI * 2.2 + 0.6) * 14 + 14)
              : 175 + Math.round(Math.sin(shade * Math.PI * 2.2 + 0.6) * 28 + 20)
            const edgeBg = dark
              ? `rgb(${lum}, ${lum + 2}, ${lum + 6})`
              : `rgb(${lum}, ${lum + 1}, ${lum + 4})`
            return (
              <div
                key={idx}
                aria-hidden="true"
                style={{
                  borderRadius: targetRadius,
                  transform: `translateZ(${-idx * activeStep}px)`,
                  backgroundColor: edgeBg,
                  opacity: opened ? (idx <= 5 ? 0.5 : 0) : 1,
                  boxShadow:
                    idx === DEPTH_SLICES && !opened
                      ? dark
                        ? '0 34px 70px -12px rgba(0,0,0,0.85)'
                        : '0 32px 64px -18px rgba(15,15,24,0.34)'
                      : 'none',
                  transition: `transform 680ms ${morphEase}, border-radius 680ms ${morphEase}, opacity 420ms ease`,
                }}
                className="pointer-events-none absolute inset-0"
              />
            )
          })}

          {/* LiquidMetal flowing shader wrapping the outer metallic bevel rim */}
          <div
            aria-hidden="true"
            style={{
              borderRadius: targetRadius,
              transform: `translateZ(${-activeStep * 1.4}px)`,
              opacity: opened ? 0 : 1,
              background: dark
                ? 'conic-gradient(from 140deg, #2d2629, #7c5c63, #1f1b1d, #9e757e, #2d2629)'
                : 'conic-gradient(from 140deg, #d7dae2, #f5f6f9, #b8bcc6, #eceef3, #d7dae2)',
              transition: `border-radius 680ms ${morphEase}, opacity 380ms ease, transform 680ms ${morphEase}`,
            }}
            className="pointer-events-none absolute -inset-[3px] overflow-hidden"
          >
            {mountShader && allowLiquidMetal && (
              <Suspense fallback={null}>
                <LazyLiquidMetal
                  colorBack={dark ? '#18161a' : '#c8cdd6'}
                  colorTint={dark ? '#e89ca8' : '#f4f6fa'}
                  repetition={3.6}
                  softness={0.32}
                  distortion={0.14}
                  contour={0.35}
                  shiftRed={0.34}
                  shiftBlue={-0.28}
                  angle={35}
                  speed={opened || !inView ? 0 : 0.5}
                  minPixelRatio={1}
                  shape="none"
                  fit="cover"
                  style={{ width: '100%', height: '100%' }}
                />
              </Suspense>
            )}
          </div>

          {/* Front machined face (icon face smoothly cross-fades to Flutter Web phone screen) */}
          <div
            style={{
              borderRadius: targetRadius,
              padding: opened ? 7 : 0,
              boxShadow: opened
                ? dark
                  ? '0 36px 86px -20px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.28)'
                  : '0 30px 68px -22px rgba(15,15,24,0.32), inset 0 1px 0 rgba(255,255,255,0.7)'
                : dark
                  ? 'inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -1px 2px rgba(0,0,0,0.6)'
                  : 'inset 0 1.5px 1.5px rgba(255,255,255,0.95), inset 0 -1px 2px rgba(0,0,0,0.12)',
              background: opened
                ? dark
                  ? 'linear-gradient(155deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04))'
                  : 'linear-gradient(155deg, rgba(255,255,255,0.55), rgba(210,212,220,0.45))'
                : dark
                  ? 'linear-gradient(145deg, #1b1c22, #101116)'
                  : 'linear-gradient(145deg, #ffffff, #ebedf3)',
              transition: `border-radius 680ms ${morphEase}, padding 680ms ${morphEase}, box-shadow 500ms ease`,
            }}
            className="relative h-full w-full overflow-hidden"
          >
            {/* Subtle hardware buttons fade in when opened as iPhone */}
            <div
              style={{
                borderRadius: opened ? 43 : targetRadius,
                transition: `border-radius 680ms ${morphEase}`,
              }}
              className="relative h-full w-full overflow-hidden bg-[var(--surface-solid)]"
            >
              {/* Layer A: Crisp Mac mini top-face CampusHub emblem */}
              <div
                style={{
                  opacity: opened ? 0 : 1,
                  transform: opened ? 'scale(0.88)' : 'scale(1)',
                  transition: `opacity 300ms ease, transform 520ms ${morphEase}`,
                }}
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <img
                  src={dark ? ICON_DATA_DARK : ICON_DATA_LIGHT}
                  alt=""
                  draggable={false}
                  className="size-[74%] object-contain"
                />
                <div
                  style={{
                    background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,${dark ? 0.22 : 0.6}), transparent 56%)`,
                  }}
                  className="pointer-events-none absolute inset-0"
                />
              </div>

              {/* Layer B: Real interactive Flutter Web demo (prism_ui) */}
              <div
                style={{
                  opacity: opened ? 1 : 0,
                  pointerEvents: opened ? 'auto' : 'none',
                  transition: 'opacity 420ms ease 240ms',
                }}
                className="absolute inset-0"
              >
                {/* Mount Flutter Web only while preview is open; closing frees its main-thread engine. */}
                {opened && (
                  <iframe
                    title="CampusHub Flutter Web Preview"
                    src={`./demo/index.html?theme=${dark ? 'dark' : 'light'}`}
                    className="h-full w-full border-0 bg-transparent"
                    allow="clipboard-write"
                  />
                )}

                {/* Floating status bar & Dynamic Island overlaid over the full-bleed app */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-3 pb-1.5 font-mono text-[10.5px] font-semibold"
                  style={{ color: dark ? '#f1f3f6' : '#14161a' }}
                >
                  <span>20:22</span>
                  <div className="absolute left-1/2 top-2.5 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-[#09090b]" />
                  <span className="opacity-75">5G</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action row directly beneath */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {!opened ? (
          <>
            <GlassButton
              size="sm"
              icon={<Smartphone className="size-3.5" />}
              iconPosition="start"
              onClick={openAsPhone}
            >
              {m.openPhone}
            </GlassButton>
            {rotated && (
              <GlassButton
                size="sm"
                icon={<RotateCcw className="size-3" />}
                iconPosition="start"
                onClick={resetTilt}
              >
                {m.reset}
              </GlassButton>
            )}
          </>
        ) : (
          <GlassButton
            size="sm"
            icon={<X className="size-3.5" />}
            iconPosition="start"
            onClick={collapseToIcon}
          >
            {m.close}
          </GlassButton>
        )}
        <span className="font-mono text-[11px] text-[var(--ink-muted)]">{version}</span>
      </div>
    </div>
  )
}
