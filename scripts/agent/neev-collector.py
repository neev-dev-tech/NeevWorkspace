import requests
import time
import json
import random
from datetime import datetime

# CONFIGURATION
API_URL = "http://localhost:3000/api/collector" # Adjust port if needed
API_KEY = "simulated-api-key-123"

SOURCES = ["firewall-01", "auth-server-02", "database-primary"]
EVENTS = [
    "Failed login attempt from IP 192.168.1.5",
    "Port scan detected from external IP",
    "User 'admin' changed password",
    "Database backup completed successfully",
    "Policy violation: unauthorized software detected"
]

def send_event():
    source = random.choice(SOURCES)
    content = random.choice(EVENTS)
    timestamp = datetime.now().isoformat()
    
    payload = {
        "source": source,
        "dataType": "security-log",
        "content": content,
        "timestamp": timestamp
    }
    
    print(f"[*] Sending event from {source}...")
    
    try:
        response = requests.post(
            API_URL, 
            json=payload,
            headers={"x-api-key": API_KEY, "Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            print(f"    [+] Success: {response.json()}")
        else:
            print(f"    [-] Failed: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"    [!] Connection Error: {e}")

if __name__ == "__main__":
    print("--- Neev Collector Agent (Simulation) ---")
    print(f"Target: {API_URL}")
    print("Press Ctrl+C to stop")
    
    # Check if we should loop or run once. 
    # For demo script execution, we'll just run a few times then exit.
    for _ in range(5):
        send_event()
        time.sleep(1)
        
    print("--- Simulation Complete ---")
