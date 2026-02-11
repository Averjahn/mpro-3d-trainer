# Blender-скрипты для модели Lumipod

**Важно:** скрипты нужно запускать **внутри Blender** (вкладка Scripting → Open → Run Script или Alt+P). Через системный Python или Code Runner они не работают — модуль `bpy` есть только в Blender.

Запускайте **по порядку**:

1. **01_scene_setup.py** — метрические единицы (1 BU = 1 см), коллекция Lumipod.
2. **02_pump_body_and_port.py** — корпус помпы (PumpBody), порт (PortAssembly).
3. **03_reservoir_and_plunger.py** — резервуар (цилиндр) и плунжер.
4. **04_shell_and_cover.py** — корпус резервуара (L-форма), крышка (TopCover).
5. **05_materials_and_finalize.py** — материалы, применение трансформ, сглаживание.

После 05 экспортируйте в **File → Export → glTF 2.0 (.glb)**:
- Выберите коллекцию Lumipod (или все объекты).
- Включите «Apply Modifiers», «Selection Only» при необходимости.
- Сохраните в `mpro-3d-trainer/public/models/lumipod.glb` и подключите в сцене через `useGLTF`.
