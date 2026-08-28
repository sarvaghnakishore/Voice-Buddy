import asyncio
import websockets
import json

async def test_ws():
    print("Attempting to connect to ws://127.0.0.1:8000/api/v1/audio/ws/transcribe...")
    try:
        async with websockets.connect("ws://127.0.0.1:8000/api/v1/audio/ws/transcribe") as websocket:
            print("Successfully connected!")
            
            # Send an empty bytes message to trigger the mock response
            await websocket.send(json.dumps({"bytes": [0, 0, 0, 0] * 4000})) 
            
            response = await websocket.recv()
            print("Received from server:", response)
            
            await websocket.send(json.dumps({"text": "end"}))
            print("End response:", await websocket.recv())
            
    except Exception as e:
        print("WebSocket Connection Failed:", type(e).__name__, str(e))

if __name__ == "__main__":
    asyncio.run(test_ws())
