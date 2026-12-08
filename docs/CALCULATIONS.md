# الحسابات والقياسات

كل الأرقام هنا معادلات عامة + قراءة لحظية إن ذُكرت.  
**أي تقدير 24 ساعة يجب اختباره على الحمل الحقيقي، وليس وعدًا.**

---

## 1. المتغيرات

```text
P_total_on      = الاستهلاك الكلي والشاشة شغالة، W
P_total_off     = الاستهلاك الكلي والشاشة مطفية، W
P_screen        = استهلاك الشاشة فقط، W
P_other         = CPU + GPU + SSD + Wi-Fi + Bluetooth + RAM + keyboard + other
P_base          = الأساس بدون شاشة
P_off           = P_total_on - P_screen
ΔP              = P_total_on - P_total_off
P_charge        = الطاقة التي يقدمها الشاحن، W
P_load          = الطاقة التي يستهلكها الجهاز + الشاحن، W
E_Wh            = طاقة البطارية، Wh
E_full          = طاقة البطارية الكاملة، Wh
E_remaining     = الطاقة المتبقية، Wh
E_used          = الطاقة المستهلكة، Wh
percentage      = نسبة الشحن، %
usable_fraction = جزء الشحن القابل للاستخدام
efficiency      = كفاءة البطارية/الشاحن
capacity_mah    = سعة البطارية، mAh
voltage_v       = الجهد، V
t_h             = الوقت، h
t_s             = الوقت، s
kWh             = kWh
Wh              = Wh
R_th            = مقاومة حرارية، °C/W
ΔT              = ارتفاع حرارة، °C
T_ambient       = حرارة المحيط
T_max           = حرارة آمنة قصوى
```

```text
P_total = P_other + P_screen
P_screen_off_total = P_other
P_off = P_total_on - P_screen
ΔP = P_total_on - P_total_off
```

---

## 2. حساب الطاقة والطاقة المستهلكة

**الطاقة:**

```text
E_Wh = P_W * t_h
E_Wh = P_W * (t_s / 3600)
E_kWh = E_Wh / 1000
```

**الاستهلاك خلال 24 ساعة:**

```text
E_24h_on_Wh  = P_total_on  * 24
E_24h_off_Wh = P_total_off * 24
saved_24h_Wh = (P_total_on - P_total_off) * 24
saved_24h_percent = (P_total_on - P_total_off) / P_total_on * 100
```

**إذا كان `P_total_off = P_total_on - P_screen`:**

```text
E_24h_on_Wh  = P_total_on * 24
E_24h_off_Wh = (P_total_on - P_screen) * 24
saved_24h_Wh = P_screen * 24
saved_24h_percent = P_screen / P_total_on * 100
```

**إطفاء الشاشة وحدها يوفر `P_screen`، ولا يوفر `P_other`.**

---

## 3. وقت البطارية

**من `Wh`:**

```text
E_remaining_Wh = E_full_Wh * (percentage / 100) * usable_fraction
E_remaining_Wh = E_full_Wh * (percentage / 100) - E_used_Wh   # تقدير مبسط

t_remaining_h = E_remaining_Wh / P_W
t_remaining_min = t_remaining_h * 60
t_remaining_s = t_remaining_h * 3600
```

**من `mAh`, `V`:**

```text
E_remaining_Wh = capacity_mah * voltage_v / 1000 * (percentage / 100) * usable_fraction
t_remaining_h = E_remaining_Wh / P_W
```

**زيادة الوقت بسبب إطفاء الشاشة تقريبًا:**

```text
t_on  = E_remaining_Wh / P_total_on
t_off = E_remaining_Wh / P_total_off

extra_time_h = t_off - t_on
extra_time_percent = (t_off / t_on - 1) * 100
```

إذا `P_total_off = P_total_on - P_screen`:

```text
t_off = E_remaining_Wh / (P_total_on - P_screen)
extra_time_h = E_remaining_Wh * [1 / (P_total_on - P_screen) - 1 / P_total_on]
```

**إذا زاد استهلاك `CPU`, `GPU`, `network`, `disk`, أو `workload`، فـ`P_other` يزيد والوفر يقل.**  
**إذا كان الجهاز على شاحن، فالوفر في البطارية ليس الهدف؛ الهدف تقليل استهلاك الشبكة/الكهرباء.**

**مع شاحن:**

