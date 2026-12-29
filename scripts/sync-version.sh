#!/bin/sh
# Calcula a versão do próximo commit: 1.00 no commit #1, 1.01 no #2, ...
# e grava no rodapé do index.html antes de cada commit.
set -eu

root="$(git rev-parse --show-toplevel)"
cd "$root"

if git rev-parse --verify HEAD >/dev/null 2>&1; then
    current="$(git rev-list --count HEAD)"
else
    current=0
fi

next=$((current + 1))
version="$(printf '1.%02d' "$((next - 1))")"
tmp="${TMPDIR:-/tmp}/signflow-index.$$"
trap 'rm -f "$tmp"' EXIT HUP INT TERM

awk -v v="$version" '
    /id="appVersion"/ {
        line = $0
        sub(/id="appVersion">[^<]*</, "id=\"appVersion\">" v "<", line)
        print line
        next
    }
    { print }
' index.html > "$tmp"

if ! grep -q "id=\"appVersion\">$version<" "$tmp"; then
    echo "ERRO: marcador id=\"appVersion\" não encontrado em index.html" >&2
    exit 1
fi

mv "$tmp" index.html
trap - EXIT HUP INT TERM

git add index.html
echo "SignFlow versão $version (commit #$next)"
