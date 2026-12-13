import sys


def iniciar_consola():
    from controllers.controlador import iniciar_app
    try:
        print("Iniciando Sistema de Parqueadero")
        iniciar_app()
    except (KeyboardInterrupt, EOFError):
        print("\nGracias por usar el parqueadero")
        print("Adiós")


def iniciar_web():
    from controllers.web import crear_app
    print("Sistema de Parqueadero disponible en http://127.0.0.1:5000")
    crear_app().run(host="127.0.0.1", port=5000, debug=True)


def main():
    if "--consola" in sys.argv:
        iniciar_consola()
    else:
        iniciar_web()


if __name__ == "__main__":
    main()
