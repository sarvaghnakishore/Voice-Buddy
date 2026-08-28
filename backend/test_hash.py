import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from services.auth import get_password_hash
try:
    print("Hashing:", "password123")
    print(get_password_hash("password123"))
except Exception as e:
    print("ERROR:", str(e))
