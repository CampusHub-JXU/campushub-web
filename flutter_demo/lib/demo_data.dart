import 'package:material_ui/material_ui.dart';

/// Neutral slate + cool periwinkle palette mirroring CampusHub's real adb theme
/// (zero pinkish seed bleed on surfaces or slider track).
@immutable
class DemoPalette {
  const DemoPalette({
    required this.dark,
    required this.scaffold,
    required this.card,
    required this.tile,
    required this.pressed,
    required this.ink1,
    required this.ink2,
    required this.ink3,
    required this.accent,
    required this.onAccent,
    required this.accentTint,
    required this.ambientTop,
    required this.ambientMid,
    required this.matrixLine,
    required this.border,
    required this.dimmedBg,
    required this.dimmedFg,
    required this.hues,
  });

  final bool dark;
  final Color scaffold;
  final Color card;
  final Color tile;
  final Color pressed;
  final Color ink1;
  final Color ink2;
  final Color ink3;
  final Color accent;
  final Color onAccent;
  final Color accentTint;
  final Color ambientTop;
  final Color ambientMid;
  final Color matrixLine;
  final Color border;
  final Color dimmedBg;
  final Color dimmedFg;
  final List<Color> hues;

  static const DemoPalette darkPalette = DemoPalette(
    dark: true,
    scaffold: Color(0xFF0E0F12),
    card: Color(0xFF1A1B1F),
    tile: Color(0xFF23252A),
    pressed: Color(0xFF2C2F36),
    ink1: Color(0xFFF2F3F5),
    ink2: Color(0xFF9EA3AC),
    ink3: Color(0xFF6B717A),
    accent: Color(0xFFE06C7E),
    onAccent: Color(0xFF1D090E),
    accentTint: Color(0x2EE06C7E),
    ambientTop: Color(0xFF33141C),
    ambientMid: Color(0xFF1D1115),
    matrixLine: Color(0x10FFFFFF),
    border: Color(0x17FFFFFF),
    dimmedBg: Color(0xFF17181C),
    dimmedFg: Color(0xFF727780),
    hues: [
      Color(0xFFF08A9A), // JXU rose
      Color(0xFFF7B9A6), // peach
      Color(0xFF97DFD4), // mint
      Color(0xFFD5B8F8), // lavender
      Color(0xFFADC9F8), // slate blue
      Color(0xFFFAD08C), // warm amber
    ],
  );

  static const DemoPalette lightPalette = DemoPalette(
    dark: false,
    scaffold: Color(0xFFF4F5F7),
    card: Color(0xFFFFFFFF),
    tile: Color(0xFFECEEF2),
    pressed: Color(0xFFE2E5EB),
    ink1: Color(0xFF141619),
    ink2: Color(0xFF5A6068),
    ink3: Color(0xFF8C939D),
    accent: Color(0xFF8B1A2D),
    onAccent: Color(0xFFFFFFFF),
    accentTint: Color(0x1A8B1A2D),
    ambientTop: Color(0xFFF2DFE3),
    ambientMid: Color(0xFFF7ECEF),
    matrixLine: Color(0x10141619),
    border: Color(0x14141619),
    dimmedBg: Color(0xFFECEEF2),
    dimmedFg: Color(0xFF8C939D),
    hues: [
      Color(0xFF8B1A2D), // JXU crimson
      Color(0xFFC45B3B), // terracotta
      Color(0xFF136A5F), // deep teal
      Color(0xFF6B3FA0), // violet
      Color(0xFF2B4C8C), // slate blue
      Color(0xFF9E5A00), // amber
    ],
  );
}

class DemoCourse {
  const DemoCourse({
    required this.name,
    required this.room,
    required this.teacher,
    required this.weekday,
    required this.start,
    required this.end,
    required this.hueIndex,
    this.isCurrentWeek = true,
  });

  final String name;
  final String room;
  final String teacher;
  final int weekday; // 1 = Mon .. 7 = Sun
  final int start; // 1-indexed slot
  final int end;
  final int hueIndex;
  final bool isCurrentWeek;

