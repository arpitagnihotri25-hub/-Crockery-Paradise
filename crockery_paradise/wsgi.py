# import os
# from django.core.wsgi import get_wsgi_application

# os.environ.setdefault("DJANGO_SETTINGS_MODULE", "crockery_paradise.settings")
# application = get_wsgi_application()

import os
import shutil
from pathlib import Path

from django.core.wsgi import get_wsgi_application

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "crockery_paradise.settings"
)

BASE_DIR = Path(__file__).resolve().parent.parent

if os.environ.get("VERCEL"):
    source_db = BASE_DIR / "database" / "crockery_paradise.db"
    target_db = Path("/tmp/crockery_paradise.db")

    if not target_db.exists() and source_db.exists():
        shutil.copy2(source_db, target_db)

application = get_wsgi_application()