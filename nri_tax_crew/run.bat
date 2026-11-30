@echo off
echo ============================================
echo NRI Tax Crew - Local Ollama Setup
echo ============================================

echo.
echo Checking Ollama...
ollama list | findstr /R "llama3.1:70b llama3.1:8b" >nul
if %errorlevel% neq 0 (
    echo WARNING: Recommended models not found
    echo Pull them with:
    echo   ollama pull llama3.1:8b
    echo   ollama pull llama3.1:70b
    echo.
)

echo.
echo Checking Python environment...
python -c "import crewai; print('crewai:', crewai.__version__)" 2>nul
if %errorlevel% neq 0 (
    echo Installing dependencies...
    pip install -r requirements.txt
)

echo.
echo Checking SERPER_API_KEY...
if "%SERPER_API_KEY%"=="" (
    echo WARNING: SERPER_API_KEY not set in environment
    echo Get free key at https://serper.dev (2500 searches/month)
    echo Set it: set SERPER_API_KEY=your_key_here
    echo.
)

echo.
echo Starting crew...
python main.py

echo.
echo Done. Check nri_property_sale_guide.md for output.
pause