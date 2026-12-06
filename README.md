# Asistencia Zarande Arte

Aplicación web desarrollada con **Vite**, **JavaScript**, **Tailwind CSS** y **Supabase**.

> **Importante:** Este proyecto **no** se publica directamente desde el código fuente de la rama `main`. Al usar **Vite**, primero hay que compilar el proyecto (`npm run build`) para generar la carpeta `dist/` y luego subir esa carpeta compilada a la rama `gh-pages`, que es la que lee GitHub Pages.

---

## Requisitos previos

- Tener instalado [Node.js](https://nodejs.org/) (incluye `npm`).
- Si acabas de clonar el repositorio o faltan dependencias, instala los paquetes primero:

```bash
npm install
```

---

## Cómo probar en local

Para ejecutar el servidor de desarrollo antes de subir cambios:

```bash
npm run dev
```

---

## Cómo subir cambios y actualizar GitHub Pages

Cada vez que hagas cambios en el proyecto y quieras verlos publicados en GitHub Pages, sigue estos **2 pasos**:

### Paso 1: Guardar tu código fuente en la rama `main`

```bash
git add .
git commit -m "Descripción de tus cambios"
git push origin main
```

### Paso 2: Compilar y desplegar a la rama `gh-pages`

1. Genera la versión de producción (esto crea/actualiza la carpeta `dist/`):

```bash
npm run build
```

2. Sube el contenido de `dist/` a la rama `gh-pages` en GitHub:

```bash
npx gh-pages -d dist
```

*(Si te pregunta si deseas instalar `gh-pages` temporalmente, escribe `y` y presiona Enter).*

---

## Notas

- La configuración de ruta base para GitHub Pages (`base: '/Asistencia_Zarande_Arte/'`) ya está definida en `vite.config.js`.
- Después de ejecutar `npx gh-pages -d dist`, GitHub Pages suele tardar entre **1 y 3 minutos** en reflejar los cambios en línea.
