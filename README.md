# EV7 Musikstudio

**App öffnen:** https://varda868.github.io/Musikstudio-EV7/ (Groß- und Kleinschreibung beachten)

Looper und Beat-Studio als PWA, gebaut für Kinder und Jugendliche ohne große PC-Erfahrung. Im Look einer DDR-Heimstudio-Anlage.

- **Archiv-Editor:** Loops und Songs zuschneiden, ein-/ausblenden; Autotune (Sanft/Roboter, Tonart wählbar) für Loops mit einer Stimme

- **Sicherung:** alles (Loops, Songs, Klänge, Beats, Einstellungen) als eine .ev7-Datei speichern und auf jedem Gerät wieder laden

## Funktionen

- 7 Stile: Pop (Einsteiger: gerader Beat, C–G–Am–F, Piano), Jazz, Reggaeton (Dembow), Lofi, Lofi Hip Hop, Liquid DnB, Acid Trance (138 BPM, 303 plus Kosmos-Fläche). Drums, Bass, Acid und Pads entstehen im Browser (Web Audio). Die Keys sind gesampelt (rund 1,2 MB).
- Echte Keys-Samples: Rhodes (Lofi, Lofi Hip Hop, Jazz), Upright-Piano (Pop, Reggaeton), Clavinet, Kosmos-Fläche aus einer Unitra-Orgel (Liquid DnB, Acid Trance), dazu die Kosmos-Orgel. Im Klang-Fenster der Keys-Spur ist das Instrument frei wählbar. Quellen und Lizenzen stehen in `snd/CREDITS.md`.
- Drum-Kits: Akustik (Jazz, DnB), Boom Bap (Pop, Lofi, Lofi Hip Hop), Drumcomputer (Reggaeton, Acid Trance) oder Synth, pro Drum-Spur im Klang-Fenster wählbar
- Ein- und Ausgang getrennt wählbar, z. B. Aufnahme per Klinke und Wiedergabe über Bluetooth. Die Ausgabewahl geht nur, wo der Browser sie unterstützt (setSinkId).
- „Meine Klänge“: jede Aufnahme oder geladene Datei wird ein benannter Klang, auf jeder Spur nutzbar, per langem Druck umbenennen oder löschen. Welcher Klang, welches Kit und welches Instrument auf einer Spur liegt, gilt pro Stil. Kits und Instrumente lassen sich per langem Druck aus der Auswahl löschen (ausblenden) und wiederherstellen.
- Einstellungen hinter dem EV7-Logo oben links: Eingang/Ausgabe, Pegel, Mithören, Latenz, ausgeblendete Presets, „Alles zurücksetzen“ mit Warnung, Anleitung, Klangquellen
- Schwebende Schnellleiste: verschiebbar und einklappbar, Mute für alle Spuren, Gesamtlautstärke, bis zu 6 Favoriten (Play, Zurück, Würfeln, REC, Effekte, Tempo …)
- PC-Ansicht ab 1200 px Breite: links Stile und Beat, rechts Mixer bzw. der gewählte Bereich (FX, Mikro, Archiv)
- Rückgängig-Taste (gelber Pfeil, auch Strg+Z) mit bis zu 60 Schritten für Beat, Stil, Tempo, Mixer, FX und Klang-Einstellungen
- Muster A–D pro Stil und Song-Kette (bis 32 Takte, z. B. A A B A)
- Spielfeld: 16 Tonleiter-Pads für Keys, Bass oder Acid, immer passend zur Tonart des Stils
- HiHat: 1× tippen = zu, 2× = offen, 3× = aus; lang drücken = betonter Schlag
- Step-Sequencer mit 16 Schritten für Kick, Snare, HiHat, Clap, Bass, Keys und Acid, dazu Akkordfolgen
- Klang-Fenster pro Spur: eigenen Klang aufnehmen, Audio-Datei laden, Klang-Knete (Tonhöhe, Länge, Farbe), Spurnamen ändern
- Mischpult mit Fadern, Pegelanzeige, Mute und Solo
- FX-Pad (Oszillograph) für Filter sowie Hall und Echo, dazu Lo-Fi mit Vinyl-Knistern
- Loop-Aufnahme über Mikro oder Klinke (Headset, Line-In, USB-Interface): 1, 2 oder 4 Takte, mit Vorzählen, taktgenau
- Song-Mitschnitt des Gesamtsignals
- Songs als MP3 teilen: Songname und kleiner Text änderbar, landen als ID3-Titel und -Kommentar in der Datei. Das Cover zeigt das EV7-Logo mit dem Songnamen. Der MP3-Encoder (lamejs) wird beim ersten Teilen aus dem CDN geladen und danach offline zwischengespeichert.
- Archiv in IndexedDB: Loops und Songs anhören, umbenennen, als WAV speichern, zurück in eine Loop-Spur laden
- Demo (`?demo`, Link im Startfenster und in den Einstellungen): Die App bedient sich selbst und baut einen Song – mit Hilfetexten, pausierbar, Tempo 0,5× bis 2×. Verändert keine eigenen Einstellungen.
- Zwei Anleitungen: „Auf geht's!“ (5 Schritte, nur die Basics) und „Meisterklasse“ (17 Schritte, alle Funktionen)
- Offline-fähig über einen Service Worker, installierbar als App

## Installation

Alle Dateien auf einen Webspace mit **https** legen, z. B. als Unterordner. Alternativ GitHub Pages aktivieren (Settings → Pages → Branch `main`, Ordner `/`).

Ohne https funktionieren Mikrofon, Installation und Offline-Betrieb nicht. Eine Ausnahme ist `localhost`.

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | komplette App (HTML, CSS, JS) |
| `manifest.webmanifest` | PWA-Manifest |
| `sw.js` | Service Worker (Cache-Version bei Updates hochzählen) |
| `logo.jpg`, `icon-*.png` | Logo und App-Icons |

## Hinweise

- Gespeicherte Loops, Songs und eigene Klänge liegen nur im Browser des jeweiligen Geräts.
- Loops werden bei Tempo-Änderungen per WSOLA-Time-Stretch umgerechnet, die Tonhöhe bleibt gleich.
- Klingt eine Aufnahme versetzt, in den Einstellungen (EV7-Logo) die Latenz nachjustieren.
