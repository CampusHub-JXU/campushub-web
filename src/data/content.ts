export type Lang = 'zh' | 'en'
export type Platform = 'android' | 'ios'
export type InstallMethod = 'android' | 'i4' | 'sidestore' | 'altstore'

export const REPO_URL = 'https://github.com/CampusHub-JXU/ZJXU-CampusHub'
export const WEB_REPO_URL = 'https://github.com/CampusHub-JXU/campushub-web'
export const LATEST_RELEASE_URL = `${REPO_URL}/releases/latest`
export const RELEASES_API_URL =
  'https://api.github.com/repos/CampusHub-JXU/ZJXU-CampusHub/releases/latest'
export const R2_BASE_URL = 'https://download.fhfanshu.xyz/'
export const LEGACY_IOS_BASE_URL =
  'https://campushub-jxu.github.io/ZJXU-CampusHub/ios/'
export const I4_TUTORIAL_URL = 'https://www.i4.cn/news_detail_38195.html'
export const SIDELOADLY_URL = 'https://sideloadly.io/'

export interface InstallStep {
  title: string
  body: string
}

export interface FeatureItem {
  title: string
  desc: string
  icon: 'calendar' | 'academic' | 'card' | 'clock' | 'book' | 'grid'
}

export interface FaqItem {
  id: string
  q: string
  a: string
}

export const COPY: Record<
  Lang,
  {
    nav: { download: string; install: string; features: string; faq: string; docs: string }
    hero: {
      eyebrow: string
      university: string
      title: string
      subtitle: string
      detected: string
      androidBtn: string
      androidMirrorBtn: string
      iosBtn: string
      loading: string
      fallbackTip: string
      allReleases: string
      copySha: string
      shaLabel: string
      copySource: string
      sourceLabel: string
      sideStore: string
      altStore: string
      releaseDate: string
      size: string
      abiNote: string
    }
    install: {
      title: string
      tabs: Record<InstallMethod, string>
      guideLink: string
      iosNote: string
      steps: Record<InstallMethod, InstallStep[]>
    }
    features: {
      title: string
      items: FeatureItem[]
    }
    faq: {
      title: string
      more: string
      items: FaqItem[]
    }
    footer: {
      disclaimer: string
      docs: string
      repo: string
      webRepo: string
      releases: string
    }
    toast: {
      copied: string
      copyFail: string
    }
  }
