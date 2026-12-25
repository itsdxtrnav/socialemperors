print (" [+] Loading basics...")
import os
import json
import time
import urllib.request
import urllib.error
if os.name == 'nt':
    os.system("color")
    os.system("title Social Empires Server")
else:
    import sys
    sys.stdout.write("\x1b]2;Social Empires Server\x07")

print (" [+] Loading game config...")
from get_game_config import get_game_config, patch_game_config

print (" [+] Loading players...")
from get_player_info import get_player_info, get_neighbor_info
from sessions import load_saved_villages, all_saves_userid, all_saves_info, save_info, new_village, new_test_village, fb_friends_str
load_saved_villages()

print (" [+] Loading server...")
from flask import Flask, render_template, send_from_directory, request, redirect, session
from flask.debughelpers import attach_enctype_error_multidict
from command import command
from engine import timestamp_now
from version import version_name
from constants import Constant
from quests import get_quest_map
from bundle import ASSETS_DIR, STUB_DIR, TEMPLATES_DIR, CLIENT_DIR, BASE_DIR

host = '127.0.0.1'
port = 5050

# Browsers/Flash may cache static game files for this long (seconds).
STATIC_MAX_AGE = 86400

# Set SE_VERBOSE=1 to print the full payload of every request (slow, debugging only).
VERBOSE = os.environ.get("SE_VERBOSE") == "1"

# Assets that could not be fetched from the CDN, so we don't retry on every request.
MISSING_ASSET_TTL = 600  # seconds
missing_assets = {}  # path -> time it was found missing

app = Flask(__name__, template_folder=TEMPLATES_DIR)

# Gunicorn imports this module without running the __main__ block.
# Configure a session secret at app creation so browser sessions work in production.
app.secret_key = os.environ.get("SECRET_KEY", "social-empires-local-development-key")


@app.route("/healthz", methods=["GET"])
def health_check():
    """Lightweight Render liveness/readiness check; does not touch player saves."""
    return {"status": "ok"}, 200


print (" [+] Configuring server routes...")

##########
# ROUTES #
##########

## PAGES AND RESOURCES

@app.route("/", methods=['GET', 'POST'])
def login():
    # Log out previous session
    session.pop('USERID', default=None)
    session.pop('GAMEVERSION', default=None)
    # Reload saves. Allows saves modification without server reset
    load_saved_villages()
    # If logging in, set session USERID, and go to play
    if request.method == 'POST':
        session['USERID'] = request.form['USERID']
        session['GAMEVERSION'] = request.form['GAMEVERSION']
        print("[LOGIN] USERID:", request.form['USERID'])
        print("[LOGIN] GAMEVERSION:", request.form['GAMEVERSION'])
        if request.form['GAMEVERSION'] == "html5":
            return redirect("/client/")  # HTML5 (PixiJS) client
        return redirect("/play.html")
    # Login page
    if request.method == 'GET':
        saves_info = all_saves_info()
        return render_template("login.html", saves_info=saves_info, version=version_name)

@app.route("/play.html")
def play():
    print(session)

    if 'USERID' not in session:
        return redirect("/")
    if 'GAMEVERSION' not in session:
        return redirect("/")

    if session['USERID'] not in all_saves_userid():
        return redirect("/")
    
    USERID = session['USERID']
    GAMEVERSION = session['GAMEVERSION']
    print("[PLAY] USERID:", USERID)
    print("[PLAY] GAMEVERSION:", GAMEVERSION)
    # Flash render quality (/play.html?quality=low). Lower = less lag with many units on screen.
    quality = request.args.get('quality', 'high').lower()
    if quality not in ("low", "medium", "high"):
        quality = "high"
    return render_template("play.html", quality=quality, save_info=save_info(USERID), serverTime=timestamp_now(), friendsInfo=fb_friends_str(USERID), version=version_name, GAMEVERSION=GAMEVERSION, SERVERIP=host)

@app.route("/ruffle.html")
def ruffle():
    print(session)

    if 'USERID' not in session:
        return redirect("/")
    if 'GAMEVERSION' not in session:
        return redirect("/")

    if session['USERID'] not in all_saves_userid():
        return redirect("/")
    
    USERID = session['USERID']
    GAMEVERSION = session['GAMEVERSION']
    print("[RUFFLE] USERID:", USERID)
    print("[RUFFLE] GAMEVERSION:", GAMEVERSION)
    # Render quality (/ruffle.html?quality=low). Lower = less lag with many units on screen.
    quality = request.args.get('quality', 'high').lower()
    if quality not in ("low", "medium", "high"):
        quality = "high"
    return render_template("ruffle.html", quality=quality, save_info=save_info(USERID), serverTime=timestamp_now(), version=version_name, GAMEVERSION=GAMEVERSION, SERVERIP=host)


@app.route("/new.html")
def new():
    session['USERID'] = new_village()
    gameversion = request.args.get("gameversion", "SocialEmpires0926bsec.swf")
    if gameversion not in ("html5", "SocialEmpires0926bsec.swf"):
        gameversion = "SocialEmpires0926bsec.swf"
    session['GAMEVERSION'] = gameversion
    if gameversion == "html5":
        return redirect("/client/")
    return redirect("/play.html")

