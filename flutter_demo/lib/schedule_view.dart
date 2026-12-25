import 'package:material_ui/material_ui.dart';
import 'package:prism_ui/campus.dart';

import 'demo_data.dart';

class DemoSchedulePage extends StatefulWidget {
  const DemoSchedulePage({
    super.key,
    required this.palette,
    required this.initialDayView,
    required this.showNonCurrentWeek,
    required this.axisHeight,
    required this.onAxisHeightChanged,
    required this.onBack,
    required this.onOpenNotifications,
  });

  final DemoPalette palette;
  final bool initialDayView;
  final bool showNonCurrentWeek;
  final double axisHeight;
  final ValueChanged<double> onAxisHeightChanged;
  final VoidCallback onBack;
  final VoidCallback onOpenNotifications;

  @override
  State<DemoSchedulePage> createState() => _DemoSchedulePageState();
}

class _DemoSchedulePageState extends State<DemoSchedulePage> {
  late bool _dayView = widget.initialDayView;
  int _selectedWeek = 8;
  int _selectedDay = 3; // Wednesday Oct 21

  static const double _slotColW = 34;

  double _projectY(double y, double rowH, {bool end = false}) {
    var result = y;
    for (final boundary in [5 * rowH, 10 * rowH]) {
      if (y > boundary || (!end && y == boundary)) result += 4;
    }
    return result;
  }

  double _lessonTop(int lesson, double rowH) =>
      _projectY((lesson - 1) * rowH, rowH);

  double _lessonHeight(int start, int span, double rowH) =>
      _projectY((start + span - 1) * rowH, rowH, end: true) -
      _lessonTop(start, rowH);

  List<DemoCourse> get _visibleCourses {
    if (_selectedWeek == 8) {
      return widget.showNonCurrentWeek
          ? kDemoCoursesWeek8
          : kDemoCoursesWeek8.where((c) => c.isCurrentWeek).toList();
    }
    return kDemoCoursesWeek8
        .map(
          (c) => DemoCourse(
            name: c.name,
            room: c.room,
            teacher: c.teacher,
            weekday: c.weekday,
            start: c.start,
            end: c.end,
            hueIndex: c.hueIndex,
            isCurrentWeek: _selectedWeek == 9 ? true : c.isCurrentWeek,
          ),
        )
        .toList();
  }

