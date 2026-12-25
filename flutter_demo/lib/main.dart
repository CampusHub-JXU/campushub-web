import 'package:material_ui/material_ui.dart';
import 'package:prism_ui/campus.dart';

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

  @override
  Widget build(BuildContext context) {
    final seed = const Color(0xFF9E1F2E);
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'CampusHub',
      themeMode: _dark ? ThemeMode.dark : ThemeMode.light,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,
        colorScheme: ColorScheme.fromSeed(
          seedColor: seed,
          brightness: Brightness.light,
        ),
        scaffoldBackgroundColor: const Color(0xFFF6F5F2),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        colorScheme: ColorScheme.fromSeed(
          seedColor: seed,
          brightness: Brightness.dark,
        ),
        scaffoldBackgroundColor: const Color(0xFF0E0F13),
      ),
      home: DemoShell(
        dark: _dark,
        onToggleDark: () => setState(() => _dark = !_dark),
      ),
    );
  }
}

class DemoShell extends StatefulWidget {
  const DemoShell({
    super.key,
    required this.dark,
    required this.onToggleDark,
  });

  final bool dark;
  final VoidCallback onToggleDark;

  @override
  State<DemoShell> createState() => _DemoShellState();
}

class _DemoShellState extends State<DemoShell> {
  int _tab = 0;
  bool _dayView = false;
  double _axisHeight = 56;
  bool _reminderOn = true;

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Scaffold(
      extendBody: true,
      body: Stack(
        children: [
          Positioned.fill(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(18, 16, 18, 92),
              children: [
                if (_tab == 0) _buildHome(cs),
                if (_tab == 1) _buildSchedule(cs),
                if (_tab == 2) _buildGrades(cs),
              ],
            ),
          ),
          Positioned(
            left: 16,
            right: 16,
            bottom: 14,
            child: CampusGlassSegmentedControl<int>(
              items: const {0: '首页', 1: '课表', 2: '成绩'},
              value: _tab,
              onChanged: (next) => setState(() => _tab = next),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHome(ColorScheme cs) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                '第 17 周 · 周五',
                style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant),
              ),
            ),
            IconButton(
              visualDensity: VisualDensity.compact,
              onPressed: widget.onToggleDark,
              icon: Icon(
                widget.dark
                    ? Icons.light_mode_outlined
                    : Icons.dark_mode_outlined,
                size: 18,
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Text(
          '下一节课',
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: cs.primary,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          '线性代数 B',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w700,
            letterSpacing: -0.6,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          '09:45 · 铭德楼 240 · 第 3–5 节',
          style: TextStyle(fontSize: 12.5, color: cs.onSurfaceVariant),
        ),
        const SizedBox(height: 20),
        Row(
          children: [
            _metric('校园卡', '128.50', cs),
            const SizedBox(width: 28),
            _metric('宿舍电费', '84.2 度', cs),
          ],
        ),
        const SizedBox(height: 22),
        CampusCard(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      '课前提醒',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                    Text(
                      _reminderOn ? '提前 15 分钟' : '已关闭',
                      style: TextStyle(
                        fontSize: 12,
                        color: cs.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
              CampusSwitch(
                value: _reminderOn,
                onChanged: (v) => setState(() => _reminderOn = v),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        CampusCard(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                '今日安排',
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 10),
              _agendaRow('线性代数 B', '铭德楼 240', '09:45', cs),
              const SizedBox(height: 10),
              _agendaRow('大学英语 IV', '博学楼 501', '14:00', cs),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSchedule(ColorScheme cs) {
    final rowH = _axisHeight;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Expanded(
              child: Text(
                '第 17 周',
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
              ),
            ),
            CampusGlassSegmentedControl<bool>(
              items: const {false: '周', true: '日'},
              value: _dayView,
              onChanged: (v) => setState(() => _dayView = v),
            ),
          ],
        ),
        const SizedBox(height: 14),
        if (_dayView)
          CampusCard(
            padding: const EdgeInsets.all(14),
            child: Column(
              children: [
                _agendaRow('线性代数 B', '铭德楼 240 · 第 3–5 节', '09:45', cs),
                const SizedBox(height: 12),
                _agendaRow('大学英语 IV', '博学楼 501 · 第 6–7 节', '14:00', cs),
                const SizedBox(height: 12),
                _agendaRow('计算机网络', '兴德楼 121 · 第 8–9 节', '15:15', cs),
              ],
            ),
          )
        else
          Column(
            children: [
              for (final (title, room, time, active) in const [
                ('高数', '铭德楼 101', '08:00', false),
                ('线性代数 B', '铭德楼 240', '09:45', true),
                ('大学英语 IV', '博学楼 501', '14:00', false),
                ('计算机网络', '兴德楼 121', '15:15', false),
              ])
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: SizedBox(
                    height: rowH,
                    child: CampusCard(
                      style: active
                          ? CampusCardStyle.tinted
                          : CampusCardStyle.plain,
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      child: Row(
                        children: [
                          Text(
                            time,
                            style: TextStyle(
                              fontSize: 12,
                              color: cs.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          Text(
                            room,
                            style: TextStyle(
                              fontSize: 11.5,
                              color: cs.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          ),
        const SizedBox(height: 14),
        Row(
          children: [
            const Expanded(
              child: Text(
                '时间轴高度',
                style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
              ),
            ),
            Text(
              '${_axisHeight.round()} dp',
              style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant),
            ),
          ],
        ),
        const SizedBox(height: 6),
        CampusSlider(
          value: _axisHeight,
          min: 46,
          max: 76,
          onChanged: (v) => setState(() => _axisHeight = v),
        ),
      ],
    );
  }

  Widget _buildGrades(ColorScheme cs) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          '平均绩点',
          style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant),
        ),
        const SizedBox(height: 4),
        const Text(
          '3.92',
          style: TextStyle(
            fontSize: 44,
            fontWeight: FontWeight.w700,
            letterSpacing: -1,
          ),
        ),
        const SizedBox(height: 10),
        const CampusProgressBar(value: 0.78, height: 5),
        const SizedBox(height: 18),
        CampusCard(
          padding: const EdgeInsets.all(14),
          child: Column(
            children: [
              _scoreRow('数据结构', '4.0 学分', '92', cs),
              const SizedBox(height: 12),
              _scoreRow('线性代数 B', '3.0 学分', '89', cs),
              const SizedBox(height: 12),
              _scoreRow('计算机网络', '3.5 学分', '94', cs),
              const SizedBox(height: 12),
              _scoreRow('大学物理 A', '3.5 学分', '86', cs),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SizedBox(
          width: double.infinity,
          child: CampusButton(
            onPressed: () {},
            child: const Text('刷新成绩'),
          ),
        ),
      ],
    );
  }

  Widget _metric(String label, String value, ColorScheme cs) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: TextStyle(fontSize: 11, color: cs.onSurfaceVariant)),
          const SizedBox(height: 2),
          Text(
            value,
            style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700),
          ),
        ],
      );

  Widget _agendaRow(String title, String sub, String time, ColorScheme cs) => Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  sub,
                  style: TextStyle(fontSize: 11.5, color: cs.onSurfaceVariant),
                ),
              ],
            ),
          ),
          Text(
            time,
            style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant),
          ),
        ],
      );

  Widget _scoreRow(String title, String sub, String score, ColorScheme cs) =>
      Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  sub,
                  style: TextStyle(fontSize: 11.5, color: cs.onSurfaceVariant),
                ),
              ],
            ),
          ),
          Text(
            score,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w700,
              color: cs.primary,
            ),
          ),
        ],
      );
}
