const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function parseVoiceCommand(text: string) {
  const res = await fetch(`${API_URL}/voice-command`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  if (!res.ok) {
    throw new Error("Unable to parse voice command");
  }
  return res.json();
}
