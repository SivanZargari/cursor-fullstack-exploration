from typing import Dict, List
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Todo API")

# In development, allow the Vite dev server to call us.
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple in-memory "database"
todos: Dict[str, Dict] = {}


class TodoCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)


class TodoOut(BaseModel):
    id: str
    title: str
    completed: bool = False


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/todos", response_model=List[TodoOut])
def list_todos():
    return list(todos.values())


@app.post("/todos", response_model=TodoOut, status_code=201)
def add_todo(payload: TodoCreate):
    todo_id = str(uuid4())
    todo = {"id": todo_id, "title": payload.title, "completed": False}
    todos[todo_id] = todo
    return todo


@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: str):
    if todo_id not in todos:
        raise HTTPException(status_code=404, detail="Todo not found")
    del todos[todo_id]
    return None


@app.delete("/todos", status_code=204)
def clear_todos():
    todos.clear()
    return None
