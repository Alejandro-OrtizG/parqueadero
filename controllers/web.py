"""Controlador web (Flask): expone el modelo Parqueadero como API JSON y sirve la interfaz."""
import os

from flask import Flask, jsonify, render_template, request

from models.vehiculos import Parqueadero

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUTA_DATOS = os.path.join(RAIZ, "data", "parqueadero.json")
NOMBRES_TIPO = {"carro": "Carro", "moto": "Moto", "camion": "Camión"}


def placa_valida(placa):
    """Misma regla que la vista de consola: 6 letras o números."""
    return len(placa) == 6 and placa.isalnum()


def crear_app(ruta_datos=RUTA_DATOS):
    app = Flask(
        __name__,
        template_folder=os.path.join(RAIZ, "templates"),
        static_folder=os.path.join(RAIZ, "static"),
    )
    parqueadero = Parqueadero(ruta_datos=ruta_datos)

    def vehiculo_a_dict(v):
        return {
            "placa": v.placa,
            "tipo": v.tipo,
            "tipo_nombre": NOMBRES_TIPO.get(v.tipo, v.tipo),
            "espacio": v.espacioAsignado,
            "hora_entrada": v.horaEntrada.isoformat() if v.horaEntrada else None,
            "hora_salida": v.horaSalida.isoformat() if v.horaSalida else None,
            "costo_estimado": parqueadero.costo_estimado(v.placa) if not v.horaSalida else None,
        }

    def error(mensaje, codigo=400):
        return jsonify({"ok": False, "mensaje": mensaje}), codigo

    @app.get("/")
    def inicio():
        return render_template("index.html")

    @app.get("/api/estado")
    def estado():
        ocupacion = parqueadero.consultar_estado()
        capacidad = parqueadero.obtener_capacidad()
        tarifas = parqueadero.obtener_tarifas()
        return jsonify([
            {
                "tipo": tipo,
                "nombre": NOMBRES_TIPO.get(tipo, tipo),
                "capacidad": capacidad[tipo],
                "ocupados": info["ocupados"],
                "disponibles": info["disponibles"],
                "tarifa": tarifas[tipo],
            }
            for tipo, info in ocupacion.items()
        ])

    @app.get("/api/vehiculos")
    def listar():
        vehiculos = sorted(parqueadero.obtener_vehiculos().values(),
                           key=lambda v: v.horaEntrada, reverse=True)
        return jsonify([vehiculo_a_dict(v) for v in vehiculos])

    @app.get("/api/vehiculos/<placa>")
    def buscar(placa):
        vehiculo = parqueadero.obtener_vehiculo_por_placa(placa.upper())
        if vehiculo is None:
            return error(f"El vehículo con placa {placa.upper()} no se encuentra en el parqueadero", 404)
        return jsonify(vehiculo_a_dict(vehiculo))

    @app.post("/api/vehiculos")
    def ingresar():
        datos = request.get_json(silent=True) or {}
        tipo = str(datos.get("tipo", "")).strip().lower()
        placa = str(datos.get("placa", "")).strip().upper()
        if not placa_valida(placa):
            return error("Por favor ingrese una placa válida (6 letras o números).")
        exito, mensaje = parqueadero.ingresar_vehiculo(tipo, placa)
        if not exito:
            return error(mensaje)
        return jsonify({"ok": True, "mensaje": mensaje,
                        "vehiculo": vehiculo_a_dict(parqueadero.obtener_vehiculo_por_placa(placa))}), 201

    @app.delete("/api/vehiculos/<placa>")
    def retirar(placa):
        vehiculo, resultado = parqueadero.retirar_vehiculo(placa)
        if vehiculo is None:
            return error(resultado, 404)
        duracion = (vehiculo.horaSalida - vehiculo.horaEntrada).total_seconds()
        ticket = vehiculo_a_dict(vehiculo)
        ticket.update({"costo": resultado, "duracion_segundos": duracion})
        return jsonify({"ok": True, "mensaje": f"Vehículo {vehiculo.placa} retirado", "ticket": ticket})

    @app.get("/api/historial")
    def historial():
        registros = [dict(r, tipo_nombre=NOMBRES_TIPO.get(r["tipo"], r["tipo"]))
                     for r in parqueadero.obtener_historial()]
        return jsonify({
            "registros": registros,
            "total": sum(r["costo"] for r in registros),
        })

    return app
