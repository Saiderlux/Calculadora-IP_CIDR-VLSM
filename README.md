# Calculadoras de Red - Proyecto 3

Herramientas web para el análisis y cálculo de subredes IP, desarrolladas como parte del curso de Redes en ESCOM.

## 📋 Descripción

Este proyecto incluye dos calculadoras de redes con interfaz estilo Windows XP:

### 1. Calculadora IP/CIDR
Permite analizar direcciones IP individuales y obtener información detallada sobre la red:
- Conversión de dirección IP a binario
- Cálculo de máscara de subred
- Identificación de dirección de red
- Cálculo de dirección de broadcast
- Rango de hosts disponibles
- Cantidad total de hosts
- Clase de red (A, B, C, D, E)

### 2. Calculadora VLSM
Herramienta para subdividir redes usando VLSM (Variable Length Subnet Mask):
- Subdivisión eficiente de redes
- Optimización del uso de direcciones IP
- Cálculo automático de máscaras de subred
- Asignación de subredes por tamaño de hosts requeridos
- Visualización de rangos y direcciones de red

## 🚀 Características

- **Interfaz retro**: Diseño inspirado en Windows XP
- **Validación en tiempo real**: Verifica la validez de las direcciones IP ingresadas
- **Cálculos precisos**: Implementación completa de los algoritmos de subnetting
- **Resultados detallados**: Muestra toda la información relevante de forma clara
- **Responsive**: Adaptable a diferentes tamaños de pantalla

## 🛠️ Tecnologías Utilizadas

- HTML5
- CSS3 (con diseño estilo Windows XP)
- JavaScript (Vanilla)

## 📁 Estructura del Proyecto

```
Proyecto3/
│
├── index.html              # Página principal
├── calculadora-ip.html     # Calculadora IP/CIDR
├── calculadora-vlsm.html   # Calculadora VLSM
│
├── css/
│   ├── style-common.css        # Estilos comunes
│   ├── calculadora-ip.css      # Estilos específicos de calculadora IP
│   └── calculadora-vlsm.css    # Estilos específicos de calculadora VLSM
│
└── js/
    ├── calculadora-ip.js       # Lógica de calculadora IP
    └── calculadora-vlsm.js     # Lógica de calculadora VLSM
```

## 💻 Cómo Ejecutar el Programa

### Opción 1: Abrir directamente en el navegador
1. Navegue hasta la carpeta del proyecto
2. Haga doble clic en el archivo `index.html`
3. El programa se abrirá automáticamente en su navegador predeterminado

### Opción 2: Usando un servidor local (recomendado para desarrollo)

**Con Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Con Node.js (http-server):**
```bash
npx http-server
```

**Con VS Code:**
- Instale la extensión "Live Server"
- Click derecho en `index.html` → "Open with Live Server"

4. Abra su navegador y visite: `http://localhost:8000`

### Requisitos
- Cualquier navegador web moderno (Chrome, Firefox, Edge, Safari)
- No requiere instalación de dependencias adicionales
- No requiere conexión a internet (funciona completamente offline)

## 🎯 Uso

1. Abrir `index.html` en un navegador web
2. Seleccionar la calculadora deseada
3. Ingresar los datos solicitados
4. Obtener los resultados del cálculo

### Calculadora IP/CIDR
- Ingrese una dirección IP válida (ejemplo: 192.168.1.0)
- Ingrese la máscara en formato CIDR (ejemplo: /24) o formato decimal (ejemplo: 255.255.255.0)
- Haga clic en "Calcular" para obtener los resultados

### Calculadora VLSM
- Ingrese la dirección de red base
- Especifique la máscara de subred inicial
- Agregue las subredes necesarias con el número de hosts requeridos
- El sistema calculará automáticamente la distribución óptima

## 👥 Integrantes del Equipo

- Castro Arizmendi Luis Darien
- Ferreira Rodríguez Hector Said
- Guerrero Zamora Pablo Alexis

## 🏫 Institución

**Escuela Superior de Cómputo (ESCOM)**  
Instituto Politécnico Nacional

---

© 2026 - Proyecto de Redes
