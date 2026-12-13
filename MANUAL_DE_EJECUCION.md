# Manual de ejecución

Este manual explica cómo descargar, instalar y usar el sistema de parqueadero desde cero. No hace falta tener cuenta de GitHub ni conocer el proyecto.

- [Inicio rápido en Windows](#inicio-rápido-en-windows)
- [1. Requisitos](#1-requisitos)
- [2. Descargar el proyecto](#2-descargar-el-proyecto)
- [3. Instalar](#3-instalar)
- [4. Ejecutar la interfaz web](#4-ejecutar-la-interfaz-web)
- [5. Usar la interfaz web](#5-usar-la-interfaz-web)
- [6. Ejecutar la interfaz de consola](#6-ejecutar-la-interfaz-de-consola)
- [7. Datos guardados](#7-datos-guardados)
- [8. Problemas frecuentes](#8-problemas-frecuentes)

## Inicio rápido en Windows

Con [Python instalado](#1-requisitos), abre **PowerShell** desde el menú Inicio, pega este bloque completo y pulsa Enter:

```powershell
cd $HOME\Downloads
Invoke-WebRequest https://github.com/Alejandro-OrtizG/parqueadero/archive/refs/heads/main.zip -OutFile parqueadero.zip
Expand-Archive parqueadero.zip -DestinationPath . -Force
cd parqueadero-main
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```

Puede tardar unos minutos. Cuando aparezca `Running on http://127.0.0.1:5000`, abre **http://127.0.0.1:5000** en el navegador y sigue en [Usar la interfaz web](#5-usar-la-interfaz-web).

Los apartados 2 a 4 explican esos mismos pasos uno por uno.

## 1. Requisitos

- **Python 3.10 o superior.** El sistema se probó con Python 3.13 en Windows 11.
- **Un navegador web**, como Chrome, Edge o Firefox.
- **Conexión a internet**, solo para descargar e instalar.

Comprueba si ya tienes Python:

```powershell
python --version
```

Debe aparecer algo como `Python 3.13.2`. Si no aparece, descárgalo de https://www.python.org/downloads/. En Windows, marca la casilla **Add python.exe to PATH** al comenzar la instalación. Después, cierra la terminal y abre una nueva.

## 2. Descargar el proyecto

### Opción A: archivo ZIP

1. Descarga [el ZIP del proyecto](https://github.com/Alejandro-OrtizG/parqueadero/archive/refs/heads/main.zip).
2. Haz clic derecho sobre el archivo y elige **Extraer todo**.
3. Abre la carpeta extraída hasta ver el archivo `app.py`. Windows puede crear una carpeta `parqueadero-main` dentro de otra con el mismo nombre.
4. Haz clic en la barra de direcciones del Explorador, escribe `powershell` y pulsa Enter. La terminal se abrirá en esa carpeta.

### Opción B: Git

```powershell
git clone https://github.com/Alejandro-OrtizG/parqueadero.git
cd parqueadero
```

**Todos los comandos siguientes se ejecutan en la carpeta que contiene `app.py`.**

## 3. Instalar

Solo es necesario la primera vez.

**Windows**

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
```

**macOS y Linux**

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

El primer comando no muestra ningún mensaje. El segundo termina con una línea que empieza por `Successfully installed Flask`. Si después aparece un aviso `[notice]` sobre una versión nueva de pip, puedes ignorarlo.

No hace falta activar el entorno virtual.

## 4. Ejecutar la interfaz web

**Windows**

```powershell
.venv\Scripts\python app.py
```

**macOS y Linux**

```bash
.venv/bin/python app.py
```

La terminal debe mostrar, entre otras líneas:

```text
Sistema de Parqueadero disponible en http://127.0.0.1:5000
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
```

El aviso `This is a development server` es normal.

1. Abre **http://127.0.0.1:5000** en el navegador.
2. Deja la terminal abierta mientras uses el sistema.
3. Para detenerlo, pulsa `Ctrl + C` en la terminal.

Las próximas veces basta con abrir una terminal en la carpeta del proyecto y repetir el comando de este apartado.

## 5. Usar la interfaz web

### Ver la ocupación

La parte superior muestra los espacios disponibles, los ocupados y la tarifa por hora de cada tipo de vehículo.

### Ingresar un vehículo

1. En **Ingresar vehículo**, elige **Carro**, **Moto** o **Camión**.
2. Escribe la placa: 6 letras o números, sin guiones ni espacios. Por ejemplo, `ABC123`.
3. Pulsa **Registrar ingreso**. El sistema asigna el primer espacio libre.

### Buscar un vehículo

En **Vehículos estacionados**, escribe la placa o una parte de ella en **Buscar placa…**. La tabla muestra el espacio, la hora de entrada, el tiempo transcurrido y el valor a pagar hasta el momento.

### Retirar un vehículo

1. Pulsa **Retirar** en la fila del vehículo.
2. Revisa los datos y pulsa **Retirar y cobrar**.
3. Aparece el **Ticket de salida** con la duración y el total. Puedes usar **Imprimir** o cerrar con **Listo**.

Se cobra como mínimo una hora. Las tarifas y capacidades están en el [README](README.md#capacidad-y-tarifas).

### Consultar el historial

**Historial de salidas** muestra las últimas 20 salidas y el total recaudado por todas las registradas.

## 6. Ejecutar la interfaz de consola

**Windows**

```powershell
.venv\Scripts\python app.py --consola
```

**macOS y Linux**

```bash
.venv/bin/python app.py --consola
```

Escribe el número de una opción y pulsa Enter:

```text
1. Ingresar vehículo
2. Retirar vehículo
3. Consultar estado del parqueadero
4. Ver vehículos estacionados
0. Salir
```

La consola no comparte datos con la interfaz web: empieza vacía y sus registros se pierden al salir.

## 7. Datos guardados

La interfaz web guarda los vehículos y el historial en `data/parqueadero.json`. El archivo se crea con el primer ingreso y se conserva al cerrar el programa.

Antes de copiar, borrar o reemplazar ese archivo, detén el sistema con `Ctrl + C`.

- **Hacer una copia de seguridad:** copia `data/parqueadero.json` a otra carpeta.
- **Empezar de cero:** mueve o borra `data/parqueadero.json`. Al borrarlo se pierden todos los registros.

## 8. Problemas frecuentes

| Qué ocurre | Causa | Solución |
|---|---|---|
| `python` no se reconoce, o se abre Microsoft Store | Python no está instalado o no está en el PATH | Instálalo como indica el [apartado 1](#1-requisitos) y abre una terminal nueva. En Windows también puedes probar `py` en lugar de `python`. |
| `ModuleNotFoundError: No module named 'flask'` | Se ejecutó `python app.py`, que no usa el entorno del proyecto | Usa `.venv\Scripts\python app.py`. Si continúa, repite el [apartado 3](#3-instalar). |
| No se encuentra `app.py`, `requirements.txt` o `.venv\Scripts\python` | La terminal está en otra carpeta, o falta la instalación | Entra en la carpeta que contiene `app.py` y comprueba que hiciste el [apartado 3](#3-instalar). |
| La instalación de Flask falla | No hay internet o la red bloquea la descarga | Comprueba la conexión o prueba con otra red, y repite el [apartado 3](#3-instalar). |
| El navegador no puede conectarse | El sistema no está en marcha | Ejecuta el [apartado 4](#4-ejecutar-la-interfaz-web) y deja la terminal abierta. |
| La página muestra datos inesperados o no guarda donde debería | Hay otra copia del sistema abierta. En Windows pueden funcionar dos a la vez sin mostrar ningún error | Pulsa `Ctrl + C` en todas las terminales que lo estén ejecutando y abre solo una. |
| `Address already in use` | Otro programa usa el puerto 5000 | Cierra ese programa y vuelve a ejecutar el sistema. En macOS suele ser el **Receptor AirPlay**, que se desactiva en Ajustes del Sistema. |
| Se abre el menú de consola en vez de la web | Se usó `--consola`, o la copia del proyecto es antigua | Ejecuta el comando sin `--consola`. Si continúa, descarga de nuevo la rama `main`. |
| El botón **Registrar ingreso** está desactivado | La placa no tiene 6 letras o números, o no hay cupo | Corrige la placa o revisa los espacios disponibles de ese tipo. |
| La placa ya se encuentra registrada | Ese vehículo está estacionado | Retíralo antes de ingresarlo otra vez. |
