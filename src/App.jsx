import { useMemo, useState } from "react";
import { DndContext, DragOverlay, closestCorners, useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { nanoid } from "nanoid";

const columnConfig = [
  {
    id: "todo",
    title: "To Do",
    accent: "from-indigo-500/20 via-indigo-500/10 to-transparent",
    ring: "ring-indigo-500/40",
  },
  {
    id: "inprogress",
    title: "In Progress",
    accent: "from-violet-500/20 via-violet-500/10 to-transparent",
    ring: "ring-violet-500/40",
  },
  {
    id: "review",
    title: "Review",
    accent: "from-fuchsia-500/20 via-fuchsia-500/10 to-transparent",
    ring: "ring-fuchsia-500/40",
  },
  {
    id: "done",
    title: "Done",
    accent: "from-emerald-500/20 via-emerald-500/10 to-transparent",
    ring: "ring-emerald-500/40",
  },
];

const priorityStyles = {
  High: "border-rose-500/60 bg-rose-500/20 text-rose-200",
  Medium: "border-amber-500/60 bg-amber-500/20 text-amber-200",
  Low: "border-sky-500/60 bg-sky-500/20 text-sky-200",
};

const initialTasks = {
  "task-1": {
    id: "task-1",
    title: "Launch hero redesign",
    description: "Create a bold hero layout with violet gradients and crisp typography.",
    priority: "High",
  },
  "task-2": {
    id: "task-2",
    title: "Client kickoff call",
    description: "Confirm deliverables, timeline, and milestone check-ins.",
    priority: "Medium",
  },
  "task-3": {
    id: "task-3",
    title: "QA animation polish",
    description: "Review micro-interactions and smooth drag feedback.",
    priority: "Low",
  },
  "task-4": {
    id: "task-4",
    title: "Deploy preview build",
    description: "Ship the demo to staging and share with the team.",
    priority: "Medium",
  },
};

const initialColumns = {
  todo: ["task-1", "task-2"],
  inprogress: ["task-3"],
  review: [],
  done: ["task-4"],
};

const getContainerForItem = (columns, id) => {
  if (columns[id]) return id;
  return Object.keys(columns).find((key) => columns[key].includes(id));
};

const TaskCard = ({ task, onEdit, onDelete, listeners, attributes, isDragging, setNodeRef, transform, transition }) => {
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border border-white/10 bg-surface-light/70 p-4 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-glow ${
        isDragging ? "opacity-60" : "opacity-100"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-white">{task.title}</h4>
          <p className="text-xs text-slate-300/80">{task.description}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${priorityStyles[task.priority]}`}>
            {task.priority}
          </span>
          <div className="flex gap-2 text-xs text-slate-400">
            <button
              onClick={onEdit}
              className="rounded-full border border-white/10 px-2 py-1 transition hover:border-accent/60 hover:text-white"
            >
              Edit
            </button>
            <button
              onClick={onDelete}
              className="rounded-full border border-white/10 px-2 py-1 transition hover:border-rose-400/60 hover:text-rose-200"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
      <button
        className="mt-4 w-full cursor-grab rounded-xl border border-white/10 bg-midnight/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-accent/50"
        {...attributes}
        {...listeners}
      >
        Drag Task
      </button>
    </article>
  );
};

const SortableTask = ({ task, onEdit, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  return (
    <TaskCard
      task={task}
      onEdit={onEdit}
      onDelete={onDelete}
      attributes={attributes}
      listeners={listeners}
      setNodeRef={setNodeRef}
      transform={transform}
      transition={transition}
      isDragging={isDragging}
    />
  );
};

const Column = ({ column, tasks, taskIds, onAdd, onEdit, onDelete }) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <section
      className={`rounded-3xl border border-white/10 bg-surface/80 p-4 shadow-xl backdrop-blur ring-1 ${column.ring} ${
        isOver ? "ring-2 ring-accent/60" : ""
      }`}
    >
      <div className={`rounded-2xl bg-gradient-to-br ${column.accent} p-4`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">{column.title}</h3>
            <p className="text-xs text-slate-400">{tasks.length} tasks</p>
          </div>
          <button
            onClick={onAdd}
            className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-accent/60"
          >
            Add
          </button>
        </div>
      </div>

      <div ref={setNodeRef} className="mt-4 space-y-4">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableTask key={task.id} task={task} onEdit={() => onEdit(task)} onDelete={() => onDelete(task.id)} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 bg-midnight/40 px-4 py-6 text-center text-xs text-slate-400">
            Drop tasks here
          </div>
        )}
      </div>
    </section>
  );
};

const Modal = ({ open, onClose, onSubmit, formState, setFormState }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">{formState.mode === "edit" ? "Edit task" : "Add a new task"}</h3>
          <button
            onClick={onClose}
            className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 transition hover:border-white/40"
          >
            Close
          </button>
        </div>
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">Title</label>
            <input
              required
              value={formState.title}
              onChange={(event) => setFormState((prev) => ({ ...prev, title: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-white/10 bg-midnight/60 px-4 py-2 text-sm text-white outline-none transition focus:border-accent/60"
              placeholder="Describe the task"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</label>
            <textarea
              required
              rows={3}
              value={formState.description}
              onChange={(event) => setFormState((prev) => ({ ...prev, description: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-white/10 bg-midnight/60 px-4 py-2 text-sm text-white outline-none transition focus:border-accent/60"
              placeholder="Add helpful context"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">Priority</label>
              <select
                value={formState.priority}
                onChange={(event) => setFormState((prev) => ({ ...prev, priority: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-midnight/60 px-4 py-2 text-sm text-white outline-none transition focus:border-accent/60"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">Column</label>
              <select
                value={formState.status}
                onChange={(event) => setFormState((prev) => ({ ...prev, status: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-midnight/60 px-4 py-2 text-sm text-white outline-none transition focus:border-accent/60"
              >
                {columnConfig.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-accent to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:opacity-90"
          >
            {formState.mode === "edit" ? "Save changes" : "Create task"}
          </button>
        </form>
      </div>
    </div>
  );
};

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [columns, setColumns] = useState(initialColumns);
  const [activeId, setActiveId] = useState(null);
  const [modalState, setModalState] = useState({
    open: false,
    mode: "add",
    status: "todo",
    title: "",
    description: "",
    priority: "Medium",
    taskId: null,
  });

  const columnTasks = useMemo(() => {
    const mapped = {};
    Object.keys(columns).forEach((key) => {
      mapped[key] = columns[key].map((id) => tasks[id]).filter(Boolean);
    });
    return mapped;
  }, [columns, tasks]);

  const openModal = (mode, status, task) => {
    setModalState({
      open: true,
      mode,
      status,
      title: task?.title || "",
      description: task?.description || "",
      priority: task?.priority || "Medium",
      taskId: task?.id || null,
    });
  };

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, open: false }));
  };

  const handleSubmit = () => {
    if (modalState.mode === "add") {
      const id = `task-${nanoid(6)}`;
      setTasks((prev) => ({
        ...prev,
        [id]: {
          id,
          title: modalState.title,
          description: modalState.description,
          priority: modalState.priority,
        },
      }));
      setColumns((prev) => ({
        ...prev,
        [modalState.status]: [...prev[modalState.status], id],
      }));
    }

    if (modalState.mode === "edit" && modalState.taskId) {
      setTasks((prev) => ({
        ...prev,
        [modalState.taskId]: {
          ...prev[modalState.taskId],
          title: modalState.title,
          description: modalState.description,
          priority: modalState.priority,
        },
      }));

      setColumns((prev) => {
        const currentColumn = getContainerForItem(prev, modalState.taskId);
        if (!currentColumn) return prev;
        if (currentColumn === modalState.status) return prev;
        return {
          ...prev,
          [currentColumn]: prev[currentColumn].filter((id) => id !== modalState.taskId),
          [modalState.status]: [...prev[modalState.status], modalState.taskId],
        };
      });
    }

    closeModal();
  };

  const handleDelete = (taskId) => {
    setTasks((prev) => {
      const updated = { ...prev };
      delete updated[taskId];
      return updated;
    });
    setColumns((prev) => {
      const updated = {};
      Object.keys(prev).forEach((key) => {
        updated[key] = prev[key].filter((id) => id !== taskId);
      });
      return updated;
    });
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeContainer = getContainerForItem(columns, active.id);
    const overContainer = getContainerForItem(columns, over.id);

    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    setColumns((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const activeIndex = activeItems.indexOf(active.id);
      const newIndex = overItems.indexOf(over.id);
      const nextIndex = newIndex === -1 ? overItems.length : newIndex;
      return {
        ...prev,
        [activeContainer]: prev[activeContainer].filter((id) => id !== active.id),
        [overContainer]: [...overItems.slice(0, nextIndex), active.id, ...overItems.slice(nextIndex)],
      };
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const activeContainer = getContainerForItem(columns, active.id);
    const overContainer = getContainerForItem(columns, over.id);

    if (!activeContainer || !overContainer) return;

    if (activeContainer === overContainer) {
      const activeIndex = columns[activeContainer].indexOf(active.id);
      const overIndex = columns[overContainer].indexOf(over.id);
      if (activeIndex !== overIndex) {
        setColumns((prev) => ({
          ...prev,
          [overContainer]: arrayMove(prev[overContainer], activeIndex, overIndex),
        }));
      }
    }
  };

  return (
    <div className="min-h-screen bg-midnight text-white">
      <header className="border-b border-white/10 bg-surface/80 px-6 py-5 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-accent-soft">Clawb Agency Demo</p>
            <h1 className="text-2xl font-semibold">NovaFlow Kanban Board</h1>
          </div>
          <div className="rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent-soft">
            Built by Clawb Agency
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Task Command Center</h2>
            <p className="text-sm text-slate-400">Drag cards between stages, keep priorities sharp, and stay on track.</p>
          </div>
          <button
            onClick={() => openModal("add", "todo")}
            className="rounded-full bg-gradient-to-r from-accent to-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:opacity-90"
          >
            + New Task
          </button>
        </div>

        <DndContext collisionDetection={closestCorners} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
          <div className="grid gap-6 lg:grid-cols-4">
            {columnConfig.map((column) => (
              <Column
                key={column.id}
                column={column}
                tasks={columnTasks[column.id]}
                taskIds={columns[column.id]}
                onAdd={() => openModal("add", column.id)}
                onEdit={(task) => openModal("edit", column.id, task)}
                onDelete={handleDelete}
              />
            ))}
          </div>
          <DragOverlay>
            {activeId ? (
              <TaskCard
                task={tasks[activeId]}
                onEdit={() => {}}
                onDelete={() => {}}
                attributes={{}}
                listeners={{}}
                setNodeRef={() => {}}
                transform={null}
                transition={null}
                isDragging
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      <Modal open={modalState.open} onClose={closeModal} onSubmit={handleSubmit} formState={modalState} setFormState={setModalState} />

      <footer className="border-t border-white/10 bg-surface/80 px-6 py-6 text-center text-xs text-slate-400">
        Built by Clawb Agency · Elevating digital products with precision and style.
      </footer>
    </div>
  );
}

export default App;

