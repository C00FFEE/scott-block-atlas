#!/usr/bin/env python3
"""
为 Scott's Block Atlas 词包批量生成离线英文发音 MP3（基于 Microsoft Edge-TTS）。

快速运行（推荐已安装 uv 的 Mac）：
  uv run --with edge-tts python3 scripts/generate-audio.py

或使用标准 pip：
  pip install edge-tts
  python3 scripts/generate-audio.py
"""

import argparse
import asyncio
import json
from pathlib import Path

try:
    import edge_tts
except ImportError:
    raise SystemExit(
        "未检测到 edge-tts，请先运行:\n"
        "  uv run --with edge-tts python3 scripts/generate-audio.py\n"
        "或:\n"
        "  pip install edge-tts"
    )

ROOT_DIR = Path(__file__).resolve().parent.parent
PACKS_DIR = ROOT_DIR / "src" / "data" / "packs"
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"


def collect_words() -> list[dict]:
    words_by_id: dict[str, dict] = {}
    for json_file in sorted(PACKS_DIR.glob("*.json")):
        data = json.loads(json_file.read_text(encoding="utf-8"))
        for item in data.get("words", []):
            words_by_id[item["id"]] = item
    return list(words_by_id.values())


async def synthesize_one(
    sem: asyncio.Semaphore,
    word_item: dict,
    voice: str,
    force: bool,
) -> tuple[str, str]:
    word_id = word_item["id"]
    word_text = word_item["word"]
    out_file = AUDIO_OUT_DIR / f"{word_id}.mp3"

    if out_file.exists() and not force:
        return word_id, "skipped"

    async with sem:
        communicate = edge_tts.Communicate(word_text, voice=voice, rate="-5%")
        await communicate.save(str(out_file))
        return word_id, "generated"


async def main_async(voice: str, concurrency: int, force: bool) -> None:
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    words = collect_words()
    print(f"发现词条 {len(words)} 个，输出目录：{AUDIO_OUT_DIR}")

    sem = asyncio.Semaphore(concurrency)
    tasks = [synthesize_one(sem, w, voice, force) for w in words]

    generated = 0
    skipped = 0
    for coro in asyncio.as_completed(tasks):
        word_id, status = await coro
        if status == "generated":
            generated += 1
            if generated % 20 == 0:
                print(f"  已生成 {generated} 个音频...")
        else:
            skipped += 1

    print(f"完成！新生成 {generated} 个，跳过已存在 {skipped} 个。")


def main() -> None:
    parser = argparse.ArgumentParser(description="批量生成 Scott's Block Atlas 离线发音 MP3")
    parser.add_argument(
        "--voice",
        default="en-US-AnaNeural",
        help="Edge-TTS 语音角色（默认 en-US-AnaNeural，清晰自然）",
    )
    parser.add_argument("--concurrency", type=int, default=6, help="并发数（默认 6）")
    parser.add_argument("--force", action="store_true", help="覆盖已存在的 MP3 文件")
    args = parser.parse_args()

    asyncio.run(main_async(args.voice, args.concurrency, args.force))


if __name__ == "__main__":
    main()
