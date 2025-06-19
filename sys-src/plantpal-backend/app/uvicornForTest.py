
import os
from multiprocessing import Process
import uvicorn
import time
import traceback

def run_server():
    try:
        print("[Server] Starting FastAPI app…")
        os.environ["DB_DATABASE"] = 'plantpaldb'
        os.environ["DB_HOST"] = '10.124.124.2'
        os.environ["DB_PORT"] = '3306'
        os.environ["PYTHONPATH"] = '/code/app'
        os.environ["CORS_HOSTS"] = '["*"]'
        os.environ["DB_USER"] = 'root'
        os.environ["DB_PASS"] = 'AKISszf1rAzf!'
        from main import app
        uvicorn.run(app, port=8000, host='127.0.0.1')
    except Exception:
        traceback.print_exc()

if __name__ == '__main__':
    import multiprocessing
    multiprocessing.freeze_support()
    proc = Process(target=run_server)
    proc.start()
    time.sleep(15)
    proc.terminate()
    proc.join()