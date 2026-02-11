# TripoSR — генерация 3D по одному изображению (open source)

[TripoSR](https://github.com/VAST-AI-Research/TripoSR) (Tripo AI + Stability AI): одна картинка → меш за несколько секунд. MIT, локальный запуск.

## Требования

- Python 3.8–3.12 (3.13 может требовать обновления зависимостей)
- 6 GB VRAM (NVIDIA) или работа на CPU (медленнее)
- Для установки: доступ в интернет без блокировки PyPI (если была ошибка SSL, проверь прокси/сертификаты)

## Установка и запуск (один раз)

Из корня репозитория (или из `mpro-3d-trainer`):

```bash
cd mpro-3d-trainer/tools/TripoSR

# Виртуальное окружение
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# PyTorch (CPU или CUDA — под свою систему)
pip install torch torchvision

# Остальные зависимости
pip install --upgrade setuptools
pip install -r requirements.txt
```

## Генерация модели по картинке помпы

```bash
cd mpro-3d-trainer/tools/TripoSR
source .venv/bin/activate

python run.py \
  ../../public/source-images/insulin-pump-reference.png \
  --output-dir output/ \
  --model-save-format glb
```

Результат: `output/0/mesh.glb` (и `input.png` — картинка после удаления фона).

Для лучшего качества часто советуют обрезать фото до **одного объекта** (например, только правая половина — «помпа в сборе») и использовать этот файл.

## Подключение результата в приложение

Скопируй сгенерированный меш в папку моделей:

```bash
mkdir -p ../../public/models
cp output/0/mesh.glb ../../public/models/pump-triposr.glb
```

В приложении уже можно использовать модель: в `App.tsx` переключи сцену на загрузку `useGLTF("/models/pump-triposr.glb")` вместо процедурных примитивов (см. компонент `LumipodModel` и путь к GLB).

## Опции run.py

- `--no-remove-bg` — не удалять фон (если объект уже на сером фоне)
- `--bake-texture` — выпечь текстуру (атлас) вместо вершинных цветов
- `--device cpu` — принудительно CPU
- `python run.py --help` — все опции

## Если pip падает с SSL (OSStatus -26276)

Это обычно проблема сертификатов/прокси на macOS (часто после установки Python с python.org).

- **macOS (python.org)**: запусти скрипт установки сертификатов, который идёт вместе с Python:  
  `Applications → Python 3.x → Install Certificates.command`  
  После этого повтори `pip install ...` в venv.
- **Если корпоративная сеть/прокси**: попробуй другую сеть (мобильный хот-спот) или настрой прокси/корневые сертификаты в системе.

**Быстрый обход без локальной установки** (open source): Colab-ноутбук camenduru:  
- Репо: `https://github.com/camenduru/triposr-jupyter`  
- Открой `.ipynb` в Colab → загрузи `public/source-images/insulin-pump-reference.png` → получи `mesh.glb` → положи в `public/models/pump-triposr.glb`.
