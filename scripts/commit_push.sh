#!/bin/bash
# Auftrag ausführen und für alle speichern: commit_push.sh "Nachricht" "Pfade" Befehl …
# Speichern zwei Leute gleichzeitig, wird der Auftrag auf dem neuen Stand noch einmal ausgeführt.
# So geht keine Änderung verloren; klappt es nie, wird der Lauf rot statt still zu enden.
main() {
  local msg="$1" pfade="$2"; shift 2
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  for i in 1 2 3 4 5 6 7 8; do
    git fetch -q --depth=1 origin main && git reset -q --hard origin/main || { sleep "$i"; continue; }
    "$@" || return $?
    git add -A $pfade || return 1
    if git diff --cached --quiet; then echo "Keine Änderung"; return 0; fi
    git commit -qm "$msg"
    if git push -q origin HEAD:main; then echo "Gespeichert (Versuch $i)"; return 0; fi
    sleep $((RANDOM % 4 + i))
  done
  echo "Fehler: konnte nicht gespeichert werden"; return 1
}
main "$@"; exit $?