```text
E_from_battery_net_24h = max(0, P_load * 24 - E_charge_provided_24h)
```

حتى لو أطفأت الشاشة، `P_load` لا يصبح صفرًا. لتشغيل 24 ساعة من البطارية وحدها:

```text
required_battery_Wh_24h = P_total_off * 24
required_percent_24h = required_battery_Wh_24h / E_full_Wh * 100
```

---

## 4. وفر الشاشة المتوقع

لنفترض مثالًا **غير مقاس فعليًا**:

```text
P_total_on = 22.3592 W
P_screen   = 3 W        # مثال، وليس قياس هذا الجهاز
```

```text
P_total_off = 22.3592 - 3 = 19.3592 W
ΔP = 3 W
saved_percent = 3 / 22.3592 * 100 = 13.4173 %
saved_24h_Wh = 3 * 24 = 72 Wh = 0.072 kWh
E_24h_on_Wh = 22.3592 * 24 = 536.6208 Wh = 0.5366 kWh
E_24h_off_Wh = 19.3592 * 24 = 464.6208 Wh = 0.4646 kWh
```

**هذا الحساب يبين المنطق فقط؛ `P_screen=3` رقم افتراضي.**  
القياس الصحيح:

```text
1. نفس الحمل.
2. نفس سطوع الشاشة baseline، لكن الشاشة شغالة.
3. P_total_on = energy_rate_on.
4. P_total_off = energy_rate_off بعد PowerSaveMode=OFF.
5. P_screen ≈ P_total_on - P_total_off.
6. saved_percent = (P_total_on - P_total_off) / P_total_on * 100.
```

---

## 5. قراءة لحظية على هذا الجهاز

قراءة `UPower` وقت الفحص، **وليست نتيجة اختبار 24 ساعة:**

```text
percentage                         = 88 %
E_remaining_Wh                     = 40.4548 Wh
E_full_Wh                          = 45.7444 Wh
E_remaining_from_full_percentage   = 45.7444 * 0.88 = 40.255072 Wh
P_total_on_currently_measured      = 22.3592 W
time_to_empty_reported_by_UPower   = 1.8 h
```

**تحقق حسابي من `P * t = E`:**

```text
P_total_on * time_to_empty = E_remaining
22.3592 * t = 40.4548
t = 40.4548 / 22.3592 = 1.80931 h
```

القيمة `1.80931 h` تقريبًا `1 h + 48.56 min`.  
قراءة `UPower` كانت `1.8h`. الفرق يعود إلى تقريب العرض وتغير استهلاك الجهاز.  
القيمة `E_remaining_Wh=40.4548` هي الطاقة المتبقية، بينما `E_full * percentage` تقدير من النسبة.  
القيمة `E_remaining_Wh / E_full_Wh * 100 = 88.4567 %` لا تطابق `percentage=88%` تمامًا بسبب قراءات منفصلة وتقريب.

**24 ساعة على هذا الحمل وهذا المستوى الحالي:**

```text
E_24h_on_current_load_Wh = 22.3592 * 24 = 536.6208 Wh
E_24h_on_current_load_kWh = 0.5366 kWh
available_battery_Wh = 40.4548 Wh
available_battery_percent_of_full_day_current_load =
    40.4548 / 536.6208 * 100 = 7.54 %
```

**24 ساعة بالشاشة مطفية:**

```text
if P_screen = 3 W:
P_total_off = 19.3592 W
E_24h_off_Wh = 464.6208 Wh
saved_24h_Wh = 72 Wh
t_current_remaining_if_P_screen_3W = t_on * P_total_on / P_total_off
                                    = 1.80931 * 22.3592 / 19.3592
                                    = 2.08969 h
extra_current_time_h = 2.08969 - 1.80931 = 0.28038 h
                      = 16.8 min
```

**هذا لا يعني 24 ساعة.** لتشغيل 24 ساعة بالشاشة مطفية على هذا الحمل:

```text
required_E_Wh_if_P_screen_3W = 464.6208 Wh
available_E_Wh = 40.4548 Wh
available_percentage_if_P_screen_3W = 40.4548 / 464.6208 * 100 = 8.71 %
```

الحالي `88%` شحنًا لا يكفي لـ24 ساعة على الحمل الحالي؛ إطفاء الشاشة يزيد الوقت لكنه لا يحول `1.8h` إلى `24h`.

