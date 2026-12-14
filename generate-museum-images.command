
#!/bin/bash

# ========================================
# Museum of World insects
# HEIC → JPG 자동 변환 및 이미지 목록 생성
# ========================================

# 현재 스크립트가 있는 폴더를 프로젝트 루트로 설정
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

SOURCE_DIR="$ROOT_DIR/파일/Museum of World insects"
WEB_DIR="$SOURCE_DIR/web"
JSON_FILE="$SOURCE_DIR/images.json"

echo "Museum of World insects 이미지 변환 시작"

# 원본 폴더 확인
if [ ! -d "$SOURCE_DIR" ]; then
    echo "오류: 원본 이미지 폴더를 찾을 수 없습니다."
    echo "$SOURCE_DIR"
    read -p "Enter를 누르면 종료합니다."
    exit 1
fi

# 웹용 이미지 폴더 생성
mkdir -p "$WEB_DIR"

# HEIC 및 HEIF 파일 자동 탐색 및 변환
find "$SOURCE_DIR" -maxdepth 1 -type f \
    \( -iname "*.heic" -o -iname "*.heif" \) -print0 |
while IFS= read -r -d '' FILE; do

    FILENAME="$(basename "$FILE")"
    BASENAME="${FILENAME%.*}"
    OUTPUT="$WEB_DIR/$BASENAME.jpg"

    echo "변환 중: $FILENAME"

    sips -s format jpeg \
         -s formatOptions 85 \
         "$FILE" \
         --out "$OUTPUT" >/dev/null

done

# 웹용 이미지 목록 JSON 생성
python3 - "$WEB_DIR" "$JSON_FILE" <<'PY'
import os
import sys
import json
import re

web_dir = sys.argv[1]
json_file = sys.argv[2]

def natural_sort_key(value):
    return [
        int(part) if part.isdigit() else part.lower()
        for part in re.split(r'(\d+)', value)
    ]

files = [
    filename
    for filename in os.listdir(web_dir)
    if filename.lower().endswith(('.jpg', '.jpeg'))
]

files.sort(key=natural_sort_key)

data = {
    "images": [
        {
            "filename": filename,
            "title": os.path.splitext(filename)[0]
        }
        for filename in files
    ]
}

with open(json_file, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"\n총 {len(files)}개의 이미지 목록 생성 완료")
PY

echo ""
echo "변환이 완료되었습니다."
echo "원본 HEIC 파일은 그대로 보존됩니다."

read -p "Enter를 누르면 종료합니다."