  int get span => end - start + 1;
}

class DemoSlotTime {
  const DemoSlotTime(this.start, this.end);
  final String start;
  final String end;
}

const List<DemoSlotTime> kDemoSlotTimes = [
  DemoSlotTime('08:00', '08:40'),
  DemoSlotTime('08:45', '09:25'),
  DemoSlotTime('09:45', '10:25'),
  DemoSlotTime('10:30', '11:10'),
  DemoSlotTime('11:15', '11:55'),
  DemoSlotTime('13:30', '14:10'),
  DemoSlotTime('14:15', '14:55'),
  DemoSlotTime('15:15', '15:55'),
  DemoSlotTime('16:00', '16:40'),
  DemoSlotTime('16:45', '17:25'),
  DemoSlotTime('18:30', '19:10'),
  DemoSlotTime('19:15', '19:55'),
];

const List<String> kWeekdayLabels = ['一', '二', '三', '四', '五', '六', '日'];

const List<DemoCourse> kDemoCoursesWeek8 = [
  DemoCourse(
    name: '高等数学',
    room: '教学楼 A-204',
    teacher: '林老师',
    weekday: 1,
    start: 1,
    end: 2,
    hueIndex: 0,
  ),
  DemoCourse(
    name: '大学英语',
    room: '综合楼 B-305',
    teacher: '陈老师',
    weekday: 2,
    start: 1,
    end: 2,
    hueIndex: 2,
  ),
  DemoCourse(
    name: '数据结构',
    room: '实验楼 C-310',
    teacher: '周老师',
    weekday: 3,
    start: 3,
    end: 4,
    hueIndex: 4,
  ),
  DemoCourse(
    name: '软件工程',
    room: '教学楼 B-108',
    teacher: '王老师',
    weekday: 4,
    start: 3,
    end: 5,
    hueIndex: 1,
  ),
  DemoCourse(
    name: '概率论与数理统计',
    room: '教学楼 A-412',
    teacher: '赵老师',
    weekday: 5,
    start: 1,
    end: 2,
    hueIndex: 3,
  ),
  DemoCourse(
    name: '操作系统',
    room: '实验楼 C-202',
    teacher: '李老师',
    weekday: 1,
    start: 6,
    end: 8,
    hueIndex: 5,
  ),
  DemoCourse(
    name: '计算机网络',
    room: '教学楼 B-216',
    teacher: '吴老师',
    weekday: 2,
    start: 6,
    end: 7,
    hueIndex: 0,
  ),
  DemoCourse(
    name: '设计思维导论',
    room: '艺术楼 D-105',
    teacher: '郑老师',
    weekday: 3,
    start: 6,
    end: 7,
    hueIndex: 3,
    isCurrentWeek: false,
  ),
  DemoCourse(
    name: '羽毛球',
    room: '体育馆 2 号场',
    teacher: '孙老师',
    weekday: 4,
    start: 8,
    end: 9,
    hueIndex: 2,
  ),
  DemoCourse(
    name: '数据库原理',
    room: '实验楼 C-118',
    teacher: '许老师',
    weekday: 5,
    start: 6,
    end: 8,
    hueIndex: 4,
    isCurrentWeek: false,
  ),
];

const List<(String, String, String, String)> kDemoGrades = [
  ('数据结构', '4.0 学分 · 必修', '92', '4.2'),
  ('高等数学', '4.0 学分 · 必修', '88', '3.8'),
  ('计算机网络', '3.5 学分 · 必修', '94', '4.4'),
  ('软件工程', '3.0 学分 · 专业课', '89', '3.9'),
  ('大学英语', '2.0 学分 · 通识', '91', '4.1'),
  ('操作系统', '3.5 学分 · 必修', '87', '3.7'),
];

const List<(String, String, String)> kDemoNotices = [
  ('关于本学期课程选修与退补选时间安排的通知', '教务处', '今天'),
  ('图书馆自习室开放时间调整公告', '图书馆', '昨天'),
  ('校园网例行维护时间提醒', '信息中心', '10/18'),
];
