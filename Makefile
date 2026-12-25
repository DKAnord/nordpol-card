export PATH := /config/.local/bin:$(PATH)

.PHONY: check js-check elves-check

check: js-check elves-check

js-check:
	node --check dist/nordpol-card.js

elves-check:
	PYTHONDONTWRITEBYTECODE=1 python3 -B tools/check_elves.py
