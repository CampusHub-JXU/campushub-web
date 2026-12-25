import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Smartphone, X } from 'lucide-react'
import { LiquidMetal } from '@paper-design/shaders-react'
import { GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass'
import type { Lang } from '@/data/content'

type MockScreen = 'home' | 'schedule' | 'grades'

const SAIL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <path fill="#111315" d="M408 214Q413 199 433 206L651 260Q671 264 671 289C687 450 583 568 424 590Q399 592 414 574C526 489 517 348 408 214Z"/>
  <path fill="#111315" d="M245 628H435Q475 628 512 650Q550 628 589 628H779Q806 629 779 660H589Q554 660 512 684Q470 660 435 660H245Q215 629 245 628Z"/>
  <path fill="#4b4e54" d="M278 690H435Q475 690 512 712Q550 690 589 690H746Q773 691 746 722H589Q554 722 512 746Q470 722 435 722H278Q248 691 278 690Z"/>
  <path fill="#898d95" d="M330 752H438Q472 752 512 778Q552 752 586 752H694Q727 752 698 777Q512 895 326 777Q297 752 330 752Z"/>
</svg>`

const SAIL_DATA_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SAIL_SVG)}`

const MOCK_COPY = {
  zh: {
    dragHint: '拖动旋转 · 点击体验实机预览',
    close: '收起为图标',
    reset: '重置角度',
    openPhone: '打开交互预览',
    tabs: [
      { value: 'home' as const, label: '首页' },
      { value: 'schedule' as const, label: '课表' },
      { value: 'grades' as const, label: '成绩' },
    ],
    week: '第 17 周 · 周五',
    nextKicker: '下一节课',
    nextCourse: '线性代数 B',
    nextMeta: '09:45 · 铭德楼 240 · 第 3–5 节',
    cardLabel: '校园卡',
    powerLabel: '宿舍电费',
    powerUnit: '度',
    todayTitle: '今日安排',
    agenda: [
      { time: '09:45', title: '线性代数 B', place: '铭德楼 240' },
      { time: '14:00', title: '大学英语 IV', place: '博学楼 501' },
    ],
    scheduleTitle: '第 17 周',
    days: ['一', '二', '三', '四', '五'],
    gradesTitle: '平均绩点',
    gradesSub: '2026–2027 第一学期 · 6 门',
    subjects: [
      { name: '数据结构', credit: '4.0', score: '92' },
      { name: '线性代数 B', credit: '3.0', score: '89' },
      { name: '计算机网络', credit: '3.5', score: '94' },
      { name: '大学物理 A', credit: '3.5', score: '86' },
    ],
    floatLabel: '距上课 5 分钟',
    floatSub: '铭德楼 240',
  },
  en: {
    dragHint: 'Drag to tilt · Click to launch interactive preview',
    close: 'Back to icon',
    reset: 'Reset',
    openPhone: 'Open preview',
    tabs: [
      { value: 'home' as const, label: 'Home' },
      { value: 'schedule' as const, label: 'Week' },
      { value: 'grades' as const, label: 'Grades' },
    ],
    week: 'Week 17 · Fri',
    nextKicker: 'Up next',
    nextCourse: 'Linear Algebra B',
    nextMeta: '09:45 · Mingde 240 · Periods 3–5',
    cardLabel: 'Campus card',
    powerLabel: 'Electricity',
    powerUnit: 'kWh',
    todayTitle: 'Today',
    agenda: [
      { time: '09:45', title: 'Linear Algebra B', place: 'Mingde 240' },
      { time: '14:00', title: 'College English IV', place: 'Boxue 501' },
    ],
    scheduleTitle: 'Week 17',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    gradesTitle: 'GPA',
    gradesSub: '2026–2027 Term 1 · 6 courses',
    subjects: [
      { name: 'Data Structures', credit: '4.0', score: '92' },
      { name: 'Linear Algebra B', credit: '3.0', score: '89' },
      { name: 'Computer Networks', credit: '3.5', score: '94' },
      { name: 'College Physics A', credit: '3.5', score: '86' },
    ],
    floatLabel: 'Class in 5 min',
    floatSub: 'Mingde 240',
  },
}

const SLOTS = [
  { col: 1, row: 1, span: 2, label: '高数', accent: true },
  { col: 3, row: 1, span: 1, label: '英语', accent: false },
  { col: 5, row: 1, span: 2, label: '线代', accent: true },
  { col: 2, row: 2, span: 2, label: '计网', accent: false },
  { col: 4, row: 3, span: 2, label: '体育', accent: false },
  { col: 1, row: 3, span: 2, label: '物理', accent: false },
  { col: 3, row: 3, span: 1, label: '毛概', accent: false },
]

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
  const [screen, setScreen] = useState<MockScreen>('home')
  const [flutterAvailable, setFlutterAvailable] = useState<boolean>(false)
  const [rotated, setRotated] = useState(false)

  const iconRef = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    rx: -8,
    ry: 10,
  })

  const m = MOCK_COPY[lang]

  // Probe whether the real Flutter Web demo bundle is staged at ./demo/index.html
  useEffect(() => {
    let active = true
    fetch('./demo/index.html', { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || ''
        if (active && res.ok && ct.includes('text/html')) {
          setFlutterAvailable(true)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const applyTransform = (rx: number, ry: number) => {
    const el = iconRef.current
    if (el) {
      el.style.transform = `perspective(960px) rotateX(${rx}deg) rotateY(${ry}deg)`
    }
    const g = glareRef.current
    if (g) {
      const gx = 50 + ry * 1.4
      const gy = 50 - rx * 1.4
      g.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,${dark ? 0.28 : 0.56}), transparent 55%)`
    }
  }

  useEffect(() => {
    if (!opened) {
      applyTransform(dragRef.current.rx, dragRef.current.ry)
    }
  })

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current.active = true
    dragRef.current.moved = false
    dragRef.current.startX = e.clientX
    dragRef.current.startY = e.clientY
    dragRef.current.x = e.clientX
    dragRef.current.y = e.clientY
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return
    const total = Math.hypot(
      e.clientX - dragRef.current.startX,
      e.clientY - dragRef.current.startY,
    )
    if (total > 6) dragRef.current.moved = true
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    dragRef.current.x = e.clientX
    dragRef.current.y = e.clientY
    const ry = Math.max(-34, Math.min(34, dragRef.current.ry + dx * 0.35))
    const rx = Math.max(-28, Math.min(28, dragRef.current.rx - dy * 0.35))
    dragRef.current.rx = rx
    dragRef.current.ry = ry
    applyTransform(rx, ry)
    if (!rotated && total > 6) setRotated(true)
  }

  const onPointerUp = () => {
    const wasClick = dragRef.current.active && !dragRef.current.moved
    dragRef.current.active = false
    if (wasClick) setOpened(true)
  }

  const resetTilt = () => {
    dragRef.current.rx = -8
    dragRef.current.ry = 10
    applyTransform(-8, 10)
    setRotated(false)
  }

  if (!opened) {
    return (
      <div className="relative mx-auto flex w-full max-w-[380px] flex-col items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-[radial-gradient(circle_at_35%_25%,var(--orb-1),transparent_62%),radial-gradient(circle_at_70%_80%,var(--orb-3),transparent_60%)] blur-2xl"
        />

        <div
          ref={iconRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            dragRef.current.active = false
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setOpened(true)
            }
          }}
          aria-label={m.openPhone}
          className="relative grid size-[268px] cursor-pointer touch-none select-none place-items-center overflow-hidden rounded-[24%] border border-white/60 shadow-[0_40px_80px_-24px_rgba(15,15,24,0.34),inset_0_1px_0_rgba(255,255,255,0.72)] transition-transform duration-150 ease-out active:scale-[0.985] dark:border-white/25 dark:shadow-[0_44px_96px_-22px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.3)] sm:size-[296px]"
          style={{
            background: dark
              ? 'linear-gradient(145deg, rgba(28,28,34,0.92), rgba(14,14,18,0.96))'
              : 'linear-gradient(145deg, rgba(255,255,255,0.96), rgba(235,235,242,0.92))',
          }}
        >
          <LiquidMetal
            image={SAIL_DATA_URI}
            colorBack="#00000000"
            colorTint={dark ? '#e8b5bd' : '#c9d1de'}
            repetition={2.2}
            softness={0.35}
            distortion={0.16}
            contour={0.58}
            shiftRed={0.3}
            shiftBlue={-0.3}
            angle={45}
            speed={0.55}
            scale={0.86}
            fit="contain"
            style={{ width: '100%', height: '100%' }}
          />
          <div ref={glareRef} className="pointer-events-none absolute inset-0" />
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <GlassButton
            size="sm"
            icon={<Smartphone className="size-3.5" />}
            iconPosition="start"
            onClick={() => setOpened(true)}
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
        </div>
        <p className="mt-3 font-mono text-[11px] text-[var(--ink-muted)]">{version}</p>
      </div>
    )
  }

  return (
    <div className="relative mx-auto flex w-full max-w-[360px] animate-[fadeIn_0.34s_cubic-bezier(0.16,1,0.3,1)] flex-col items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 top-14 bottom-10 -z-10 rounded-[3rem] bg-[radial-gradient(circle_at_30%_20%,var(--orb-1),transparent_62%),radial-gradient(circle_at_75%_85%,var(--orb-3),transparent_60%)]"
      />

      {/* Modern 19.5:9 iPhone Pro frame */}
      <div className="phone-frame relative w-[282px] rounded-[50px] p-[7px] sm:w-[294px]">
        <span aria-hidden="true" className="absolute -left-[2px] top-[110px] h-7 w-[2px] rounded-l bg-black/25 dark:bg-white/25" />
        <span aria-hidden="true" className="absolute -left-[2px] top-[154px] h-12 w-[2px] rounded-l bg-black/25 dark:bg-white/25" />
        <span aria-hidden="true" className="absolute -left-[2px] top-[210px] h-12 w-[2px] rounded-l bg-black/25 dark:bg-white/25" />
        <span aria-hidden="true" className="absolute -right-[2px] top-[168px] h-16 w-[2px] rounded-r bg-black/25 dark:bg-white/25" />

        <div className="relative flex aspect-[9/19.5] w-full flex-col overflow-hidden rounded-[43px] bg-[var(--surface-solid)] text-[var(--ink)]">
          {/* Status bar & Dynamic Island */}
          <div className="relative z-10 flex items-center justify-between px-6 pt-3.5 pb-2 font-mono text-[10.5px] font-semibold">
            <span>09:40</span>
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-2.5 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-[#09090b]"
            />
            <span className="text-[var(--ink-muted)]">5G</span>
          </div>

          {flutterAvailable ? (
            <iframe
              title="CampusHub Flutter Web Preview"
              src={`./demo/index.html?theme=${dark ? 'dark' : 'light'}`}
              className="w-full flex-1 border-0 bg-transparent"
              allow="clipboard-write"
            />
          ) : (
            <>
              <div className="flex-1 overflow-hidden px-5 pt-5">
                {screen === 'home' && (
                  <div className="animate-[fadeIn_0.28s_ease-out] space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                        {m.week}
                      </span>
                      <img
                        src="./ios/icon.png"
                        alt=""
                        className="size-6 rounded-md object-cover ring-1 ring-[var(--line)]"
                      />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[var(--brand)]">
                        {m.nextKicker}
                      </p>
                      <p className="mt-1 text-[28px] font-bold leading-tight tracking-tight">
                        {m.nextCourse}
                      </p>
                      <p className="mt-1.5 font-mono text-[11.5px] text-[var(--ink-secondary)]">
                        {m.nextMeta}
                      </p>
                    </div>
                    <div className="flex items-start gap-7 border-t border-[var(--line)] pt-4">
                      <div>
                        <p className="text-[11px] text-[var(--ink-muted)]">{m.cardLabel}</p>
                        <p className="mt-0.5 font-mono text-[20px] font-semibold tabular-nums">
                          128.50
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[var(--ink-muted)]">{m.powerLabel}</p>
                        <p className="mt-0.5 font-mono text-[20px] font-semibold tabular-nums">
                          84.2
                          <span className="ml-1 text-[11px] font-normal text-[var(--ink-muted)]">
                            {m.powerUnit}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-[var(--line)] pt-4">
                      <p className="text-[11px] font-semibold tracking-wider text-[var(--ink-muted)]">
                        {m.todayTitle}
                      </p>
                      <div className="mt-2.5 divide-y divide-[var(--line)]">
                        {m.agenda.map((row) => (
                          <div key={row.time} className="flex items-baseline justify-between py-2.5">
                            <div>
                              <p className="text-[13px] font-semibold">{row.title}</p>
                              <p className="text-[11px] text-[var(--ink-muted)]">{row.place}</p>
                            </div>
                            <span className="font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
                              {row.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {screen === 'schedule' && (
                  <div className="animate-[fadeIn_0.28s_ease-out] space-y-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[20px] font-bold tracking-tight">{m.scheduleTitle}</p>
                      <span className="font-mono text-[11px] text-[var(--brand)]">2026.12</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] text-[var(--ink-muted)]">
                      {m.days.map((d, i) => (
                        <span
                          key={d}
                          className={`rounded-md py-1 ${i === 4 ? 'bg-[#9e1f2e] font-semibold text-white' : ''}`}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                    <div className="relative grid h-[376px] grid-cols-5 grid-rows-4 gap-1.5">
                      {SLOTS.map((slot, idx) => (
                        <div
                          key={`${slot.label}-${idx}`}
                          style={{
                            gridColumn: slot.col,
                            gridRow: `${slot.row} / span ${slot.span}`,
                          }}
                          className={`flex flex-col justify-between rounded-xl p-2 text-[11px] font-semibold ${
                            slot.accent
                              ? 'bg-[var(--brand-soft)] text-[var(--brand)] ring-1 ring-[var(--brand)]/20'
                              : 'bg-[var(--canvas)] text-[var(--ink-secondary)] ring-1 ring-[var(--line)]'
                          }`}
                        >
                          <span>{slot.label}</span>
                          <span className="font-mono text-[9px] opacity-65">
                            {slot.span === 2 ? '2节' : '1节'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {screen === 'grades' && (
                  <div className="animate-[fadeIn_0.28s_ease-out] space-y-5">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[var(--ink-muted)]">
                        {m.gradesTitle}
                      </p>
                      <p className="mt-1 font-mono text-[44px] font-bold leading-none tracking-tight tabular-nums">
                        3.92
                      </p>
                      <p className="mt-2 text-[11.5px] text-[var(--ink-muted)]">{m.gradesSub}</p>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
                      <div className="h-full w-[78%] rounded-full bg-[#9e1f2e]" />
                    </div>
                    <div className="divide-y divide-[var(--line)]">
                      {m.subjects.map((sub) => (
                        <div key={sub.name} className="flex items-center justify-between py-2.5">
                          <div>
                            <p className="text-[13px] font-semibold">{sub.name}</p>
                            <p className="font-mono text-[10.5px] text-[var(--ink-muted)]">
                              {sub.credit} cr
                            </p>
                          </div>
                          <span className="font-mono text-[18px] font-bold tabular-nums text-[var(--brand)]">
                            {sub.score}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-center px-4 pb-4 pt-2">
                <GlassTabs<MockScreen>
                  aria-label="App preview screen"
                  size="sm"
                  value={screen}
                  onValueChange={setScreen}
                  options={m.tabs}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating glass notification card on Home fallback only */}
      {!flutterAvailable && screen === 'home' && (
        <GlassCard
          live
          surface="liquid"
          blur={6}
          className="mt-4 hidden items-center gap-3 rounded-2xl px-4 py-2.5 sm:absolute sm:-left-16 sm:bottom-24 sm:mt-0 sm:flex"
        >
          <span className="size-2 rounded-full bg-[#9e1f2e]" />
          <div>
            <p className="text-[12px] font-semibold leading-tight">{m.floatLabel}</p>
            <p className="text-[10.5px] text-[var(--ink-muted)]">{m.floatSub}</p>
          </div>
        </GlassCard>
      )}

      <div className="mt-4 flex items-center gap-3">
        <GlassButton
          size="sm"
          icon={<X className="size-3.5" />}
          iconPosition="start"
          onClick={() => setOpened(false)}
        >
          {m.close}
        </GlassButton>
        <span className="font-mono text-[11px] text-[var(--ink-muted)]">{version}</span>
      </div>
    </div>
  )
}
