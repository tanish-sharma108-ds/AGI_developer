# Agentic_Dev

An autonomous multi-agent software engineering pipeline built with **LangGraph** and **Groq** (`ChatGroq` using `openai/gpt-oss-120b`). Given a natural-language prompt, it plans an application, breaks it down into ordered implementation tasks, and generates complete, working project files inside a dedicated folder under `generated_projects/`.

---

## Architecture

Coder Buddy models software generation as a three-stage **LangGraph** `StateGraph`:

```mermaid
flowchart LR
    __start__(["__start__"]) --> planner("planner")
    planner --> architect("architect")
    architect --> coder("coder")
    coder -.-> coder
    coder -. "END" .-> __end__(["__end__"])
```

![Coder Buddy Workflow Diagram](resources/coder_buddy_diagram.png)

1. **Planner (`planner_agent`)**
   - Converts the user prompt into a structured `Plan` (app name, description, tech stack, features, and file list).
   - Creates an isolated output directory at `generated_projects/<sanitized_app_name>/` via `set_project_root`.
2. **Architect (`architect_agent`)**
   - Breaks the `Plan` into an ordered `TaskPlan` of `ImplementationTask` steps.
   - Specifies exact file paths, symbol names, dependencies, and shared DOM/API contracts (such as matching HTML element IDs and script/stylesheet links).
3. **Coder (`coder_agent`)**
   - Iterates through each `ImplementationTask` in sequence.
   - Reads the current target file and all other generated files in the project so element IDs, imports, and function signatures stay consistent.
   - Writes the generated code safely within the project root using sandboxed path validation (`safe_path_for_project`).

---

## Features

- **Structured Multi-Agent Pipeline**: Separates high-level planning (`Plan`), task decomposition (`TaskPlan`), and step-by-step code generation (`CoderState`) using Pydantic schemas.
- **Cross-File Context Awareness**: Each coding step receives the contents of previously generated files to prevent mismatched selectors, IDs, or interfaces.
- **Sandboxed File Operations**: File reads and writes are restricted to `generated_projects/<project_slug>` via `safe_path_for_project`.
- **Interactive & CLI Modes**: Run interactively or pass `--prompt` and `--recursion-limit` (`-r`) flags for automated execution.

---

## Prerequisites

- **Python** `>= 3.11` (see `.python-version`)
- **Groq API Key** (for `ChatGroq`)
- **[uv](https://docs.astral.sh/uv/)** (recommended) or `pip`

---

## Setup & Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd AGI_DEv
   ```

2. **Install dependencies**

   Using `uv`:
   ```bash
   uv sync
   ```

   Or using `pip`:
   ```bash
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # macOS/Linux
   source .venv/bin/activate

   pip install -e .
   ```

3. **Configure environment variables**

   Copy `.sample_env` to `.env` and add your Groq API key:
   ```bash
   cp .sample_env .env
   ```
   ```env
   GROQ_API_KEY=<YOUR_API_KEY_HERE>
   ```
   > `.env` is listed in `.gitignore` so your API key is not tracked by Git.

---

## Usage

### Interactive Mode
```bash
uv run python main.py
```
You will be prompted to enter your project description:
```text
Enter your project prompt: Build a colourful modern todo app in html css and js
```

### Non-Interactive Mode
```bash
uv run python main.py --prompt "Build a weather dashboard web app" --recursion-limit 100
```

### CLI Options
| Flag | Default | Description |
| --- | --- | --- |
| `--prompt` | `None` | Project prompt provided non-interactively |
| `--recursion-limit`, `-r` | `100` | Maximum LangGraph recursion limit for processing |

Generated files are saved to `generated_projects/<project_name>/`.

---

## Output Screenshots

| Weather Dashboard | Modern Colorful Calculator |
| --- | --- |
| ![Weather Dashboard](resources/screenshots/weather_dashboard.png) | ![Modern Colorful Calculator](resources/screenshots/calculator.png) |

| Pomodoro Timer App | Portfolio Website |
| --- | --- |
| ![Pomodoro Timer App](resources/screenshots/pomodoro.png) | ![Portfolio Website](resources/screenshots/portfolio.png) |

---

## Project Structure

```text
AGI_DEv/
├── agent/
│   ├── __init__.py
│   ├── graph.py          # LangGraph StateGraph (planner -> architect -> coder loop)
│   ├── prompts.py        # System and task prompts for planner, architect, and coder
│   ├── states.py         # Pydantic models (File, Plan, ImplementationTask, TaskPlan, CoderState)
│   └── tools.py          # Sandboxed project root & file/command tools
├── generated_projects/   # Output directory for generated apps
│   ├── modern_colorful_calculator/
│   ├── pomodoro_timer_app/
│   ├── portfolio_website/
│   ├── scientificcalculator/
│   ├── simple_scientific_calculator/
│   └── weather_dashboard/
├── resources/
│   ├── coder_buddy_diagram.mmd
│   └── coder_buddy_diagram.png
├── main.py               # CLI entry point
├── pyproject.toml        # Project metadata & dependencies
├── .sample_env           # Environment variable template
└── LICENSE               # MIT License
```

---

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

