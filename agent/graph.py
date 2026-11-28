from dotenv import load_dotenv
from langchain_core.globals import set_verbose, set_debug
from langchain_groq.chat_models import ChatGroq
from langgraph.constants import END
from langgraph.graph import StateGraph
from langgraph.prebuilt import create_react_agent

from agent.prompts import *
from agent.states import *
from agent.tools import write_file, read_file, get_current_directory, list_files, set_project_root, PROJECT_ROOT

_ = load_dotenv()

set_debug(True)
set_verbose(True)

llm = ChatGroq(model="openai/gpt-oss-120b")


def planner_agent(state: dict) -> dict:
    """Converts user prompt into a structured Plan and sets up dedicated project directory."""
    user_prompt = state["user_prompt"]
    resp = llm.with_structured_output(Plan).invoke(
        planner_prompt(user_prompt)
    )
    if resp is None:
        raise ValueError("Planner did not return a valid response.")
    
    set_project_root(resp.name)
    print(f"\n[INFO] Created dedicated project directory: {PROJECT_ROOT.resolve()}")
    return {"plan": resp}


def architect_agent(state: dict) -> dict:
    """Creates TaskPlan from Plan."""
    plan: Plan = state["plan"]
    resp = llm.with_structured_output(TaskPlan).invoke(
        architect_prompt(plan=plan.model_dump_json())
    )
    if resp is None:
        raise ValueError("Planner did not return a valid response.")

    resp.plan = plan
    print(resp.model_dump_json())
    return {"task_plan": resp}


def coder_agent(state: dict) -> dict:
    """LangGraph coder agent generating code per task step."""
    coder_state: CoderState = state.get("coder_state")
    if coder_state is None:
        coder_state = CoderState(task_plan=state["task_plan"], current_step_idx=0)

    steps = coder_state.task_plan.implementation_steps
    if coder_state.current_step_idx >= len(steps):
        return {"coder_state": coder_state, "status": "DONE"}

    current_task = steps[coder_state.current_step_idx]
    existing_content = read_file.invoke({"path": current_task.filepath})

    # Include all other generated files in context so IDs and contracts match perfectly
    other_files_context = ""
    if hasattr(coder_state.task_plan, "plan") and coder_state.task_plan.plan:
        for file_obj in coder_state.task_plan.plan.files:
            if file_obj.path != current_task.filepath:
                content = read_file.invoke({"path": file_obj.path})
                if content.strip():
                    other_files_context += f"\n--- Content of `{file_obj.path}` ---\n{content}\n"

    system_prompt = coder_system_prompt()
    user_prompt = (
        f"You are implementing file: `{current_task.filepath}`.\n"
        f"Task Description: {current_task.task_description}\n\n"
        f"Existing Content for `{current_task.filepath}`:\n{existing_content if existing_content else '(empty file)'}\n\n"
        f"Context from Other Project Files:\n{other_files_context if other_files_context else '(none)'}\n\n"
        "CRITICAL REQUIREMENTS:\n"
        "- Match ALL HTML element IDs, attributes, class names, and method signatures EXACTLY as defined in existing project files.\n"
        "- Attach complete event listeners to all interactive buttons and inputs.\n"
        "- Provide the complete, bug-free, fully functional source code for this file.\n"
        "- Return ONLY the code inside standard markdown fences (e.g. ```html, ```css, or ```js)."
    )

    res = llm.invoke([
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt}
    ])

    content = str(res.content).strip()
    if "```" in content:
        parts = content.split("```")
        for part in parts:
            lines = part.strip().split("\n")
            if lines and lines[0].lower() in ["html", "css", "js", "javascript", "python", "json", "sql"]:
                content = "\n".join(lines[1:]).strip()
                break
            elif len(lines) > 1:
                content = part.strip()

    if content.startswith("```"):
        content = "\n".join(content.split("\n")[1:])
    if content.endswith("```"):
        content = "\n".join(content.split("\n")[:-1])

    write_file.invoke({"path": current_task.filepath, "content": content.strip()})

    coder_state.current_step_idx += 1
    return {"coder_state": coder_state}


graph = StateGraph(dict)

graph.add_node("planner", planner_agent)
graph.add_node("architect", architect_agent)
graph.add_node("coder", coder_agent)

graph.add_edge("planner", "architect")
graph.add_edge("architect", "coder")
graph.add_conditional_edges(
    "coder",
    lambda s: "END" if s.get("status") == "DONE" else "coder",
    {"END": END, "coder": "coder"}
)

graph.set_entry_point("planner")
agent = graph.compile()
if __name__ == "__main__":
    result = agent.invoke({"user_prompt": "Build a colourful modern todo app in html css and js"},
                          {"recursion_limit": 100})
    print("Final State:", result)
