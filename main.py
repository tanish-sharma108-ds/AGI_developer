import argparse
import sys
import traceback

from agent.graph import agent

def main():
    parser = argparse.ArgumentParser(description="Run engineering project planner")
    parser.add_argument("--recursion-limit", "-r", type=int, default=100,
                        help="Recursion limit for processing (default: 100)")
    parser.add_argument("--prompt", type=str, help="Project prompt provided non-interactively.")
    args = parser.parse_args()

    try:
        if args.prompt:
            user_prompt = args.prompt
        else:
            user_prompt = input("Enter your project prompt: ")
        result = agent.invoke(
            {"user_prompt": user_prompt},
            {"recursion_limit": args.recursion_limit}
        )
        from agent.tools import PROJECT_ROOT
        print("\n[SUCCESS] Project generation complete!")
        print(f"[INFO] Dedicated project folder: {PROJECT_ROOT.resolve()}")
    except KeyboardInterrupt:
        print("\nOperation cancelled by user.")
        sys.exit(0)
    except Exception as e:
        traceback.print_exc()
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
