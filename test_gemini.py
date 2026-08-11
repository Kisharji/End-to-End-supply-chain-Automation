import urllib.request
import urllib.error
import json
import os

def get_env():
    env_vars = {}
    try:
        with open('.env', 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#'):
                    key, value = line.split('=', 1)
                    env_vars[key] = value.strip('"').strip("'")
    except Exception as e:
        pass
    return env_vars

env_vars = get_env()
API_KEY = env_vars.get("GEMINI_API_KEY", "")

models_to_test = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.6-flash"]
for model in models_to_test:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}"
    headers = {'Content-Type': 'application/json'}
    data = {
        "contents": [{"parts":[{"text": "Hello."}]}]
    }
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')

    try:
        with urllib.request.urlopen(req) as response:
            print(f"[{model}] Success: {response.getcode()}")
            break
    except urllib.error.HTTPError as e:
        print(f"[{model}] HTTP Error: {e.code} - {json.loads(e.read().decode('utf-8')).get('error', {}).get('message', '')}")
    except Exception as e:
        print(f"[{model}] Error: {e}")
