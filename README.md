# Sistema de gestión de parqueadero

Aplicación desarrollada en Python, con interfaz web e interfaz de consola, para administrar el ingreso y la salida de vehículos de un parqueadero. El sistema permite registrar vehículos, asignar espacios, consultar la ocupación y calcular el valor que debe pagar cada vehículo al retirarse.

## Funcionalidades

- Registrar el ingreso de carros, motos y camiones.
- Validar el tipo de vehículo, la placa y la disponibilidad de espacios.
- Evitar el registro duplicado de una misma placa mientras el vehículo permanece estacionado.
- Asignar automáticamente el primer espacio disponible según el tipo de vehículo.
- Registrar la fecha y hora de entrada y salida.
- Calcular el costo del estacionamiento según el tiempo transcurrido y el tipo de vehículo.
- Consultar los espacios ocupados y disponibles.
- Mostrar el listado de vehículos que se encuentran estacionados.
- Generar un ticket de salida con los datos del vehículo, duración y costo.
- Buscar vehículos por placa y ver su costo estimado (interfaz web).
- Consultar el historial de salidas y el total recaudado (interfaz web).

## Tecnologías utilizadas

- **Python 3**
- **Flask** para la interfaz web.
- **HTML, CSS y JavaScript** sin frameworks.
- **Módulos estándar de Python:** `datetime`, `json` y `os`.

## Estructura del proyecto

```text
parqueadero-main/
├── app.py
├── requirements.txt
├── controllers/
│   ├── __init__.py
│   ├── controlador.py
│   └── web.py
├── models/
│   ├── __init__.py
│   └── vehiculos.py
├── static/
│   ├── css/styles.css
│   └── js/app.js
├── templates/
│   └── index.html
├── views/
│   ├── _init_.py
│   └── vista.py
├── data/
│   └── parqueadero.json
├── .gitignore
└── README.md
```

### Organización del código

El proyecto separa las responsabilidades siguiendo una estructura basada en el patrón Modelo-Vista-Controlador (MVC):

- **Model (`models/vehiculos.py`):** contiene las clases y la lógica del negocio. Administra los vehículos, crea sus instancias, controla los espacios y calcula las tarifas.
- **View (`views/vista.py`, `templates/` y `static/`):** la vista de consola y la página web; solicitan los datos al usuario y muestran los resultados.
- **Controller (`controllers/controlador.py` y `controllers/web.py`):** coordinan la interacción entre el modelo y cada vista (consola y web).
- **Punto de entrada (`app.py`):** inicia la interfaz web o, con `--consola`, la de consola.

## Requisitos

- Python 3 instalado.
- Una terminal o consola de comandos.
- Un navegador web.

## Ejecución

Para una guía paso a paso, con solución de problemas, consulta el [manual de ejecución](MANUAL_DE_EJECUCION.md).

1. Descarga o clona el repositorio.
2. Abre una terminal en la carpeta raíz del proyecto (`parqueadero-main`).
3. Crea el entorno virtual e instala las dependencias (solo la primera vez):

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
```

### Interfaz web

```powershell
.venv\Scripts\python app.py
```

Abre http://127.0.0.1:5000 en el navegador. Para detener el servidor, pulsa `Ctrl + C` en la terminal.

### Interfaz de consola

```powershell
.venv\Scripts\python app.py --consola
```

Al iniciar, aparecerá el menú principal:

```text
=== Bienvenido al sistema de parqueadero ===
1. Ingresar vehículo
2. Retirar vehículo
3. Consultar estado del parqueadero
4. Ver vehículos estacionados
0. Salir
```

Selecciona la opción correspondiente e ingresa los datos solicitados.

## Capacidad y tarifas

La configuración actual del sistema es la siguiente:

| Tipo de vehículo | Capacidad | Tarifa por hora |
|---|---:|---:|
| Carro | 20 espacios | $2.000 |
| Moto | 30 espacios | $1.000 |
| Camión | 5 espacios | $5.000 |

El sistema cobra como mínimo una hora de estacionamiento. El valor se calcula proporcionalmente al tiempo transcurrido, de acuerdo con la tarifa configurada para cada tipo de vehículo.

## Consideraciones

- La interfaz web guarda los vehículos y el historial en `data/parqueadero.json`, por lo que se conservan al reiniciar.
- La interfaz de consola trabaja en memoria: no usa ese archivo y sus registros se pierden al cerrarla.
- La validación de placa implementada actualmente exige seis caracteres alfanuméricos.
- Las capacidades y tarifas están definidas en el código fuente y pueden modificarse desde `models/vehiculos.py`.

## Autor

Darlin Estiven Vivas Vallecilla
Diego Alejandro Ortiz Granados
Juan Felipe Charry Escobar
