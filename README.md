# RDX

RDX is a Python `aiohttp` web application with HTML, CSS, and JavaScript frontend assets. It uses JSON files for application state and includes Firebase-backed Google sign-in.

## Requirements

- Python 3.12 or newer
- Dependencies listed in `requirements.txt`
- The environment values documented in `.env.example`

## Run locally

```powershell
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

Set the required secrets in `.env` before using the admin or account-generation features. Replace any previously embedded admin passwords before a public deployment. Do not commit `.env`; the repository ignores it and local JSON state.

The server reads `HOST` and `PORT`. It defaults to `127.0.0.1:20000`. The admin panel is served at `/admin-panel`.

## Data and deployment

The app stores mutable JSON state under `RDX_DATA_DIR` when set, and otherwise beside `app.py`. Account-generation state also honors `DATA_DIR`. Configure both to the same persistent disk mount in production. Existing local account, user, device, token, settings, and team data are intentionally excluded from Git; a new deployment starts with empty hosted state and does not import local records.

The included `render.yaml` describes a Python web service with a 1 GB persistent disk mounted at `/var/data`. Render persistent disks require paid service resources; review current pricing before provisioning. Set the listed `sync: false` environment variables securely in Render. The Firebase web API key in the frontend is a public Firebase project identifier, not an authorization secret; protect Firebase data with Firebase Security Rules and API restrictions.

Build command: `pip install -r requirements.txt`

Start command: `python app.py`