## HTML5 CLIENT (PixiJS). Plays in any modern browser, desktop or mobile.

@app.route("/test.html")
def test_account():
    session['USERID'] = new_test_village()
    session['GAMEVERSION'] = "html5"
    return redirect("/client/")

@app.route("/client/")
def client_index():
    if 'USERID' not in session or session['USERID'] not in all_saves_userid():
        return redirect("/")
    return send_from_directory(CLIENT_DIR, "index.html", max_age=0)

@app.route("/client/api/bootstrap")
def client_bootstrap():
    if 'USERID' not in session or session['USERID'] not in all_saves_userid():
        return ({"error": "not logged in"}, 401)
    return save_info(session['USERID'])

@app.route("/client/<path:path>")
def client_files(path):
    # Sprites never change under the same name; code and pages should refresh on reload.
    max_age = STATIC_MAX_AGE if path.startswith("assets/") and not path.endswith(".json") else 0
    return send_from_directory(CLIENT_DIR, path, max_age=max_age)

@app.route("/crossdomain.xml")
def crossdomain():
    return send_from_directory(STUB_DIR, "crossdomain.xml")

@app.route("/img/<path:path>")
def images(path):
    return send_from_directory(TEMPLATES_DIR + "/img", path, max_age=STATIC_MAX_AGE)

@app.route("/css/<path:path>")
def css(path):
    return send_from_directory(TEMPLATES_DIR + "/css", path, max_age=STATIC_MAX_AGE)

## GAME STATIC


@app.route("/default01.static.socialpointgames.com/static/socialempires/swf/05122012_projectiles.swf")
def similar_05122012_projectiles():
    return send_from_directory(ASSETS_DIR + "/swf", "20130417_projectiles.swf", max_age=STATIC_MAX_AGE)

@app.route("/default01.static.socialpointgames.com/static/socialempires/swf/05122012_magicParticles.swf")
def similar_05122012_magicParticles():
    return send_from_directory(ASSETS_DIR + "/swf", "20131010_magicParticles.swf", max_age=STATIC_MAX_AGE)

@app.route("/default01.static.socialpointgames.com/static/socialempires/swf/05122012_dynamic.swf")
def similar_05122012_dynamic():
    return send_from_directory(ASSETS_DIR + "/swf", "120608_dynamic.swf", max_age=STATIC_MAX_AGE)

@app.route("/default01.static.socialpointgames.com/static/socialempires/<path:path>")
def static_assets_loader(path):
    # Provided assets (the common case)
    if os.path.exists(ASSETS_DIR + "/" + path):
        return send_from_directory(ASSETS_DIR, path, max_age=STATIC_MAX_AGE)

    downloaded_dir = f"{BASE_DIR}/download_assets/assets"
    downloaded_file = f"{downloaded_dir}/{path}"

    # Previously downloaded from SP's CDN
    if os.path.exists(downloaded_file):
        return send_from_directory(downloaded_dir, path, max_age=STATIC_MAX_AGE)

    # Already known to be missing: don't hit the network again for every request
    missed_at = missing_assets.get(path)
    if missed_at is not None and time.time() - missed_at < MISSING_ASSET_TTL:
        return ("", 404)

    # Download file from SP's CDN
    URL = f"https://static.socialpointgames.com/static/socialempires/assets/{path}"
    try:
        os.makedirs(os.path.dirname(downloaded_file), exist_ok=True)
        tmp_file = downloaded_file + ".part"
        with urllib.request.urlopen(URL, timeout=5) as response, open(tmp_file, "wb") as out:
            out.write(response.read())
        os.replace(tmp_file, downloaded_file)
    except (urllib.error.URLError, OSError, ValueError):
        missing_assets[path] = time.time()
        return ("", 404)

    print(f"====== DOWNLOADED ASSET: {URL}")
    return send_from_directory(downloaded_dir, path, max_age=STATIC_MAX_AGE)

## GAME DYNAMIC

@app.route("/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/track_game_status.php", methods=['POST'])
def track_game_status_response():
    status = request.values['status']
    installId = request.values['installId']
    user_id = request.values['user_id']

    print(f"track_game_status: status={status}, installId={installId}, user_id={user_id}. --", request.values)
    return ("", 200)

@app.route("/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/get_game_config.php", methods=['GET','POST'])
def get_game_config_response():
    spdebug = None

    USERID = request.values['USERID']
    user_key = request.values['user_key']
    if 'spdebug' in request.values:
        spdebug = request.values['spdebug']
    language = request.values['language']

    print(f"get_game_config: USERID: {USERID}. --", request.values)
    return get_game_config()

