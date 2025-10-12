"""
Script to run the sentiment analysis API service.
This starts the FastAPI server that the Next.js app can call for enhanced sentiment analysis.
"""

import subprocess
import sys
import os

def main():
    print("Starting Sentiment Analysis API...")
    print("This will run the FastAPI server on http://localhost:8000")
    print("Press Ctrl+C to stop the server")
    
    # Change to the scripts directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    
    try:
        # Run the sentiment API
        subprocess.run([sys.executable, "sentiment_api.py"], check=True)
    except KeyboardInterrupt:
        print("\nAPI server stopped.")
    except subprocess.CalledProcessError as e:
        print(f"Error running API: {e}")
    except FileNotFoundError:
        print("Error: sentiment_api.py not found. Make sure you're in the correct directory.")

if __name__ == "__main__":
    main()
