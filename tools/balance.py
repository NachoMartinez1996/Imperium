"""Exporta las funciones puras del juego individual para el árbitro de Node."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
def block(file, start, stop):
    data = (root / file).read_text(encoding="utf8")
    return data[data.index(start):data.index(stop, data.index(start))]

code = """// Generado con python tools/balance.py. No editar a mano.
const modes=['Tierra','Países ficticios','Mundo aleatorio']
"""
code += block("strategy.js", "modes.push", "const marks=" ).split("function rentTotal")[0]
code += block("imperium.js","const names=","const count=")
code += block("chronicles.js","const districts=","const memories=")
code += block("strategy.js","function makeWorld","function fresh")
code += block("strategy.js","function targets","function goals")
code += "module.exports={makeWorld,targets,rules,planet,props,propertyCost,rentIncome,upgradePrice,levelAt}\n"
(root/"server"/"balance.cjs").write_text(code, encoding="utf8")