@app.route("/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/get_player_info.php", methods=['POST'])
def get_player_info_response():

    USERID = request.values['USERID']
    user_key = request.values['user_key']
    spdebug = request.values['spdebug'] if 'spdebug' in request.values else None
    language = request.values['language']
    neighbors = request.values['neighbors'] if 'neighbors' in request.values else None
    client_id = request.values['client_id']
    user = request.values['user'] if 'user' in request.values else None
    map = int(request.values['map']) if 'map' in request.values else None

    print(f"get_player_info: USERID: {USERID}. user: {user} --", request.values)

    # Current Player
    if user is None:
        return (get_player_info(USERID), 200)
    # Arthur
    elif user == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_1 \
    or user == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_2 \
    or user == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_3:
        return (get_neighbor_info(user, map), 200)
    # Quest
    elif user.startswith("100000"): # Dirty but quick
        return get_quest_map(user)
    # Neighbor
    else:
        return (get_neighbor_info(user, map), 200)

@app.route("/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/sync_error_track.php", methods=['POST'])
def sync_error_track_response():
    spdebug = None

    USERID = request.values['USERID']
    user_key = request.values['user_key']
    if 'spdebug' in request.values:
        spdebug = request.values['spdebug']
    language = request.values['language']
    error = request.values['error']
    current_failed = request.values['current_failed']
    tries = request.values['tries'] if 'tries' in request.values else None
    survival = request.values['survival']
    previous_failed = request.values['previous_failed']
    description = request.values['description']
    user_id = request.values['user_id']

    print(f"sync_error_track: USERID: {USERID}. [Error: {error}] tries: {tries}. --", request.values)
    return ("", 200)

@app.route("/null")
def flash_sync_error_response():
    sp_ref_cat = request.values['sp_ref_cat']

    if sp_ref_cat == "flash_sync_error":
        reason = "reload On Sync Error"
    elif sp_ref_cat == "flash_reload_quest":
        reason = "reload On End Quest"
    elif sp_ref_cat == "flash_reload_attack":
        reason = "reload On End Attack"

    print("flash_sync_error", reason, ". --", request.values)
    return redirect("/play.html")

@app.route("/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/command.php", methods=['POST'])
def command_response():
    spdebug = None

    USERID = request.values['USERID']
    user_key = request.values['user_key']
    if 'spdebug' in request.values:
        spdebug = request.values['spdebug']
    language = request.values['language']
    client_id = request.values['client_id']

    if VERBOSE:
        print(f"command: USERID: {USERID}. --", request.values)

    data_str = request.values['data']
    data_hash = data_str[:64]
    assert data_str[64] == ';'
    data_payload = data_str[65:]
    data = json.loads(data_payload)

    command(USERID, data)
    
    return ({"result": "success"}, 200)

@app.route("/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/get_continent_ranking.php")
def get_continent_ranking_response():

    USERID = request.values['USERID']
    worldChange = request.values['worldChange']
    if 'spdebug' in request.values:
        spdebug = request.values['spdebug']
    town_id = request.values['map']
    user_key = request.values['user_key']

    # TODO - stub
    response = {
        "world_id": 0,
        "continent": [
            {"posicion": 0, "nivel": 1, "user_id": 1111}, # villages/AcidCaos
            {"posicion": 1, "nivel": 0},
            {"posicion": 2, "nivel": 0},
            {"posicion": 3, "nivel": 0},
            {"posicion": 4, "nivel": 0},
            {"posicion": 5, "nivel": 0},
            {"posicion": 6, "nivel": 0},
            {"posicion": 7, "nivel": 0}
        ]
    }
    return(response)


########
# MAIN #
########

print (" [+] Running server...")

def disable_console_quickedit():
    # On Windows, clicking inside the server's console enters "select" mode and
    # freezes the whole server (and so the game) until a key is pressed.
    if os.name != 'nt':
        return
    try:
        import ctypes
        kernel32 = ctypes.windll.kernel32
        handle = kernel32.GetStdHandle(-10)  # STD_INPUT_HANDLE
        mode = ctypes.c_uint32()
        if kernel32.GetConsoleMode(handle, ctypes.byref(mode)):
            ENABLE_QUICK_EDIT_MODE = 0x0040
            ENABLE_EXTENDED_FLAGS = 0x0080
            kernel32.SetConsoleMode(handle, (mode.value & ~ENABLE_QUICK_EDIT_MODE) | ENABLE_EXTENDED_FLAGS)
    except Exception:
        pass

if __name__ == '__main__':
    disable_console_quickedit()
    # Keep local development on 127.0.0.1:5050, but make the direct entry point
    # Render-safe too in case a service uses "python server.py" instead of Gunicorn.
    bind_port = int(os.environ.get("PORT", port))
    bind_host = os.environ.get("HOST") or ("0.0.0.0" if os.environ.get("PORT") else host)
    print(f" [+] Binding server to {bind_host}:{bind_port}...", flush=True)
    try:
        from waitress import serve
    except ImportError:
        serve = None
    if serve:
        # Waitress keeps connections alive and handles many requests at once, which
        # matters when the game loads hundreds of sprites. Flask's built-in server
        # opens a new connection for every single file.
        serve(app, host=bind_host, port=bind_port, threads=16, ident="Social Empires")
    else:
        print(" [!] 'waitress' is not installed, using Flask's slower built-in server (pip install waitress).")
        app.run(host=bind_host, port=bind_port, debug=False, threaded=True)
