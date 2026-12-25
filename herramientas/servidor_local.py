"""Levanta o detiene el servidor local de la app (http://localhost:8000) sin bloquear la terminal.

Uso (desde la raiz del proyecto):
    uv run --no-project python herramientas/servidor_local.py iniciar
    uv run --no-project python herramientas/servidor_local.py detener

Lo usan las tareas de VS Code (`.vscode/tasks.json`) antes y despues de F5, pero sirve igual
desde cualquier terminal.

- iniciar: si el puerto ya sirve esta app (responde `data/catalogo.json`), no hace nada. Si esta
  libre, lanza `python -m http.server` en segundo plano y desacoplado de la terminal, guarda su
  PID en `temp/servidor_local.pid` y espera a que responda. Si el puerto esta ocupado por otro
  programa, avisa y sale con error.
- detener: termina el servidor cuyo PID quedo guardado. No toca servidores abiertos a mano.
- servir: el servidor en si (lo lanza `iniciar`). Es `http.server` con la cabecera
  `Cache-Control: no-cache`, para que el navegador revalide cada archivo. Sin ella, el
  navegador puede mezclar modulos JS nuevos con otros viejos de su cache (paso con
  `almacen.js`: "listarComentarios is not a function").

Por que un script que termina, y no una tarea de fondo: VS Code necesita detectar en la salida
que una tarea de fondo ya arranco, y esa deteccion no resulto confiable. Una tarea que termina
con codigo 0 no necesita deteccion.
"""
import os
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

PUERTO = 8000
RAIZ = Path(__file__).resolve().parent.parent
ARCHIVO_PID = RAIZ / "temp" / "servidor_local.pid"
URL_PRUEBA = f"http://127.0.0.1:{PUERTO}/data/catalogo.json"
ESPERA_MAXIMA_S = 10

# Banderas de Windows para que el servidor no dependa de la terminal que lo lanzo.
DETACHED_PROCESS = 0x00000008
CREATE_NEW_PROCESS_GROUP = 0x00000200
CREATE_BREAKAWAY_FROM_JOB = 0x01000000


def sirve_la_app() -> bool:
    """True si en el puerto hay un servidor que entrega el catalogo de esta app."""
    try:
        with urllib.request.urlopen(URL_PRUEBA, timeout=1) as r:
            return r.status == 200
    except (urllib.error.URLError, OSError):
        return False


def puerto_ocupado() -> bool:
    """True si algun programa escucha en el puerto (sea o no esta app)."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(1)
        return s.connect_ex(("127.0.0.1", PUERTO)) == 0


def lanzar() -> subprocess.Popen:
    """
    Lanza el servidor desacoplado. Primero intenta salir del job de la terminal de VS Code,
    para que no lo cierre al terminar la tarea; si Windows no lo permite, lo lanza sin esa
    bandera (sigue desacoplado de la consola).
    """
    base = DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
    comando = [sys.executable, str(Path(__file__).resolve()), "servir"]
    opciones = dict(cwd=RAIZ, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL, close_fds=True)
    try:
        return subprocess.Popen(comando, creationflags=base | CREATE_BREAKAWAY_FROM_JOB, **opciones)
    except OSError:
        return subprocess.Popen(comando, creationflags=base, **opciones)


def iniciar() -> int:
    """Deja el servidor andando y respondiendo; devuelve el codigo de salida."""
    if sirve_la_app():
        print(f"[OK] Ya hay un servidor de la app en http://localhost:{PUERTO}")
        return 0
    if puerto_ocupado():
        print(f"[ERROR] El puerto {PUERTO} esta ocupado por otro programa que no sirve esta app. "
              "Cerralo y volve a intentar.")
        return 1
    proceso = lanzar()
    ARCHIVO_PID.parent.mkdir(parents=True, exist_ok=True)
    ARCHIVO_PID.write_text(str(proceso.pid), encoding="utf-8")
    limite = time.monotonic() + ESPERA_MAXIMA_S
    while time.monotonic() < limite:
        if sirve_la_app():
            print(f"[OK] Servidor iniciado en http://localhost:{PUERTO} (PID {proceso.pid})")
            return 0
        if proceso.poll() is not None:
            print(f"[ERROR] El servidor termino al arrancar (codigo {proceso.returncode}).")
            return 1
        time.sleep(0.3)
    print(f"[ERROR] El servidor no respondio en {ESPERA_MAXIMA_S} s.")
    return 1


def detener() -> int:
    """Termina el servidor lanzado por `iniciar`; devuelve el codigo de salida."""
    if not ARCHIVO_PID.is_file():
        print("[OK] No hay servidor lanzado por este script.")
        return 0
    pid = int(ARCHIVO_PID.read_text(encoding="utf-8").strip())
    try:
        os.kill(pid, signal.SIGTERM)  # en Windows equivale a TerminateProcess
        print(f"[OK] Servidor detenido (PID {pid})")
    except OSError:
        print(f"[OK] El servidor (PID {pid}) ya no estaba corriendo.")
    ARCHIVO_PID.unlink(missing_ok=True)
    return 0


def servir() -> int:
    """Sirve la raiz del proyecto en el puerto, con `Cache-Control: no-cache` en cada respuesta."""
    from functools import partial
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

    class SinCache(SimpleHTTPRequestHandler):
        """Igual que http.server, pero obliga al navegador a revalidar cada archivo."""

        def end_headers(self) -> None:
            self.send_header("Cache-Control", "no-cache")
            super().end_headers()

    class Servidor(ThreadingHTTPServer):
        """Con mas conexiones en espera: el navegador pide todos los modulos JS a la vez y, con
        las 5 de fabrica, Windows rechaza algunas y la app queda en "Cargando..."."""
        request_queue_size = 128

    with Servidor(("", PUERTO), partial(SinCache, directory=str(RAIZ))) as servidor:
        servidor.serve_forever()
    return 0


def main() -> int:
    """Punto de entrada: 'iniciar', 'detener' o 'servir' (este ultimo lo usa `iniciar`)."""
    accion = sys.argv[1] if len(sys.argv) > 1 else ""
    if accion == "iniciar":
        return iniciar()
    if accion == "detener":
        return detener()
    if accion == "servir":
        return servir()
    print("[ERROR] Uso: servidor_local.py iniciar | detener")
    return 2


if __name__ == "__main__":
    sys.exit(main())
