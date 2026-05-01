import os
from datetime import datetime

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.firebase_client import db
from app.schemas import GoalClaimIn, GoalSetIn, TaskCreate, TaskUpdate, VoiceCommandIn
from app.services.ollama_service import parse_command

load_dotenv()

app = FastAPI(title="Habivox AI API", version="1.0.0")
app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)


def _require_db():
  """Raise 503 if Firebase is not configured."""
  if db is None:
    raise HTTPException(
      status_code=503,
      detail="Firebase is not configured. Add service-account.json and set FIREBASE_CREDENTIALS_PATH in .env",
    )


@app.get("/health")
async def health():
  return {"ok": True, "firebase": db is not None}


@app.post("/tasks")
async def create_task(payload: TaskCreate):
  _require_db()
  ref = db.collection("users").document(payload.user_id).collection("tasks").document()
  data = {"title": payload.title, "time": payload.time, "completed": False}
  ref.set(data)
  return {"id": ref.id, **data}


@app.get("/tasks")
async def get_tasks(user_id: str):
  _require_db()
  docs = db.collection("users").document(user_id).collection("tasks").stream()
  return [{"id": d.id, **d.to_dict()} for d in docs]


@app.put("/tasks/{task_id}")
async def update_task(task_id: str, user_id: str, payload: TaskUpdate):
  _require_db()
  ref = db.collection("users").document(user_id).collection("tasks").document(task_id)
  if not ref.get().exists:
    raise HTTPException(status_code=404, detail="Task not found")
  updates = payload.model_dump(exclude_none=True)
  ref.update(updates)
  return {"id": task_id, **ref.get().to_dict()}


@app.delete("/tasks/{task_id}")
async def delete_task(task_id: str, user_id: str):
  _require_db()
  ref = db.collection("users").document(user_id).collection("tasks").document(task_id)
  ref.delete()
  return {"ok": True}


@app.get("/goal")
async def get_goal(user_id: str):
  _require_db()
  ref = db.collection("goals").document(user_id)
  snap = ref.get()
  if not snap.exists:
    return {"goal_days": 21, "current_day": 0, "last_claim_date": ""}
  return snap.to_dict()


@app.post("/goal")
async def set_goal(payload: GoalSetIn):
  _require_db()
  data = {"goal_days": payload.goal_days, "current_day": 0, "last_claim_date": ""}
  db.collection("goals").document(payload.user_id).set(data)
  return data


@app.post("/claim-coin")
async def claim_coin(payload: GoalClaimIn):
  _require_db()
  ref = db.collection("goals").document(payload.user_id)
  snap = ref.get()
  data = snap.to_dict() if snap.exists else {"goal_days": 21, "current_day": 0, "last_claim_date": ""}
  today = datetime.utcnow().strftime("%Y-%m-%d")
  if data.get("last_claim_date") == today:
    raise HTTPException(status_code=400, detail="Coin already claimed today")
  data["current_day"] = int(data.get("current_day", 0)) + 1
  data["last_claim_date"] = today
  ref.set(data)
  return data


@app.post("/voice-command")
async def voice_command(payload: VoiceCommandIn):
  if os.getenv("OLLAMA_URL"):
    parsed = await parse_command(payload.text)
    return parsed
  text = payload.text.lower()
  if "add task" in text:
    return {"action": "add_task", "task": payload.text.replace("Add task:", "").strip(), "time": ""}
  if "start focus" in text:
    return {"action": "start_focus", "minutes": 30}
  return {"action": "unknown"}

