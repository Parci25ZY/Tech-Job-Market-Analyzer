# Tech Job Market Analyzer
Una aplicación Full-Stack diseñada para analizar las tendencias del mercado laboral tecnológico. Extrae, limpia y visualiza datos reales de ofertas de trabajo para descubrir cuáles son las habilidades más demandadas y mejor pagadas.

## AI-Assisted Development
Este repositorio incluye configuración de Agentes de IA personalizados (ver carpeta `.agent/skills/`). Estas "skills" contienen el contexto y las reglas de negocio utilizadas para generar componentes de React y lógica de Django manteniendo un estándar de código limpio e interfaces consistentes.

## Link de Kaggle - Dataset
https://www.kaggle.com/datasets/lukebarousse/data-analyst-job-postings-google-search

## Tecnologías Utilizadas

**Data Engineering & Backend:**
* Python & Pandas (Limpieza de datos ETL)
* Django & Django REST Framework (API)
* PostgreSQL (Base de Datos Relacional)

**Frontend:**
* Next.js 15 (App Router)
* React & TypeScript
* Tailwind CSS (Diseño UI Dark Mode)
* Recharts (Visualización de datos)

## Características Principales
* **Dashboard Interactivo:** Gráficos combinados para analizar la relación entre demanda y salario.
* **Búsqueda en Tiempo Real:** Filtros por palabra clave y opciones de trabajo remoto.
* **Paginación Dinámica:** Scroll infinito y carga eficiente de datos.
* **Arquitectura Master-Detail:** Visualización profunda de cada oferta laboral.

## Cómo correr el proyecto localmente
1. Clona este repositorio.
2. Configura tu entorno virtual de Python e instala `requirements.txt`.
3. Levanta el servidor de Django: `python manage.py runserver`.
4. Ve a la carpeta `frontend`, instala dependencias con `npm install` y corre el servidor con `npm run dev`.