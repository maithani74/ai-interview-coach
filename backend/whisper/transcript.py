import sys
import whisper
import json
import io

# Force UTF-8 output on Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

audio_path = sys.argv[1]

model = whisper.load_model("base")
result = model.transcribe(audio_path)

# Print JSON-safe UTF-8 output
print(json.dumps({"text": result["text"]}, ensure_ascii=False))
