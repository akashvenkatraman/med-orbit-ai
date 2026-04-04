import requests
import json

def test_chat():
    url = "http://localhost:8000/ai/chat"
    payload = {
        "messages": [
            {"role": "user", "content": "What are the common symptoms of diabetic retinopathy?"}
        ],
        "role": "patient"
    }
    headers = {"Content-Type": "application/json"}

    try:
        response = requests.post(url, json=payload, headers=headers)
        print(f"Status Code: {response.status_code}")
        print("Response:")
        print(json.dumps(response.json(), indent=2))
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_chat()