> = {
  zh: {
    nav: {
      download: '下载',
      install: '安装',
      features: '功能',
      faq: 'FAQ',
      docs: '文档站',
    },
    hero: {
      eyebrow: '学生开源项目',
      university: '嘉兴大学',
      title: 'CampusHub',
      subtitle: '课表、成绩、考试、校园卡余额与宿舍电费，一处查看。',
      detected: '已按设备选择',
      androidBtn: '下载 Android APK',
      androidMirrorBtn: 'R2 镜像下载',
      iosBtn: '下载 iOS IPA',
      loading: '正在读取最新版本…',
      fallbackTip: '无法直连时可打开 Releases 页面手动下载',
      allReleases: '全部版本',
      copySha: '复制 SHA-256',
      shaLabel: 'SHA-256',
      copySource: '复制软件源',
      sourceLabel: 'iOS 软件源',
      sideStore: '添加到 SideStore',
      altStore: '添加到 AltStore',
      releaseDate: '发布于',
      size: '大小',
      abiNote: '优先提供 arm64-v8a，兼容绝大多数设备',
    },
    install: {
      title: '安装指南',
      tabs: {
        android: 'Android',
        i4: 'iOS · 爱思助手',
        sidestore: 'SideStore',
        altstore: 'AltStore',
      },
      guideLink: '完整图文指南',
      iosNote: 'iOS 端目前 0 人维护，随缘适配，能不能用不保证。',
      steps: {
        android: [
          {
            title: '下载并安装 APK',
            body: '优先选择 arm64-v8a 版本。若系统拦截未知来源安装，请在浏览器或文件管理器中允许安装。',
          },
          {
            title: '开启后台保活权限',
            body: '如需使用桌面课表小组件与电费提醒，前往「设置 → 权限与后台」开启自启动与无限制后台。',
          },
          {
            title: '应用内检查更新',
            body: '后续新版本可在「我的 → 关于 → 检查更新」直接增量覆盖安装，本地数据会保留。',
          },
        ],
        i4: [
          {
            title: '安装爱思助手并连接 iPhone',
            body: '安装爱思助手（自带 Apple 驱动修复，无需另装 iTunes/iCloud），数据线连接并解锁手机后点按「信任」。',
          },
          {
            title: '工具箱 → IPA 签名',
            body: '添加个人 Apple ID（中国大陆手机号需加 +86 前缀），导入下载的 CampusHub IPA 开始签名。',
          },
          {
            title: '安装并信任证书',
            body: '将签名后的 IPA 安装到手机，前往「设置 → 通用 → VPN 与设备管理」信任证书，iOS 16+ 需开启开发者模式。',
          },
          {
            title: '每 7 天覆盖重签',
            body: '使用同一 Apple ID 重新签名并覆盖安装，可保留全部本地数据。需要桌面小组件建议使用 AltStore。',
          },
        ],
        sidestore: [
          {
            title: '添加软件源',
            body: '在 SideStore 中打开 Sources 并粘贴本页软件源地址，或直接点击上方按钮拉起。',
          },
          {
            title: '登录个人 Apple ID',
            body: '连接配对文件与 StosVPN 后即可在手机端完成安装与续签。',
          },
          {
            title: '定期刷新签名',
            body: '每 7 天在 Wi-Fi 下刷新一次即可，覆盖安装不会清除课表与登录态。',
          },
        ],
        altstore: [
          {
            title: '准备 AltServer',
            body: '在电脑安装 AltServer 并连接同一 Wi-Fi，信任此电脑并完成 AltStore 安装。',
          },
          {
            title: '导入 CampusHub 软件源',
            body: '在 AltStore 内点击上方按钮添加源，安装最新版本（主程序 + 小组件共占 2 个 App ID）。',
          },
          {
            title: '7 天内自动续签',
            body: '打开电脑端 AltServer 后可在同一局域网刷新签名并保留全部本地数据。',
          },
        ],
      },
    },
    features: {
      title: '核心功能',
      items: [
        {
          title: '课表与小组件',
          desc: '周/日视图自由切换，支持调课提醒与桌面课表组件。',
          icon: 'calendar',
        },
        {
          title: '成绩与学业进度',
          desc: '按学期查看成绩、绩点与培养方案完成情况。',
          icon: 'academic',
        },
        {
          title: '校园卡与宿舍电费',
          desc: '随时查看余额、付款码、消费明细与剩余电量。',
          icon: 'card',
        },
        {
          title: '日历与课前提醒',
          desc: '同步至系统日历，支持原生课前实时通知提醒。',
          icon: 'clock',
        },
        {
          title: '通知与实践公告',
          desc: '聚合教务处公告、实践通知与应用提醒，原生排版阅读。',
          icon: 'book',
        },
        {
          title: '校园生活服务',
          desc: '内置趣智洗澡、畅行嘉大、第二课堂、刷题助手等常用入口。',
          icon: 'grid',
        },
      ],
    },
    faq: {
      title: '常见问题',
      more: '查看完整文档站',
      items: [
        {
          id: 'app-store',
          q: '为什么不上 App Store？',
          a: 'CampusHub 是学生维护的免费开源项目，目前没有付费的 Apple 开发者账号。iOS 版提供 IPA，使用个人 Apple ID 自签安装。',
        },
        {
          id: 'expire',
          q: 'iOS 签名 7 天过期会丢数据吗？',
          a: '签名过期后应用暂时无法打开，数据通常仍在设备中。使用同一 Apple ID 和应用标识覆盖重签即可，不要先删除旧 App。',
        },
        {
          id: 'app-id',
          q: '小组件或 App ID 数量超限怎么办？',
          a: '主程序和小组件共占用 2 个 App ID，免费账号每 7 天最多注册 10 个。可等待额度恢复，或自行构建不含小组件的版本。',
        },
        {
          id: 'usb',
          q: 'Windows 识别不到 iPhone 怎么办？',
          a: '确认安装了 Apple 官网桌面版 iTunes（或爱思助手修复驱动）。解锁手机并选择「信任此电脑」，更换支持数据传输的数据线或 USB 接口。',
        },
        {
          id: 'network',
          q: '校园网或移动网络请求超时怎么办？',
          a: '先确认校园网已完成认证，并尝试用浏览器打开学校服务；如果移动网络超时，请切换到校园 Wi-Fi 后重试。',
        },
      ],
    },
    footer: {
      disclaimer: '嘉兴大学学生开源项目 · 与官方无关',
      docs: '文档站',
      repo: 'App 仓库',
      webRepo: 'Web 仓库',
      releases: '历史版本',
    },
    toast: {
      copied: '已复制到剪贴板',
      copyFail: '复制失败，请手动选中文本',
    },
  },
  en: {
    nav: {
      download: 'Download',
      install: 'Install',
      features: 'Features',
      faq: 'FAQ',
      docs: 'Docs',
    },
    hero: {
      eyebrow: 'Student open-source project',
      university: 'JXU',
      title: 'CampusHub',
      subtitle: 'Classes, grades, exams, campus card balance, and dorm electricity in one place.',
      detected: 'Selected for your device',
      androidBtn: 'Download Android APK',
      androidMirrorBtn: 'R2 Mirror',
      iosBtn: 'Download iOS IPA',
      loading: 'Loading latest release…',
      fallbackTip: 'If downloads are slow, open the Releases page directly.',
      allReleases: 'All releases',
      copySha: 'Copy SHA-256',
      shaLabel: 'SHA-256',
      copySource: 'Copy source URL',
      sourceLabel: 'iOS source',
      sideStore: 'Add to SideStore',
      altStore: 'Add to AltStore',
      releaseDate: 'Released',
      size: 'Size',
      abiNote: 'Prefers arm64-v8a for modern devices',
    },
    install: {
      title: 'Installation',
      tabs: {
        android: 'Android',
        i4: 'iOS · i4Tools',
        sidestore: 'SideStore',
        altstore: 'AltStore',
      },
      guideLink: 'Full guide',
      iosNote: 'iOS currently has 0 maintainers — best-effort builds, usability is not guaranteed.',
      steps: {
        android: [
          {
            title: 'Download and install the APK',
            body: 'Choose arm64-v8a when available. If Android blocks the installer, allow unknown apps for your browser or file manager.',
          },
          {
            title: 'Allow background activity',
            body: 'For timetable widgets and electricity alerts, enable auto-start under Settings → Permissions & background.',
          },
          {
            title: 'Check for updates in app',
            body: 'Install future updates over the existing app from My → About → Check for updates without losing data.',
          },
        ],
        i4: [
          {
            title: 'Install i4Tools and connect iPhone',
            body: 'Connect and unlock your iPhone over USB, tap Trust, and let i4Tools repair Apple drivers if needed.',
          },
          {
            title: 'Toolbox → IPA Signing',
            body: 'Add your Apple ID (prefix +86 for mainland China phone numbers), import the CampusHub IPA, and sign it.',
          },
          {
            title: 'Install and trust the profile',
            body: 'Install the signed IPA, trust the developer profile in Settings → General → VPN & Device Management, and enable Developer Mode on iOS 16+.',
          },
          {
            title: 'Re-sign every 7 days',
            body: 'Overwrite with the same Apple ID every 7 days to retain local data. Use AltStore if you want widgets.',
          },
        ],
        sidestore: [
          {
            title: 'Add the source URL',
            body: 'Open Sources in SideStore and paste the source URL, or tap the button above.',
          },
          {
            title: 'Sign in with Apple ID',
            body: 'With your pairing file and StosVPN active, install and refresh directly on your phone.',
          },
          {
            title: 'Refresh every 7 days',
            body: 'Re-signing over the existing app preserves your schedule and local session.',
          },
        ],
        altstore: [
          {
            title: 'Set up AltServer',
            body: 'Install AltServer on your computer on the same Wi-Fi, trust the device, and install AltStore.',
          },
          {
            title: 'Add the CampusHub source',
            body: 'Tap Add to AltStore above to install the latest build (app + widget use 2 App IDs).',
          },
          {
            title: 'Auto-refresh over Wi-Fi',
            body: 'Keep AltServer running occasionally so signatures refresh before day 7.',
          },
        ],
      },
    },
    features: {
      title: 'Features',
      items: [
        {
          title: 'Timetable & Widgets',
          desc: 'Week and day views, schedule change alerts, and home screen widgets.',
          icon: 'calendar',
        },
        {
          title: 'Grades & Progress',
          desc: 'Term grades, GPA overview, and degree progress at a glance.',
          icon: 'academic',
        },
        {
          title: 'Campus Card & Power',
          desc: 'Check balance, payment QR, transactions, and dorm electricity.',
          icon: 'card',
        },
        {
          title: 'Calendar & Reminders',
          desc: 'Sync classes to system calendar with pre-class live notifications.',
          icon: 'clock',
        },
        {
          title: 'Notices & Announcements',
          desc: 'Academic and practice notices formatted cleanly for mobile reading.',
          icon: 'book',
        },
        {
          title: 'Campus Utilities',
          desc: 'Bath control, leave forms, second classroom, and offline quiz practice.',
          icon: 'grid',
        },
      ],
    },
    faq: {
      title: 'FAQ',
      more: 'Open documentation',
      items: [
        {
          id: 'app-store',
          q: 'Why is it not on the App Store?',
          a: 'CampusHub is a free student open-source project without a paid Apple Developer account. iOS builds ship as IPA files signed with your own Apple ID.',
        },
        {
          id: 'expire',
          q: 'Will 7-day signature expiry erase my data?',
          a: 'No. Data stays on device while the app is expired. Re-sign over the existing app using the same Apple ID—do not uninstall first.',
        },
        {
          id: 'app-id',
          q: 'What if I hit the App ID limit?',
          a: 'The main app and widget use 2 App IDs; free accounts get 10 per 7 days. Wait for slots to expire or build without the widget extension.',
        },
        {
          id: 'usb',
          q: 'Windows does not detect my iPhone?',
          a: 'Install desktop iTunes from Apple (or repair drivers via i4Tools), unlock your phone, tap Trust, and use a data-capable USB cable.',
        },
        {
          id: 'network',
          q: 'Requests time out on campus Wi-Fi or mobile data?',
          a: 'Verify campus network auth in a browser. If mobile data times out, switch to campus Wi-Fi and try again.',
        },
      ],
    },
    footer: {
      disclaimer: 'Student open-source project · Unofficial',
      docs: 'Docs',
      repo: 'App repo',
      webRepo: 'Web repo',
      releases: 'Releases',
    },
    toast: {
      copied: 'Copied to clipboard',
      copyFail: 'Copy failed, please select text manually',
    },
  },
}
