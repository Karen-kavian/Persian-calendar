"""Run the installer with fake desktop commands and a disposable home."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

script = Path(__file__).resolve().parents[1] / "install.sh"
with tempfile.TemporaryDirectory() as tmp:
    home = Path(tmp)
    config = home / ".config/omarchy"
    config.mkdir(parents=True)
    target = config / "plugins/karen.clock"
    prefs = config / "shell.json"
    prefs.write_text('{"keep": 42}')
    mock = home / "omarchy"
    mock.write_text("""#!/bin/bash
set -eu
case "$*" in
  'shell listPlugins') cat "$HOME/state" ;;
  'plugin enable karen.clock') touch "$HOME/enabled" ;;
  'plugin disable karen.clock') rm -f "$HOME/enabled" ;;
  'restart shell')
    if [[ -f $HOME/fail ]]; then rm "$HOME/fail"; exit 1; fi ;;
  'shell ping'|'shell rescanPlugins'|'plugin validate '*) echo ok ;;
  *) exit 2 ;;
esac
""")
    mock.chmod(0o755)
    (home / "omarchy-shell").symlink_to(mock)
    (home / "omarchy-hyprland-session-locked").symlink_to("/usr/bin/false")
    env = dict(os.environ, HOME=tmp, PATH=tmp + ":/usr/bin:/bin")
    enabled = home / "enabled"

    def run(*args, ok=True, conflict=False):
        rows = [dict(id="omarchy.clock", enabled=not enabled.exists()),
                dict(id="karen.clock", enabled=enabled.exists())]
        if conflict:
            rows.append(dict(id="other.clock", enabled=True, clonedFrom="omarchy.clock"))
        (home / "state").write_text(json.dumps(rows))
        proc = subprocess.run(["bash", str(script), *args], env=env, capture_output=True)
        assert (proc.returncode == 0) == ok, (proc.stdout, proc.stderr)

    run("--check")
    run(ok=False, conflict=True)
    assert not target.exists()
    (home / "fail").touch()
    run(ok=False)
    assert not target.exists() and not enabled.exists()
    run()
    assert enabled.exists()
    (target / "Panel.qml").write_text("prior")
    (home / "fail").touch()
    run(ok=False)
    assert (target / "Panel.qml").read_text() == "prior" and enabled.exists()
    run()
    assert (target / "Panel.qml").read_bytes() == (script.parent / "Panel.qml").read_bytes()
    (home / "fail").touch()
    run("--remove", ok=False)
    assert target.exists() and enabled.exists()
    run("--remove")
    run("--remove")
    assert not target.exists() and not enabled.exists()
    assert json.loads(prefs.read_text()) == {"keep": 42}
    print("PASS: check, conflict, install, update, removal, rollback and unrelated settings")