---

## 6. الحرارة

تقريب سريع فقط:

```text
ΔT ≈ P_total * R_th
T_surface_or_core ≈ T_ambient + ΔT
```

شرط لا يسمح بالاستمرار:

```text
T_current < T_max
T_predicted < T_max - safety_margin
```

**إذا وُضع اللابتوب في شنطة مغلقة:**

```text
R_th_increases
P_total_remains_positive
ΔT_increases
cooling_decreases
```

حتى لو `PowerSaveMode=OFF`, `CPU`, `GPU`, `SSD`, `Wi-Fi`, أو `workload` تسخن.  
**إطفاء الشاشة لا يعني إطفاء الجهاز.**  
لا نعطل `thermal shutdown`, `kernel thermal`, `firmware thermal`, `battery protection`, `fan control`, `CPU throttling`.  
الحساب التقريبي `ΔT≈P_total*R_th` لا يغني عن `sensors`, `thermal zones`, `fan RPM`, `powertop`, `turbostat`, `intel_gpu_top`, `radeontop`, `s-tui`, `stress`, `stress-ng`, `memtest`, `fio`, `iperf`, `nload`, `iftop`, `nethogs`, `bmon`, `nmon`, `vmstat`, `iostat`, `iotop`, `dstat`, `glances`, `htop`, `atop`, `sar`, `pidstat`, `perf`, `eBPF`, `bpftrace`, `cpufreq`, `cpupower`, `turbostat`, `powerprofilesctl`, `upower`.  
للحمل 24 ساعة، الحساب الحراري يحتاج `R_th`, `cooling`, `ambient`, `ventilation`, `bag`, `charging`, `workload`, `duration`, `margin`.

---

## 7. كيف نقيس `P_screen`

**GNOME Linux:**

```sh
upower -d
# energy-rate, percentage, state, time to empty

powertop
# power estimates + calibration
```

نقيس:

```text
1. same workload
2. screen on vs screen off
3. same brightness when screen-on baseline
4. same charger state
5. same power profile
6. same Wi-Fi/network activity
7. same process set
8. enough time for stable reading
```

```text
P_screen_measured = P_total_on - P_total_off
saved_percent_measured = P_screen_measured / P_total_on * 100
saved_24h_Wh_measured = P_screen_measured * 24
```

**Windows:**

```text
powercfg /energy
powercfg /batteryreport
powercfg /sr
Task Manager power usage
HWiNFO
Libre Hardware Monitor
Battery Report
Screen brightness OFF vs ON under identical workload
```

**macOS:**

```text
pmset -g batt
pmset -g ps
pmset -g assertions
pmset -g therm
Activity Monitor energy impact
powermetrics   # may require root; availability/version varies
```

**لا نستنتج `P_screen` من `PowerSaveMode` وحده.** لازم قياس قبل/بعد تحت نفس الحمل.**

---

## 8. كيف نحسب مع 24 ساعة

```text
1. baseline_screen_on_W = measured P_total_on.
2. baseline_screen_off_W = measured P_total_off.
3. P_screen = baseline_screen_on_W - baseline_screen_off_W.
4. saved_percent = P_screen / baseline_screen_on_W * 100.
5. saved_24h_Wh = P_screen * 24.
6. total_off_24h_Wh = baseline_screen_off_W * 24.
7. total_on_24h_Wh = baseline_screen_on_W * 24.
8. if charger: compare electricity cost or charge limits, not only battery percentage.
9. if battery: check required_24h_Wh <= available_Wh * usable_fraction.
10. check temperature and safety margin, not only energy.
```

---

## 9. التكلفة

```text
cost_on_24h = E_kWh_on_24h * electricity_price_per_kWh
cost_off_24h = E_kWh_off_24h * electricity_price_per_kWh
saved_cost_24h = cost_on_24h - cost_off_24h
saved_cost_percent = saved_cost_24h / cost_on_24h * 100
```

```text
saved_cost_24h = (P_total_on - P_total_off) * 24 / 1000 * electricity_price_per_kWh
```

**في الشنطة والبطارية، المقارنة ليست `kWh price` فقط؛** الوفر هو وقت البطارية والسلامة.  
**إن طُلب 24 ساعة، الحساب البسيط يثبت أنك تحتاج شاحنًا أو بطارية كافية، ولا يُنشئ طاقة.**
