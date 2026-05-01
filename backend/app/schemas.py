from pydantic import BaseModel


class TaskCreate(BaseModel):
  user_id: str
  title: str
  time: str = ""


class TaskUpdate(BaseModel):
  title: str | None = None
  time: str | None = None
  completed: bool | None = None


class VoiceCommandIn(BaseModel):
  text: str


class GoalClaimIn(BaseModel):
  user_id: str


class GoalSetIn(BaseModel):
  user_id: str
  goal_days: int = 21
