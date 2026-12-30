# GNU Go für Zug 37

go-engine.js enthält GNU Go 3.8 im JavaScript-Port [gnugo.js 1.0.0](https://github.com/dna2ai/gnugo.js). Das unveränderte npm-Paket liegt in go.tgz. Der Wrapper steht unter der [MIT-Lizenz](go-wrapper-LICENSE.txt). Für GNU Go gilt die [GNU GPL Version 3](stockfish-LICENSE.txt) oder neuer.

Die Datei dist/gnugo.js wurde als Zeichenkette für einen lokalen Worker verpackt. In der kompilierten Funktion Es für moveTo behandelt die erste Koordinate −1 einen Pass. Der Zweig setzt die interne Position und den Rückgabewert auf null und überspringt die Feldprüfung. Alle normalen Züge durchlaufen die ursprüngliche Prüfung.

Die Unterseite verlinkt [GNU Go 3.8](gnugo-3.8.tar.gz), den [Port](go.tgz), [Bauhinweise](ENGINE-BAU.txt) und das [Anpassungsskript](engine-build.cjs). Die Verpackung aus dem npm-Archiv wurde bytegenau geprüft. Die ursprünglichen Bauskripte des Ports enthalten Pfadfehler. Ein vollständiger Neubau aus C ist noch nicht getestet.
