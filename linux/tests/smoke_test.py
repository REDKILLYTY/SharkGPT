#!/usr/bin/env python3
"""Linux smoke test for the packaged localhost app server."""

import os
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


package = Path(sys.argv[1]).resolve()
launcher = package / "launcher.py"
environment = dict(os.environ)
environment["SHARKGPT_NO_BROWSER"] = "1"
process = subprocess.Popen(
    [sys.executable, str(launcher)],
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,
    text=True,
    env=environment,
)


def fail(message):
    raise AssertionError(message)


try:
    line = process.stdout.readline().strip()
    match = re.search(r"(http://127\.0\.0\.1:\d+)/assistant\.html", line)
    if not match:
        fail("Le lanceur n’a pas annoncé son adresse locale : " + line)
    origin = match.group(1)
    base = origin + "/"

    with urllib.request.urlopen(base + "assistant.html", timeout=5) as response:
        html = response.read().decode("utf-8")
        expected_version = json.loads((package / "LINUX-VERSION.json").read_text())["webEdition"]
        if response.status != 200 or expected_version not in html:
            fail("La page de discussion n’est pas servie correctement.")
        if "/__sharkgpt/bridge.js" not in html:
            fail("Le script de fermeture locale n’a pas été injecté.")

    with urllib.request.urlopen(base + "answer-quality.js", timeout=5) as response:
        if response.status != 200 or "SharkWebAnswers" not in response.read().decode("utf-8"):
            fail("Le module de fiabilité des réponses manque au paquet.")

    with urllib.request.urlopen(base + "__sharkgpt/bridge.js", timeout=5) as response:
        bridge = response.read().decode("utf-8")
    token_match = re.search(r"const token = '([^']+)'", bridge)
    if not token_match:
        fail("Le jeton de session locale manque au script de fermeture.")
    token = token_match.group(1)

    with urllib.request.urlopen(base + "assets/vendor/ort-wasm-simd-threaded.wasm", timeout=10) as response:
        if response.status != 200 or int(response.headers.get("Content-Length", "0")) < 1_000_000:
            fail("La ressource WASM locale ne s’ouvre pas.")

    request = urllib.request.Request(
        origin + "/__sharkgpt/heartbeat?token=" + urllib.parse.quote(token),
        method="GET",
    )
    with urllib.request.urlopen(request, timeout=5) as response:
        if response.status != 204:
            fail("Le battement de présence du chat n’a pas réussi.")

    traversal = urllib.request.Request(origin + "/..%2flinux%2flauncher.py")
    try:
        urllib.request.urlopen(traversal, timeout=5)
        fail("Le serveur a répondu à une tentative de traversée de chemin.")
    except urllib.error.HTTPError as error:
        if error.code not in (403, 404):
            raise

    close = urllib.request.Request(
        origin + "/__sharkgpt/close",
        data=urllib.parse.urlencode({"token": token}).encode("ascii"),
        headers={"Origin": origin, "Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    with urllib.request.urlopen(close, timeout=5) as response:
        if response.status != 204:
            fail("La fermeture locale ne s’est pas terminée proprement.")
    process.wait(timeout=5)
    print("Linux portable smoke test: OK (page, WASM, heartbeat, path guard, shutdown)")
finally:
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=3)
