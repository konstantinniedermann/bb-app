# Teaser-Video neu erzeugen. Werkzeuge nur für diesen Lauf (nicht im Manifest): playwright, numpy, scipy.
LOGO ?= ../../../intern/teaser/logo.png
ZIEL ?= ../../../intern/teaser/2026-11-teaser-badibeach-app.mp4
UV = uv run --with playwright --with numpy --with scipy python

.PHONY: help video
help:  ## Befehle anzeigen
	@grep -E '^[a-z]+:.*##' Makefile | sed 's/:.*## / — /'
video:  ## Musik und alle Szenen rendern, zum Video zusammensetzen (LOGO=, ZIEL=)
	$(UV) musik.py
	$(UV) render.py $(LOGO)
	cd out && ls p*.mp4 | sed "s/^/file '/;s/$$/'/" > liste.txt
	ffmpeg -y -loglevel error -f concat -safe 0 -i out/liste.txt -i out/music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest $(ZIEL)
