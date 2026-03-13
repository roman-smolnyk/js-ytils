#!/usr/bin/env bash
git add --all
git commit -m "[0.2.0] Release v0.2.0"
git tag -a v0.2.0 -m "v0.2.0"

git push origin
git push origin_github
git push origin v0.2.0
git push origin_github v0.2.0
