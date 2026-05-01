import os
import warnings

db = None

try:
    from firebase_admin import credentials, firestore, initialize_app

    cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH", "./service-account.json")
    if os.path.exists(cred_path):
        _app = initialize_app(credentials.Certificate(cred_path))
        db = firestore.client(_app)
    else:
        warnings.warn(
            f"[Habivox] Firebase service account not found at '{cred_path}'. "
            "DB operations will be unavailable. Add your service-account.json to enable Firebase.",
            RuntimeWarning,
        )
except Exception as e:
    warnings.warn(f"[Habivox] Firebase init failed: {e}", RuntimeWarning)

