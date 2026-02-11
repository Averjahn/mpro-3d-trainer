#!/usr/bin/env bash
# Запуск TripoSR по картинке помпы и копирование GLB в public/models.
# Перед первым запуском: см. tools/README.md (установка venv и зависимостей).

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TRIPOSR_DIR="${SCRIPT_DIR}/TripoSR"
SRC_IMAGE="${SCRIPT_DIR}/../public/source-images/insulin-pump-reference.png"
OUT_DIR="${TRIPOSR_DIR}/output"
MODELS_DIR="${SCRIPT_DIR}/../public/models"

if [[ ! -f "$SRC_IMAGE" ]]; then
  echo "Референс не найден: $SRC_IMAGE"
  exit 1
fi

cd "$TRIPOSR_DIR"
if [[ ! -d ".venv" ]]; then
  echo "Сначала установи зависимости (см. tools/README.md):"
  echo "  python3 -m venv .venv && source .venv/bin/activate && pip install torch torchvision && pip install -r requirements.txt"
  exit 1
fi

source .venv/bin/activate
python run.py "$SRC_IMAGE" --output-dir "$OUT_DIR" --model-save-format glb

mkdir -p "$MODELS_DIR"
cp "${OUT_DIR}/0/mesh.glb" "${MODELS_DIR}/pump-triposr.glb"
echo "Готово: ${MODELS_DIR}/pump-triposr.glb"
echo "Подключи в App.tsx: useGLTF('/models/pump-triposr.glb')"