  void _openWeekPicker() {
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
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 22),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 36,
                  height: 4,
                  decoration: BoxDecoration(
                    color: p.ink3.withValues(alpha: 0.4),
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text(
                '选择周次',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: p.ink1,
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  for (final w in [7, 8, 9])
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 4),
                        child: CampusButton(
                          variant: w == _selectedWeek
                              ? CampusButtonVariant.primary
                              : CampusButtonVariant.secondary,
                          onPressed: () {
                            setState(() => _selectedWeek = w);
                            Navigator.pop(ctx);
                          },
                          child: Text('第 $w 周'),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _openAxisSheet() {
    final p = widget.palette;
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: p.card,
      barrierColor: Colors.black.withValues(alpha: p.dark ? 0.52 : 0.25),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => _AxisZoomSheet(
        palette: p,
        initialHeight: widget.axisHeight,
        onChanged: widget.onAxisHeightChanged,
      ),
    );
  }

  void _openCourseDetail(DemoCourse course) {
    final p = widget.palette;
    final slotStart = kDemoSlotTimes[course.start - 1].start;
    final slotEnd = kDemoSlotTimes[course.end - 1].end;
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: p.card,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 14, 24, 26),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 36,
                  height: 4,
                  decoration: BoxDecoration(
                    color: p.ink3.withValues(alpha: 0.4),
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 18),
              Text(
                course.name,
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w700,
                  color: p.ink1,
                ),
              ),
              const SizedBox(height: 16),
              _detailRow(Icons.person_outline_rounded, '教师：${course.teacher}', p),
              const SizedBox(height: 11),
              _detailRow(Icons.meeting_room_outlined, '教室：${course.room}', p),
              const SizedBox(height: 11),
              _detailRow(
                Icons.schedule_rounded,
                '节次：第 ${course.start}-${course.end} 节（$slotStart–$slotEnd）',
                p,
              ),
              const SizedBox(height: 11),
              _detailRow(
                Icons.calendar_view_week_rounded,
                course.isCurrentWeek ? '周次：本周上课' : '周次：非本周',
                p,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _detailRow(IconData icon, String text, DemoPalette p) => Row(
        children: [
          Icon(icon, size: 18, color: p.ink2),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              text,
              style: TextStyle(fontSize: 14, color: p.ink1),
            ),
          ),
        ],
      );

  @override
  Widget build(BuildContext context) {
    final p = widget.palette;
    final dayStartOffset = (_selectedWeek - 8) * 7;

    return ColoredBox(
      color: p.scaffold,
      child: Column(
        children: [
          // Top space for floating Dynamic Island overlay
          const SizedBox(height: 44),
          // Glass Top Bar mirroring 06-schedule.png
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            child: Row(
              children: [
                CampusGlassIconButton(
                  icon: Icons.arrow_back_rounded,
                  label: '返回',
                  onPressed: widget.onBack,
                ),
                const SizedBox(width: 8),
                GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: _openWeekPicker,
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        '第 $_selectedWeek 周',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: p.ink1,
                          fontFeatures: const [FontFeature.tabularFigures()],
                        ),
                      ),
                      const SizedBox(width: 2),
                      Icon(
                        Icons.keyboard_arrow_down_rounded,
                        size: 20,
                        color: p.ink2,
                      ),
                    ],
                  ),
                ),
                const Spacer(),
                SizedBox(
                  width: 96,
                  child: CampusGlassSegmentedControl<bool>(
                    items: const {false: '周', true: '日'},
                    value: _dayView,
                    onChanged: (v) => setState(() => _dayView = v),
                  ),
                ),
                const SizedBox(width: 8),
                CampusGlassIconButton(
                  icon: Icons.notifications_none_rounded,
                  label: '通知',
                  onPressed: widget.onOpenNotifications,
                ),
                const SizedBox(width: 6),
                CampusGlassIconButton(
                  icon: Icons.more_horiz_rounded,
                  label: '时间轴缩放',
                  onPressed: _openAxisSheet,
                ),
              ],
            ),
          ),
          // 7-day header strip
          Padding(
            padding: const EdgeInsets.only(top: 2, bottom: 2),
            child: LayoutBuilder(
              builder: (context, box) {
                final dayColW = (box.maxWidth - _slotColW) / 7;
                return Row(
                  children: [
                    const SizedBox(width: _slotColW),
                    for (var day = 1; day <= 7; day++)
                      _buildDayHeader(
                        day: day,
                        dateNum: 18 + day + dayStartOffset,
                        colW: dayColW,
                        p: p,
                      ),
                  ],
                );
              },
            ),
          ),
          // Grid or Day View
          Expanded(
            child: _dayView ? _buildDayView(p) : _buildWeekGrid(p),
          ),
        ],
      ),
    );
  }

  Widget _buildDayHeader({
    required int day,
    required int dateNum,
    required double colW,
    required DemoPalette p,
  }) {
    final isSelected = _selectedDay == day;
    final isToday = _selectedWeek == 8 && day == 3;
    final displayNum = dateNum <= 0
        ? 30 + dateNum
        : dateNum > 31
            ? dateNum - 31
            : dateNum;
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: () => setState(() => _selectedDay = day),
      child: SizedBox(
        width: colW,
        height: 54,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              kWeekdayLabels[day - 1],
              style: TextStyle(
                fontSize: 11.5,
                color: isToday ? p.accent : p.ink2,
                fontWeight: isToday ? FontWeight.w600 : FontWeight.w400,
              ),
            ),
            const SizedBox(height: 3),
            Container(
              width: 28,
              height: 28,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: isSelected
                    ? p.accent
                    : isToday
                        ? p.accentTint
                        : Colors.transparent,
              ),
              child: Text(
                '$displayNum',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: isSelected
                      ? p.onAccent
                      : isToday
                          ? p.accent
                          : p.ink1,
                  fontFeatures: const [FontFeature.tabularFigures()],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildWeekGrid(DemoPalette p) {
    final rowH = widget.axisHeight;
    final totalH = _projectY(12 * rowH, rowH, end: true) + 28;
    final courses = _visibleCourses;

    return SingleChildScrollView(
      padding: const EdgeInsets.only(bottom: 18),
      child: LayoutBuilder(
        builder: (context, box) {
          final dayColW = (box.maxWidth - _slotColW) / 7;
          return SizedBox(
            height: totalH,
            child: Stack(
              children: [
                // Horizontal matrix lines
                for (var i = 0; i < 12; i++)
                  Positioned(
                    left: _slotColW,
                    right: 0,
                    top: _lessonTop(i + 1, rowH),
                    child: Container(height: 0.6, color: p.matrixLine),
                  ),
                // Vertical day dividers
                for (var d = 0; d < 7; d++)
                  Positioned(
                    left: _slotColW + d * dayColW,
                    top: 0,
                    bottom: 0,
                    child: Container(width: 0.6, color: p.matrixLine),
                  ),
                // Left slot time axis
                Positioned(
                  left: 0,
                  top: 0,
                  width: _slotColW,
                  child: Column(
                    children: [
                      for (var i = 0; i < 12; i++)
                        Container(
                          width: _slotColW,
                          height: rowH,
                          margin: EdgeInsets.only(
                            top: i == 0
                                ? 0
                                : _lessonTop(i + 1, rowH) -
                                    _lessonTop(i, rowH) -
                                    rowH,
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              FittedBox(
                                fit: BoxFit.scaleDown,
                                child: Text(
                                  kDemoSlotTimes[i].start,
                                  style: TextStyle(
                                    fontSize: 8.5,
                                    color: p.ink3,
                                    height: 1.15,
                                    fontFeatures: const [
                                      FontFeature.tabularFigures(),
                                    ],
                                  ),
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '${i + 1}',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: p.ink1,
                                  height: 1.1,
                                ),
                              ),
                              const SizedBox(height: 2),
                              FittedBox(
                                fit: BoxFit.scaleDown,
                                child: Text(
                                  kDemoSlotTimes[i].end,
                                  style: TextStyle(
                                    fontSize: 8.5,
                                    color: p.ink3,
                                    height: 1.15,
                                    fontFeatures: const [
                                      FontFeature.tabularFigures(),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
                ),
                // Course cells matching 06-schedule.png
                for (final course in courses)
                  Positioned(
                    left: _slotColW + (course.weekday - 1) * dayColW + 1.5,
                    top: _lessonTop(course.start, rowH) + 1.5,
                    width: dayColW - 3,
                    height: _lessonHeight(course.start, course.span, rowH) - 3,
                    child: _buildCourseCell(course, p),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildCourseCell(DemoCourse course, DemoPalette p) {
    final active = course.isCurrentWeek;
    final fg = active ? p.hues[course.hueIndex % p.hues.length] : p.dimmedFg;
    final bg = active ? p.card : p.dimmedBg;
    final metaFg = fg.withValues(alpha: active ? 0.78 : 0.72);
    final roomText = course.room;

    return GestureDetector(
      onTap: () => _openCourseDetail(course),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(11),
        child: Container(
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(11),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(width: 3.5, color: fg),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(4, 5, 4, 5),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Text(
                          course.name,
                          maxLines: course.span >= 3 ? 6 : 4,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w600,
                            height: 1.24,
                            color: fg,
                          ),
                        ),
                      ),
                      const SizedBox(height: 2),
                      Align(
                        alignment: Alignment.bottomRight,
                        child: Text(
                          roomText,
                          textAlign: TextAlign.right,
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 8.8,
                            height: 1.18,
                            color: metaFg,
                          ),
                        ),
                      ),
                      Align(
                        alignment: Alignment.bottomRight,
                        child: Text(
                          course.teacher,
                          textAlign: TextAlign.right,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 8.8,
                            fontWeight: FontWeight.w500,
                            height: 1.18,
                            color: metaFg,
                          ),
                        ),
                      ),
                      if (!active)
                        Align(
                          alignment: Alignment.bottomRight,
                          child: Text(
                            '非本周',
                            style: TextStyle(
                              fontSize: 8.2,
                              fontWeight: FontWeight.w500,
                              color: p.ink3,
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDayView(DemoPalette p) {
    final dayCourses = _visibleCourses
        .where((c) => c.weekday == _selectedDay && c.isCurrentWeek)
        .toList()
      ..sort((a, b) => a.start.compareTo(b.start));
    final dayNum = 18 + _selectedDay + (_selectedWeek - 8) * 7;
    final isToday = _selectedWeek == 8 && _selectedDay == 3;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
      children: [
        Text(
          '10月$dayNum日 周${kWeekdayLabels[_selectedDay - 1]}${isToday ? ' · 今天' : ''}',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: p.ink1,
          ),
        ),
        const SizedBox(height: 14),
        if (dayCourses.isEmpty)
          CampusCard(
            padding: const EdgeInsets.all(22),
            child: Row(
              children: [
                Icon(Icons.event_available_rounded, size: 20, color: p.accent),
                const SizedBox(width: 12),
                Text(
                  '今天没有安排课程',
                  style: TextStyle(fontSize: 14.5, color: p.ink2),
                ),
              ],
            ),
          )
        else
          for (final c in dayCourses)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: CampusCard(
                radius: 18,
                padding: const EdgeInsets.fromLTRB(18, 16, 18, 16),
                accentBarColor: p.hues[c.hueIndex % p.hues.length],
                onTap: () => _openCourseDetail(c),
                child: Row(
                  children: [
                    SizedBox(
                      width: 52,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            kDemoSlotTimes[c.start - 1].start,
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w700,
                              color: p.ink1,
                              fontFeatures: const [
                                FontFeature.tabularFigures(),
                              ],
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            kDemoSlotTimes[c.end - 1].end,
                            style: TextStyle(
                              fontSize: 12,
                              color: p.ink2,
                              fontFeatures: const [
                                FontFeature.tabularFigures(),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            c.name,
                            style: TextStyle(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w600,
                              color: p.ink1,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '${c.room} · ${c.teacher}',
                            style: TextStyle(fontSize: 12.5, color: p.ink2),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '第 ${c.start}-${c.end} 节',
                            style: TextStyle(fontSize: 12, color: p.ink3),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
      ],
    );
  }
}

class _AxisZoomSheet extends StatefulWidget {
  const _AxisZoomSheet({
    required this.palette,
    required this.initialHeight,
    required this.onChanged,
  });

  final DemoPalette palette;
  final double initialHeight;
  final ValueChanged<double> onChanged;

  @override
  State<_AxisZoomSheet> createState() => _AxisZoomSheetState();
}

class _AxisZoomSheetState extends State<_AxisZoomSheet> {
  late double _value = widget.initialHeight;

  static const _presets = <(double, String)>[
    (56, '紧凑'),
    (64, '标准'),
    (76, '宽松'),
    (88, '特大'),
  ];

  void _setValue(double v) {
    final next = v.clamp(56.0, 88.0);
    if (next == _value) return;
    setState(() => _value = next);
    widget.onChanged(next);
  }

  @override
  Widget build(BuildContext context) {
    final p = widget.palette;
    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(22, 12, 22, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 36,
                height: 4,
                decoration: BoxDecoration(
                  color: p.ink3.withValues(alpha: 0.4),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 16),
            // Matches cleaned schedule_axis_sheet.dart: NO tinted pill badge!
            Row(
              children: [
                Icon(Icons.height_rounded, size: 20, color: p.accent),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    '时间轴缩放',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: p.ink1,
                    ),
                  ),
                ),
                Text(
                  '${_value.round()} dp',
                  style: TextStyle(
                    fontSize: 13.5,
                    color: p.ink2,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            CampusSlider(
              value: _value,
              min: 56,
              max: 88,
              onChanged: (v) => _setValue((v / 4).round() * 4.0),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                for (final (height, label) in _presets)
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 3),
                      child: GestureDetector(
                        onTap: () => _setValue(height),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 9),
                          decoration: BoxDecoration(
                            color: _value == height ? p.accentTint : p.tile,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: _value == height ? p.accent : p.border,
                              width: _value == height ? 1.2 : 0.8,
                            ),
                          ),
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                label,
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: _value == height ? p.accent : p.ink2,
                                ),
                              ),
                              const SizedBox(height: 1),
                              Text(
                                '${height.round()} dp',
                                style: TextStyle(
                                  fontSize: 10.5,
                                  color: _value == height ? p.accent : p.ink3,
                                  fontFeatures: const [
                                    FontFeature.tabularFigures(),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 6),
            Center(
              child: TextButton(
                onPressed: () => _setValue(64),
                child: Text(
                  '恢复默认',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: p.accent,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
