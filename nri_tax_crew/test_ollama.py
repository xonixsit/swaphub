#!/usr/bin/env python3
"""Quick test to verify Ollama + CrewAI setup works"""

from crewai import LLM

def test_ollama():
    print("Testing Ollama connection...")
    
    models_to_test = [
        "ollama/llama3.1:8b",
        "ollama/llama3.1:70b",
        "ollama/mistral:7b",
        "ollama/qwen2.5:14b",
    ]
    
    for model in models_to_test:
        try:
            llm = LLM(model=model, base_url="http://localhost:11434")
            result = llm.call("Reply with just: OK")
            print(f"  ✓ {model}: {result.raw.strip()[:30]}")
        except Exception as e:
            print(f"  ✗ {model}: {e}")
    
    print("\nTest complete.")

if __name__ == "__main__":
    test_ollama()