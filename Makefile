UUID := stay-awake@mostafayasserdev
SCHEMA := schemas/org.gnome.shell.extensions.stay-awake.gschema.xml
PACKAGE := dist/$(UUID).shell-extension.zip
EXTENSION_DIR := $(HOME)/.local/share/gnome-shell/extensions/$(UUID)

.PHONY: check pack install uninstall test clean

check:
	node --check extension.js
	node --check prefs.js
	glib-compile-schemas schemas
	python3 -m json.tool metadata.json >/dev/null

pack: check
	mkdir -p dist
	gnome-extensions pack . \
		--schema=$(SCHEMA) \
		--extra-source=i18n.js \
		--extra-source=icons \
		--force \
		--out-dir=dist

install: pack
	gnome-extensions install $(PACKAGE) --force
	@if [ -d "$(EXTENSION_DIR)/schemas" ]; then \
		glib-compile-schemas "$(EXTENSION_DIR)/schemas"; \
	fi
	@echo "Installed. Log out/log in on Wayland (or restart GNOME Shell on X11), then run: gnome-extensions enable $(UUID)"

uninstall:
	-gnome-extensions disable $(UUID)
	gnome-extensions uninstall $(UUID)

test: check

clean:
	rm -f schemas/gschemas.compiled
	rm -f dist/*.shell-extension.zip
