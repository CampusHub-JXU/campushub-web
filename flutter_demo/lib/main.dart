import 'package:material_ui/material_ui.dart';
import 'package:prism_ui/campus.dart';
import 'package:prism_ui/navigation_bar.dart' as prism_nav;

import 'demo_data.dart';
import 'schedule_view.dart';

void main() {
  final isLight = Uri.base.queryParameters['theme'] == 'light';
  runApp(CampusHubDemoApp(initialDark: !isLight));
}

class CampusHubDemoApp extends StatefulWidget {
  const CampusHubDemoApp({super.key, required this.initialDark});

  final bool initialDark;

  @override
  State<CampusHubDemoApp> createState() => _CampusHubDemoAppState();
}

class _CampusHubDemoAppState extends State<CampusHubDemoApp> {
  late bool _dark = widget.initialDark;

  ThemeData _buildTheme(DemoPalette p) {
    final scheme = ColorScheme(
      brightness: p.dark ? Brightness.dark : Brightness.light,
      primary: p.accent,
      onPrimary: p.onAccent,
      primaryContainer: p.accentTint,
      onPrimaryContainer: p.accent,
      secondary: p.accent,
      onSecondary: p.onAccent,
      secondaryContainer: p.tile,
      onSecondaryContainer: p.ink1,
      error: p.dark ? const Color(0xFFFF7676) : const Color(0xFFC62828),
      onError: Colors.white,
      surface: p.card,
      onSurface: p.ink1,
      onSurfaceVariant: p.ink2,
      surfaceContainerLowest: p.scaffold,
      surfaceContainerLow: p.card,
      surfaceContainer: p.card,
      surfaceContainerHigh: p.tile,
      surfaceContainerHighest: p.pressed,
      outline: p.ink3,
      outlineVariant: p.border,
      shadow: Colors.black,
    );
    return ThemeData(
      useMaterial3: true,
      fontFamily: 'Inter',
      colorScheme: scheme,
      scaffoldBackgroundColor: p.scaffold,
      dividerColor: p.border,
      splashFactory: NoSplash.splashFactory,
      highlightColor: p.ink1.withValues(alpha: 0.05),
      extensions: [
        CampusThemeData(
          canvas: p.scaffold,
          card: p.card,
          border: p.border,
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final palette = _dark ? DemoPalette.darkPalette : DemoPalette.lightPalette;
    return LayoutBuilder(
      builder: (context, constraints) {
        // Scale a crisp 390dp virtual phone viewport cleanly inside the 280px iframe
        // so typography, 7-column schedule cells, and CampusGlassDock match real adb proportions 1:1.
        final w = constraints.maxWidth;
        final h = constraints.maxHeight;
        final hasBounds = w.isFinite && h.isFinite && w > 0 && h > 0;
        const logicalWidth = 390.0;
        final logicalHeight = hasBounds ? logicalWidth * (h / w) : 844.0;
        final mq = MediaQuery.maybeOf(context) ?? const MediaQueryData();

        final app = MediaQuery(
          data: mq.copyWith(
            size: Size(logicalWidth, logicalHeight),
            padding: const EdgeInsets.only(top: 38, bottom: 16),
            viewPadding: const EdgeInsets.only(top: 38, bottom: 16),
            textScaler: TextScaler.noScaling,
          ),
          child: MaterialApp(
            debugShowCheckedModeBanner: false,
            title: 'CampusHub',
            themeMode: _dark ? ThemeMode.dark : ThemeMode.light,
            theme: _buildTheme(DemoPalette.lightPalette),
            darkTheme: _buildTheme(DemoPalette.darkPalette),
            home: DemoShell(
              palette: palette,
              dark: _dark,
              onToggleDark: (v) => setState(() => _dark = v),
            ),
          ),
        );

        if (!hasBounds) return app;
        return ColoredBox(
          color: palette.scaffold,
          child: FittedBox(
            fit: BoxFit.cover,
            alignment: Alignment.topCenter,
            child: SizedBox(
              width: logicalWidth,
              height: logicalHeight,
              child: app,
            ),
          ),
        );
      },
    );
  }
}

enum _SubRoute { none, schedule, grades }

class DemoShell extends StatefulWidget {
  const DemoShell({
    super.key,
    required this.palette,
    required this.dark,
    required this.onToggleDark,
  });

  final DemoPalette palette;
  final bool dark;
  final ValueChanged<bool> onToggleDark;

  @override
  State<DemoShell> createState() => _DemoShellState();
}

class _DemoShellState extends State<DemoShell> {
  int _tab = 0; // 0: 主页, 1: 功能, 2: 我的
  _SubRoute _subRoute = _SubRoute.none;
  bool _scheduleDayView = false;
  double _axisHeight = 56;
  bool _showNonCurrentWeek = true;
  bool _reminderOn = true;
  bool _hideAccount = true;
  final _searchCtrl = TextEditingController();
  String _searchQuery = '';

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _openSchedule({bool dayView = false}) {
    setState(() {
      _scheduleDayView = dayView;
      _subRoute = _SubRoute.schedule;
    });
  }

  void _openGrades() {
    setState(() => _subRoute = _SubRoute.grades);
  }

  void _closeSubRoute() {
    setState(() => _subRoute = _SubRoute.none);
  }

  void _showToast(String msg) {
    final messenger = ScaffoldMessenger.maybeOf(context);
    if (messenger == null) return;
    messenger.hideCurrentSnackBar();
    messenger.showSnackBar(
      SnackBar(
        content: Text(msg, style: const TextStyle(fontSize: 13)),
        behavior: SnackBarBehavior.floating,
        duration: const Duration(seconds: 2),
      ),
    );
  }

  void _openNotifications() {
    final p = widget.palette;
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: p.card,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(22, 12, 22, 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _sheetHandle(p),
              const SizedBox(height: 16),
              Text(
                '通知',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: p.ink1,
                ),
              ),
              const SizedBox(height: 14),
              for (var i = 0; i < kDemoNotices.length; i++) ...[
                if (i > 0) const SizedBox(height: 14),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      kDemoNotices[i].$1,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: p.ink1,
                        height: 1.35,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${kDemoNotices[i].$2} · ${kDemoNotices[i].$3}',
                      style: TextStyle(fontSize: 12, color: p.ink2),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  void _openSettingsSheet() {
    final p = widget.palette;
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: p.card,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) {
          final sp = widget.palette;
          return SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(22, 12, 22, 24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _sheetHandle(sp),
                  const SizedBox(height: 16),
                  Text(
                    '设置',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: sp.ink1,
                    ),
                  ),
                  const SizedBox(height: 10),
                  _sheetSwitchRow(
                    title: '深色外观',
                    value: widget.dark,
                    onChanged: (v) {
                      widget.onToggleDark(v);
                      setSheetState(() {});
                    },
                    p: sp,
                  ),
                  _sheetSwitchRow(
                    title: '显示非本周课程',
                    value: _showNonCurrentWeek,
                    onChanged: (v) {
                      setState(() => _showNonCurrentWeek = v);
                      setSheetState(() {});
                    },
                    p: sp,
                  ),
                  _sheetSwitchRow(
                    title: '课前提醒',
                    value: _reminderOn,
                    onChanged: (v) {
                      setState(() => _reminderOn = v);
                      setSheetState(() {});
                    },
                    p: p,
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _sheetHandle(DemoPalette p) => Center(
        child: Container(
          width: 36,
          height: 4,
          decoration: BoxDecoration(
            color: p.ink3.withValues(alpha: 0.4),
            borderRadius: BorderRadius.circular(2),
          ),
        ),
      );

  Widget _sheetSwitchRow({
    required String title,
    required bool value,
    required ValueChanged<bool> onChanged,
    required DemoPalette p,
  }) =>
      Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Row(
          children: [
            Expanded(
              child: Text(
                title,
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w500,
                  color: p.ink1,
                ),
              ),
            ),
            CampusSwitch(value: value, onChanged: onChanged),
          ],
        ),
      );

  @override
  Widget build(BuildContext context) {
    final p = widget.palette;

    if (_subRoute == _SubRoute.schedule) {
      return Scaffold(
        backgroundColor: p.scaffold,
        body: DemoSchedulePage(
          palette: p,
          initialDayView: _scheduleDayView,
          showNonCurrentWeek: _showNonCurrentWeek,
          axisHeight: _axisHeight,
          onAxisHeightChanged: (v) => setState(() => _axisHeight = v),
          onBack: _closeSubRoute,
          onOpenNotifications: _openNotifications,
        ),
      );
    }

    if (_subRoute == _SubRoute.grades) {
      return Scaffold(
        backgroundColor: p.scaffold,
        body: _buildGradesPage(p),
      );
    }

    return Scaffold(
      extendBody: true,
      backgroundColor: p.scaffold,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Main scrollable tab content
          if (_tab == 0) _buildHomeTab(p),
          if (_tab == 1) _buildFunctionsTab(p),
          if (_tab == 2) _buildMyTab(p),
          // Real floating CampusGlassDock matching 01-home.png / 03-my.png
          Positioned(
            left: 20,
            right: 20,
            bottom: 18,
            child: CampusGlassDock(
              index: _tab,
              onChanged: (i) => setState(() => _tab = i),
              destinations: const [
                prism_nav.NavigationDestination(
                  label: '主页',
                  icon: Icon(Icons.home_outlined),
                  selectedIcon: Icon(Icons.home_rounded),
                ),
                prism_nav.NavigationDestination(
                  label: '功能',
                  icon: Icon(Icons.grid_view_outlined),
                  selectedIcon: Icon(Icons.grid_view_rounded),
                ),
                prism_nav.NavigationDestination(
                  label: '我的',
                  icon: Icon(Icons.person_outlined),
                  selectedIcon: Icon(Icons.person_rounded),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAmbientBackdrop(DemoPalette p) => Positioned(
        top: 0,
        left: 0,
        right: 0,
        height: 440,
        child: IgnorePointer(
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                stops: const [0.0, 0.28, 0.56, 0.80, 1.0],
                colors: [
                  p.ambientTop,
                  p.ambientMid,
                  Color.lerp(p.ambientMid, p.scaffold, 0.55)!,
                  Color.lerp(p.ambientMid, p.scaffold, 0.88)!,
                  p.scaffold,
                ],
              ),
            ),
          ),
        ),
      );

  Widget _buildHomeTab(DemoPalette p) {
    return Stack(
      fit: StackFit.expand,
      children: [
        _buildAmbientBackdrop(p),
        ListView(
          padding: const EdgeInsets.fromLTRB(24, 54, 24, 112),
          children: [
            // Top environment row matching 01-home.png
            Row(
              children: [
                Expanded(
                  child: Text(
                    '第 8 周 · 10月21日 周三',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: p.ink1,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                ),
                CampusGlassIconButton(
                  icon: Icons.notifications_none_rounded,
                  label: '通知',
                  unread: true,
                  onPressed: _openNotifications,
                ),
              ],
            ),
            const SizedBox(height: 36),
            // Unboxed Hero with real JXU crest watermark
            GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: () => _openSchedule(dayView: false),
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  Positioned(
                    right: -6,
                    top: -12,
                    bottom: -16,
                    child: IgnorePointer(
                      child: Image.asset(
                        'assets/brand/jxu_emblem.png',
                        width: 156,
                        fit: BoxFit.contain,
                        alignment: Alignment.centerRight,
                        color: p.accent.withValues(alpha: p.dark ? 0.11 : 0.09),
                        colorBlendMode: BlendMode.srcIn,
                      ),
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '今天的课已结束，下一节',
                        style: TextStyle(
                          fontSize: 14.5,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 0.2,
                          color: p.accent,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Container(
                            width: 3,
                            height: 40,
                            decoration: BoxDecoration(
                              color: p.accent.withValues(alpha: 0.65),
                              borderRadius: BorderRadius.circular(2),
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Text(
                              '软件工程',
                              style: TextStyle(
                                fontSize: 34,
                                fontWeight: FontWeight.w700,
                                letterSpacing: -0.6,
                                height: 1.15,
                                color: p.ink1,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text(
                        '10/22 周四 09:45',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                          color: p.ink1.withValues(alpha: 0.92),
                          fontFeatures: const [FontFeature.tabularFigures()],
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Icon(
                            Icons.location_on_outlined,
                            size: 16,
                            color: p.ink2,
                          ),
                          const SizedBox(width: 7),
                          Text(
                            '教学楼 B-108',
                            style: TextStyle(fontSize: 14, color: p.ink2),
                          ),
                        ],
                      ),
                      const SizedBox(height: 7),
                      Row(
                        children: [
                          Icon(
                            Icons.schedule_rounded,
                            size: 16,
                            color: p.ink2,
                          ),
                          const SizedBox(width: 7),
                          Text(
                            '第 3-5 节',
                            style: TextStyle(
                              fontSize: 14,
                              color: p.ink2,
                              fontFeatures: const [
                                FontFeature.tabularFigures(),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 30),
            // Unboxed Asset Strip (preserving exact ¥$value format per user instruction)
            Row(
              children: [
                Expanded(
                  child: _assetItem(
                    label: '校园卡',
                    value: '¥86.50',
                    onTap: () => _showToast('校园卡余额：¥86.50'),
                    p: p,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _assetItem(
                    label: '宿舍电费',
                    value: '62.40 度',
                    onTap: () => _showToast('当前剩余电量 62.40 度'),
                    p: p,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 34),
            // 今天 section
            Row(
              children: [
                Text(
                  '今天',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: p.ink1,
                  ),
                ),
                const Spacer(),
                GestureDetector(
                  onTap: () => _openSchedule(dayView: false),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        '查看课表',
                        style: TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w600,
                          color: p.accent,
                        ),
                      ),
                      const SizedBox(width: 2),
                      Icon(
                        Icons.chevron_right_rounded,
                        size: 17,
                        color: p.accent,
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            CampusCard(
              radius: 18,
              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
              onTap: () => _openSchedule(dayView: true),
              child: Row(
                children: [
                  Icon(
                    Icons.event_available_rounded,
                    size: 19,
                    color: p.accent,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      '今天没有剩余课程与考试',
                      style: TextStyle(
                        fontSize: 14.5,
                        color: p.ink2,
                      ),
                    ),
                  ),
                  Icon(Icons.chevron_right_rounded, size: 19, color: p.ink3),
                ],
              ),
            ),
            const SizedBox(height: 28),
            // 功能 anchor section peek
            Row(
              children: [
                Text(
                  '功能',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: p.ink1,
                  ),
                ),
                const Spacer(),
                Text(
                  '长按置顶',
                  style: TextStyle(fontSize: 12.5, color: p.ink2),
                ),
              ],
            ),
            const SizedBox(height: 12),
            CampusGlassSearchBar(
              hint: '搜索功能，如 成绩、电费、请假',
              onSubmitted: (_) => setState(() => _tab = 1),
            ),
            const SizedBox(height: 18),
            Text(
              '常用',
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w600,
                color: p.ink2,
              ),
            ),
            const SizedBox(height: 10),
            _buildPinnedBento(p),
          ],
        ),
      ],
    );
  }

  Widget _assetItem({
    required String label,
    required String value,
    required VoidCallback onTap,
    required DemoPalette p,
  }) =>
      GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w500,
                color: p.ink2,
              ),
            ),
            const SizedBox(height: 5),
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Flexible(
                  child: Text(
                    value,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                      color: p.ink1,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                ),
                const SizedBox(width: 4),
                Icon(Icons.chevron_right_rounded, size: 16, color: p.ink3),
              ],
            ),
          ],
        ),
      );

  Widget _buildPinnedBento(DemoPalette p) => Column(
        children: [
          Row(
            children: [
              Expanded(
                flex: 3,
                child: SizedBox(
                  height: 158,
                  child: CampusCard(
                    radius: 22,
                    padding: const EdgeInsets.all(16),
                    onTap: () => _showToast('附近浴位空闲'),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(Icons.shower_outlined, size: 26, color: p.ink1),
                            const Spacer(),
                            Text(
                              'NEW',
                              style: TextStyle(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w700,
                                letterSpacing: 0.4,
                                color: p.dark
                                    ? const Color(0xFF7FD9C9)
                                    : const Color(0xFF167266),
                              ),
                            ),
                            const SizedBox(width: 4),
                            Icon(
                              Icons.chevron_right_rounded,
                              size: 16,
                              color: p.ink3,
                            ),
                          ],
                        ),
                        const Spacer(),
                        Text(
                          '洗澡',
                          style: TextStyle(
                            fontSize: 15.5,
                            fontWeight: FontWeight.w600,
                            color: p.ink1,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                flex: 2,
                child: Column(
                  children: [
                    _squareTile(
                      Icons.qr_code_2_rounded,
                      '付款码',
                      () => _showToast('付款码'),
                      p,
                      height: 74,
                    ),
                    const SizedBox(height: 10),
                    _squareTile(
                      Icons.directions_walk_rounded,
                      '畅行嘉大',
                      () => _showToast('畅行嘉大'),
                      p,
                      height: 74,
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                flex: 3,
                child: _wideTile(
                  Icons.school_outlined,
                  '成绩',
                  _openGrades,
                  p,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                flex: 2,
                child: _squareTile(
                  Icons.calendar_month_outlined,
                  '课表',
                  () => _openSchedule(dayView: false),
                  p,
                  height: 68,
                ),
              ),
            ],
          ),
        ],
      );

  Widget _squareTile(
    IconData icon,
    String title,
    VoidCallback onTap,
    DemoPalette p, {
    double height = 82,
  }) =>
      SizedBox(
        height: height,
        child: CampusCard(
          radius: 18,
          padding: const EdgeInsets.all(10),
          onTap: onTap,
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 22, color: p.ink1),
              const SizedBox(height: 5),
              Text(
                title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: p.ink1,
                ),
              ),
            ],
          ),
        ),
      );

  Widget _wideTile(
    IconData icon,
    String title,
    VoidCallback onTap,
    DemoPalette p,
  ) =>
      SizedBox(
        height: 68,
        child: CampusCard(
          radius: 18,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          onTap: onTap,
          child: Row(
            children: [
              Icon(icon, size: 21, color: p.accent),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: p.ink1,
                  ),
                ),
              ),
              Icon(Icons.chevron_right_rounded, size: 18, color: p.ink3),
            ],
          ),
        ),
      );

  Widget _buildFunctionsTab(DemoPalette p) {
    final q = _searchQuery.trim();
    final academicItems = <(IconData, String, VoidCallback)>[
      (Icons.calendar_month_outlined, '课表', () => _openSchedule(dayView: false)),
      (Icons.school_outlined, '成绩', _openGrades),
      (Icons.assignment_outlined, '考试', () => _showToast('考试安排')),
      (Icons.account_balance_outlined, '教务系统', () => _showToast('教务系统')),
      (Icons.quiz_outlined, '刷题', () => _showToast('题库')),
    ].where((e) => q.isEmpty || e.$2.contains(q)).toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 56, 20, 112),
      children: [
        Row(
          children: [
            Text(
              '功能',
              style: TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.w700,
                color: p.ink1,
              ),
            ),
            const Spacer(),
            Text(
              '长按置顶',
              style: TextStyle(fontSize: 12.5, color: p.ink2),
            ),
          ],
        ),
        const SizedBox(height: 14),
        CampusGlassSearchBar(
          controller: _searchCtrl,
          hint: '搜索功能，如 成绩、电费、请假',
          onChanged: (v) => setState(() => _searchQuery = v),
          onClear: () => setState(() {
            _searchCtrl.clear();
            _searchQuery = '';
          }),
        ),
        if (q.isEmpty) ...[
          const SizedBox(height: 22),
          Text(
            '常用',
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: p.ink2,
            ),
          ),
          const SizedBox(height: 10),
          _buildPinnedBento(p),
        ],
        const SizedBox(height: 22),
        Text(
          '学习教务',
          style: TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: p.ink2,
          ),
        ),
        const SizedBox(height: 10),
        if (academicItems.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 28),
            child: Center(
              child: Text(
                '未找到相关功能',
                style: TextStyle(fontSize: 13.5, color: p.ink3),
              ),
            ),
          )
        else
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [
              for (final (icon, label, onTap) in academicItems)
                SizedBox(
                  width: 110,
                  child: _squareTile(icon, label, onTap, p, height: 84),
                ),
            ],
          ),
      ],
    );
  }

  Widget _buildMyTab(DemoPalette p) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 56, 20, 112),
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                '我的',
                style: TextStyle(
                  fontSize: 30,
                  fontWeight: FontWeight.w700,
                  color: p.ink1,
                ),
              ),
            ),
            CampusGlassIconButton(
              icon: _hideAccount
                  ? Icons.visibility_off_outlined
                  : Icons.visibility_outlined,
              label: _hideAccount ? '显示学号' : '隐藏学号',
              onPressed: () => setState(() => _hideAccount = !_hideAccount),
            ),
            const SizedBox(width: 8),
            CampusGlassIconButton(
              icon: Icons.logout_rounded,
              label: '切换外观',
              onPressed: () => widget.onToggleDark(!widget.dark),
            ),
          ],
        ),
        const SizedBox(height: 20),
        Row(
          children: [
            Expanded(
              child: _accountCard(
                icon: Icons.badge_outlined,
                title: '一卡通',
                sub: _hideAccount ? '一卡通号 ••••••' : '一卡通号 20260001',
                p: p,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _accountCard(
                icon: Icons.school_outlined,
                title: '教务系统',
                sub: _hideAccount ? '学号 ••••••' : '学号 20260001',
                p: p,
              ),
            ),
          ],
        ),
        const SizedBox(height: 18),
        CampusCard(
          radius: 22,
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: Column(
            children: [
              _myRow(Icons.settings_outlined, '设置', null, _openSettingsSheet, p),
              _myRow(
                Icons.chat_bubble_outline_rounded,
                '意见反馈',
                null,
                () => _showToast('意见反馈'),
                p,
              ),
              _myRow(
                Icons.info_outline_rounded,
                '关于',
                'v1.6.0',
                () => _showToast('CampusHub v1.6.0'),
                p,
              ),
              _myRow(
                Icons.favorite_border_rounded,
                '支持作者',
                null,
                () => _showToast('感谢支持'),
                p,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _accountCard({
    required IconData icon,
    required String title,
    required String sub,
    required DemoPalette p,
  }) =>
      CampusCard(
        radius: 20,
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, size: 22, color: p.accent),
                const Spacer(),
                Text(
                  '已登录',
                  style: TextStyle(fontSize: 12.5, color: p.ink2),
                ),
              ],
            ),
            const SizedBox(height: 22),
            Text(
              title,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: p.ink1,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              sub,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 12, color: p.ink2),
            ),
          ],
        ),
      );

  Widget _myRow(
    IconData icon,
    String title,
    String? trailing,
    VoidCallback onTap,
    DemoPalette p,
  ) =>
      GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: SizedBox(
          height: 54,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18),
            child: Row(
              children: [
                Icon(icon, size: 21, color: p.accent),
                const SizedBox(width: 14),
                Expanded(
                  child: Text(
                    title,
                    style: TextStyle(
                      fontSize: 15.5,
                      fontWeight: FontWeight.w500,
                      color: p.ink1,
                    ),
                  ),
                ),
                if (trailing != null) ...[
                  Text(
                    trailing,
                    style: TextStyle(
                      fontSize: 14,
                      color: p.ink2,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                  const SizedBox(width: 6),
                ],
                Icon(Icons.chevron_right_rounded, size: 19, color: p.ink3),
              ],
            ),
          ),
        ),
      );

