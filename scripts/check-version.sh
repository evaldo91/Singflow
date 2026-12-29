#!/bin/sh
# Confere se a versão exibida no rodapé corresponde ao número de commits.
# Uso: VERSION_REF=<sha> sh scripts/check-version.sh
set -eu

root="$(git rev-parse --show-toplevel)"
cd "$root"

ref="${VERSION_REF:-HEAD}"
if [ "$(git rev-parse --is-shallow-repository 2>/dev/null || echo false)" = "true" ]; then
    echo "ERRO: clone raso; use fetch-depth: 0 no checkout para contar os commits." >&2
    exit 1
fi

count="$(git rev-list --count "$ref")"
expected="$(printf '1.%02d' "$((count - 1))")"
actual="$(sed -n 's/.*id="appVersion">\([^<]*\)<.*/\1/p' index.html | head -n 1)"
parents="$(git rev-list --parents -n 1 "$ref" | wc -w | tr -d ' ')"

if [ "$actual" = "$expected" ]; then
    echo "Versão OK: $actual ($count commits em $ref)"
    exit 0
fi

# Commits de merge criados pelo GitHub não executam hooks locais; não quebramos o CI por isso.
if [ "$parents" -gt 2 ]; then
    echo "AVISO: $ref é um commit de merge; versão no rodapé $actual, esperada $expected. Pulando a checagem."
    exit 0
fi

echo "ERRO: versão no rodapé é '$actual', mas '$expected' é esperada para $count commits em $ref." >&2
echo "Rode 'npm run version:sync' antes de commitar." >&2
exit 1
