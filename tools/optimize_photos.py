"""갤러리 사진을 모바일에 맞게 줄이고 압축합니다.

사용법:
  python tools/optimize_photos.py

- assets/img/gallery/*.jpg 를 대상으로 합니다.
- 긴 변이 1440px를 넘으면 비율을 유지하며 축소합니다.
- JPEG 품질 82로 다시 저장합니다.
- 원본을 덮어쓰므로, 먼저 백업해 두는 것을 권장합니다.
"""
from pathlib import Path
from PIL import Image

GALLERY = Path("assets/img/gallery")
FOOTER = Path("assets/img/IMGM1322.JPG")
MAX_LONG_EDGE = 1080
QUALITY = 75

def optimize(path: Path) -> None:
    with Image.open(path) as image:
        image = image.convert("RGB")
        long_edge = max(image.size)
        if long_edge > MAX_LONG_EDGE:
            scale = MAX_LONG_EDGE / long_edge
            image = image.resize(
                (round(image.width * scale), round(image.height * scale)),
                Image.LANCZOS,
            )
        image.save(path, "JPEG", quality=QUALITY, optimize=True, progressive=True)
        print(f"{path.name}: {image.size[0]}x{image.size[1]}")


def main() -> None:
    paths = sorted(list(GALLERY.glob("*.jpg")) + list(GALLERY.glob("*.JPG")))
    for path in paths:
        optimize(path)
    if FOOTER.exists():
        optimize(FOOTER)

if __name__ == "__main__":
    main()