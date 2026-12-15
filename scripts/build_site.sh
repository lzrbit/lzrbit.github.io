#!/usr/bin/env bash
# Assemble the published site into _site/.
#
# In the repository every project page lives under projects/<name>/, but on
# the web each one is served from the site root, e.g. projects/ALTER/ is
# published at https://lzrbit.github.io/ALTER/. This keeps the links that are
# already public (papers, CV, arXiv pages) working while the repository stays tidy.
#
# Usage:  bash scripts/build_site.sh          # writes ./_site
#         python3 -m http.server -d _site 8000   # preview at http://localhost:8000
set -euo pipefail

cd "$(dirname "$0")/.."
OUT="${1:-_site}"

rm -rf "$OUT"
mkdir -p "$OUT"

# Homepage files.
cp index.html bitbug_favicon.ico Zirui_Li_CV.pdf "$OUT"/
cp -R assets publications "$OUT"/

# Project pages: projects/<name>/ -> /<name>/
for dir in projects/*/; do
  name="$(basename "$dir")"
  if [ -e "$OUT/$name" ]; then
    echo "error: project '$name' collides with a homepage path" >&2
    exit 1
  fi
  cp -R "$dir" "$OUT/$name"
done

find "$OUT" -name '.DS_Store' -delete
touch "$OUT/.nojekyll"   # serve files as they are; no Jekyll processing
echo "Built $OUT: $(find "$OUT" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT" | cut -f1)"