  Widget _buildGradesPage(DemoPalette p) => Column(
        children: [
          const SizedBox(height: 44),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            child: Row(
              children: [
                CampusGlassIconButton(
                  icon: Icons.arrow_back_rounded,
                  label: '返回',
                  onPressed: _closeSubRoute,
                ),
                const SizedBox(width: 12),
                Text(
                  '成绩',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: p.ink1,
                  ),
                ),
                const Spacer(),
                CampusGlassIconButton(
                  icon: Icons.refresh_rounded,
                  label: '刷新',
                  onPressed: () => _showToast('已是最新成绩'),
                ),
              ],
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
              children: [
                Text(
                  '平均绩点',
                  style: TextStyle(fontSize: 13, color: p.ink2),
                ),
                const SizedBox(height: 4),
                Text(
                  '3.92',
                  style: TextStyle(
                    fontSize: 44,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -1,
                    color: p.ink1,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
                const SizedBox(height: 10),
                const CampusProgressBar(value: 0.78, height: 5),
                const SizedBox(height: 22),
                CampusCard(
                  radius: 20,
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  child: Column(
                    children: [
                      for (final (name, meta, score, gpa) in kDemoGrades)
                        Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 18,
                            vertical: 12,
                          ),
                          child: Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      name,
                                      style: TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w600,
                                        color: p.ink1,
                                      ),
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      '$meta · 绩点 $gpa',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: p.ink2,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Text(
                                score,
                                style: TextStyle(
                                  fontSize: 21,
                                  fontWeight: FontWeight.w700,
                                  color: p.accent,
                                  fontFeatures: const [
                                    FontFeature.tabularFigures(),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      );
}
