# Промпт: текстуры для модели Lumipod (на основе документации проекта)

Используй этот текст в Blender (или для GPT/скрипта), чтобы добавить **текстуры по изображениям** к уже собранной модели Lumipod.

---

## Контекст (из документации)

- Модель собрана скриптами 01–05. Коллекция **Lumipod**, объекты: **PumpBody**, **PortAssembly**, **ReservoirCylinder**, **DrivePlunger**, **ReservoirShell**, **TopCover**.
- Материалы заданы в **Principled BSDF**: Base Color, Roughness, Metallic, Transmission, IOR. Имена материалов: M_PumpBody, M_TransparentPlastic, M_Reservoir, M_DarkRubber.
- Экспорт в **glTF 2.0 (.glb)** для использования в Three.js / react-three-fiber; нужна поддержка PBR (baseColorTexture, metallicRoughnessTexture и при необходимости normalMap).

---

## Промпт для Blender (текстуры)

**Задача:** Добавить к модели Lumipod текстурные карты (image textures) поверх существующих материалов, с учётом экспорта в glTF.

**Шаги:**

1. **UV-развёртка**
   - Для каждого меша в коллекции Lumipod выполни UV Unwrap (Smart UV Project или разметка швов + Unwrap), чтобы не было сильных растяжений.
   - Проверь, что у мешей есть UV (UV Maps), и что развёртка подходит для наложения изображений (логика упаковки по объектам: корпус, порт, резервуар, крышка и т.д.).

2. **Подключение текстур к Principled BSDF**
   - В Node Editor для каждого материала, где нужна текстура:
     - **Base Color:** добавь узел **Image Texture** → выход Color в **Principled BSDF → Base Color**. Используй изображения в sRGB (для glTF — стандартное поведение baseColorTexture).
     - **Roughness (опционально):** если есть отдельная карта шероховатости — Image Texture (Single Channel, например R или G) → Principled BSDF → Roughness. Для glTF при экспорте обычно объединяют metallic + roughness в одну текстуру (Roughness в G, Metallic в B).
     - **Normal (опционально):** добавь узел **Normal Map**; Image Texture → Normal Map → Principled BSDF → Normal. Тип изображения — tangent-space normal map; при экспорте в glTF нормали должны сохраняться.

3. **Настройки изображений и экспорт**
   - Для всех Image Texture: **Color Space = sRGB** для base color; **Non-Color** для roughness/metallic/normal.
   - При экспорте glTF 2.0: включи **Apply Modifiers**, экспортируй материалы как **PBR (Metallic-Roughness)**. Убедись, что текстуры упакованы (встроены в .glb или вынесены в .bin + отдельные файлы изображений в зависимости от выбора экспорта).

4. **Соответствие объектам (по документации)**
   - **PumpBody** — матовый пластик: base color texture (при наличии), roughness можно оставить из ноды или из карты.
   - **PortAssembly**, **DrivePlunger** — тёмная резина: при необходимости subtle normal или одна base color texture.
   - **ReservoirCylinder**, **ReservoirShell**, **TopCover** — полупрозрачный пластик: base color texture (если есть), Transmission и IOR оставить из текущих настроек; при наличии — отдельная карта roughness.

**Ограничения:** Не менять геометрию и иерархию объектов; только добавить/заменить ноды материалов и UV. Результат должен корректно экспортироваться в glTF и отображаться в Three.js с `useGLTF` и стандартным MeshStandardMaterial / продвинутым PBR.

---

## Краткая версия (до 800 символов)

```
Коллекция Lumipod: PumpBody, PortAssembly, ReservoirCylinder, DrivePlunger, ReservoirShell, TopCover. Сделай UV Unwrap для всех мешей. В Principled BSDF добавь Image Texture в Base Color (sRGB), при необходимости Roughness (Non-Color) и Normal Map. Transmission и IOR не меняй. Экспорт в glTF 2.0 (PBR Metallic-Roughness), геометрию не трогать.
```
