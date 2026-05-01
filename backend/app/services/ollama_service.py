import json
import os
import httpx

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1")


async def parse_command(text: str) -> dict:
  prompt = f"""
You are a command parser. Return strict JSON.
Allowed actions: add_task, start_focus, unknown.
Input: "{text}"
For add_task output: {{"action":"add_task","task":"...","time":"HH:MM"}}
For start_focus output: {{"action":"start_focus","minutes":30}}
For unknown output: {{"action":"unknown"}}
"""
  async with httpx.AsyncClient(timeout=12.0) as client:
    response = await client.post(
      OLLAMA_URL,
      json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
    )
    response.raise_for_status()
    raw = response.json().get("response", "{}").strip()
    try:
      return json.loads(raw)
    except json.JSONDecodeError:
      return {"action": "unknown"}
