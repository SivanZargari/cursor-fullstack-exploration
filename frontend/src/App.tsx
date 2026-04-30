import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export default function App() {
  const apiBase = useMemo(() => {
    const v = import.meta.env.VITE_API_BASE as string | undefined;
    return v ?? "http://localhost:8000";
  }, []);

  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function refreshTodos() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${apiBase}/todos`);
      if (!res.ok) {
        throw new Error(`Failed to load todos (${res.status})`);
      }
      const data: Todo[] = await res.json();
      setTodos(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addTodo(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${apiBase}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Failed to add todo (${res.status}) ${text}`.trim());
      }

      setTitle("");
      await refreshTodos();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function deleteTodo(id: string) {
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${apiBase}/todos/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error(`Failed to delete todo (${res.status})`);
      }

      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function clearAllTodos() {
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${apiBase}/todos`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error(`Failed to clear todos (${res.status})`);
      }

      setTodos([]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-xl p-6">
        <h1 className="text-2xl font-bold text-slate-900">Todo App</h1>
        <p className="mt-1 text-sm text-slate-600">FastAPI + React + Tailwind</p>

        <form onSubmit={addTodo} className="mt-6 flex gap-2">
          <input
            className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter a todo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              if (loading) return;
              if (!todos.length) return;
              const ok = window.confirm("Clear all todos?");
              if (!ok) return;
              void clearAllTodos();
            }}
            disabled={loading || todos.length === 0}
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear All
          </button>
        </form>

        {errorMsg ? (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMsg}
          </div>
        ) : null}

        <div className="mt-6">
          {loading && todos.length === 0 ? (
            <div className="text-slate-600">Loading...</div>
          ) : null}

          {todos.length === 0 && !loading ? (
            <div className="text-slate-600">No todos yet.</div>
          ) : null}

          <div className="space-y-3">
            {todos.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
              >
                <span className="break-words text-slate-900">{t.title}</span>
                <button
                  type="button"
                  onClick={() => deleteTodo(t.id)}
                  disabled={loading}
                  className="rounded-md bg-slate-900 px-3 py-1 text-sm text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

