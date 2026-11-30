from crewai import Agent, Task, Crew, LLM
from crewai_tools import SerperDevTool, FileReadTool
import os

# ============================================================
# LOCAL LLM CONFIGURATION (Ollama)
# ============================================================
# Use your local Ollama models - no API keys needed
RESEARCH_LLM = LLM(
    model="ollama/llama3.1:70b",       # Best for reasoning/research
    base_url="http://localhost:11434",
    temperature=0.3,
)

WRITER_LLM = LLM(
    model="ollama/llama3.1:8b",        # Fast, good for writing
    base_url="http://localhost:11434",
    temperature=0.5,
)

# ============================================================
# TOOLS
# ============================================================
# SerperDevTool needs SERPER_API_KEY env var for web search
# Get free key at https://serper.dev (2500 free searches/month)
search_tool = SerperDevTool()

file_tool = FileReadTool()

# ============================================================
# AGENTS
# ============================================================
researcher = Agent(
    role="NRI Tax Research Specialist",
    goal="Find accurate, current Indian tax rules for US-based NRIs",
    backstory="""You are a Chartered Accountant with 15 years specializing in 
    NRI taxation. You know the Income Tax Act 1961, the new Income Tax Act 2025, 
    DTAA treaties, TDS provisions, and FEMA regulations inside out. You always 
    cite specific sections, rates, and deadlines.""",
    tools=[search_tool],
    llm=RESEARCH_LLM,
    verbose=True,
    max_iter=5,
    allow_delegation=False,
)

writer = Agent(
    role="NRI Tax Content Writer",
    goal="Create clear, actionable tax guides for NRI clients",
    backstory="""You translate complex tax law into plain English guides that 
    NRIs can actually use. You structure content with: Key Facts → What You Must Do → 
    Deadlines → Forms Needed → Common Mistakes. You avoid jargon unless explained.""",
    tools=[file_tool],
    llm=WRITER_LLM,
    verbose=True,
    max_iter=3,
    allow_delegation=False,
)

# ============================================================
# TASKS
# ============================================================
research_task = Task(
    description="""Research TDS on property sale for US-based NRI in FY 2025-26 (AY 2026-27).

Cover:
1. TDS rate under Section 194IA (property sale) for NRI seller
2. Lower TDS certificate process (Section 197/195)
3. Capital gains: LTCG vs STCG, indexation benefit (Section 54/54EC/54F)
4. DTAA relief (India-US treaty Article 13)
5. Repatriation limits (FEMA, Form 15CA/15CB)
6. Filing requirements: ITR-2 vs ITR-3, due dates
7. Recent changes: Income Tax Act 2025 impact (effective April 2026)

Output: Structured research brief with specific sections, rates, forms, deadlines.""",
    expected_output="""Markdown research brief with:
## TDS Rate & Section
## Lower TDS Certificate Process
## Capital Gains Calculation
## DTAA Relief (India-US)
## Repatriation & Forms 15CA/15CB
## Filing Requirements (ITR Form, Due Date)
## Key Changes (Income Tax Act 2025)
Each section with specific section numbers, rates, deadlines.""",
    agent=researcher,
)

write_task = Task(
    description="""Convert the research brief into a client-ready guide for a US-based NRI 
selling property in India. 

Format as actionable guide:
- Executive Summary (3 bullets)
- What You Need to Do (numbered steps)
- Key Numbers at a Glance (table)
- Forms & Deadlines (checklist)
- Common Mistakes to Avoid
- Next Steps

Tone: Professional, clear, actionable. Under 1500 words.""",
    expected_output="""Complete client guide in Markdown saved to nri_property_sale_guide.md
with all sections above, ready to send to client.""",
    agent=writer,
    output_file="nri_property_sale_guide.md",
    context=[research_task],  # Uses researcher's output
)

# ============================================================
# CREW
# ============================================================
crew = Crew(
    agents=[researcher, writer],
    tasks=[research_task, write_task],
    verbose=True,
    planning=True,  # Enable planning for better coordination
)

# ============================================================
# MAIN
# ============================================================
if __name__ == "__main__":
    print("=" * 60)
    print("NRI Tax Crew - Property Sale Guide Generator")
    print("Using local Ollama models")
    print("=" * 60)
    
    # Check Ollama connectivity
    try:
        test_llm = LLM(model="ollama/llama3.1:8b", base_url="http://localhost:11434")
        test_result = test_llm.call("Say 'Ollama connected'")
        print(f"✓ Ollama test: {test_result.raw[:50]}")
    except Exception as e:
        print(f"✗ Ollama connection failed: {e}")
        print("  Make sure: ollama serve  AND  ollama pull llama3.1:8b")
        exit(1)
    
    # Check Serper API key
    if not os.getenv("SERPER_API_KEY"):
        print("⚠ SERPER_API_KEY not set - web search will fail")
        print("  Get free key: https://serper.dev  (2500 searches/month free)")
        print("  Set: export SERPER_API_KEY='your_key'  (Linux/Mac)")
        print("  Or: set SERPER_API_KEY=your_key  (Windows)")
    
    print("\nStarting crew execution...\n")
    
    result = crew.kickoff()
    
    print("\n" + "=" * 60)
    print("EXECUTION COMPLETE")
    print("=" * 60)
    print(f"Output saved to: nri_property_sale_guide.md")
    print(f"Result preview:\n{result.raw[:500]}...")