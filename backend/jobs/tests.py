"""
╔══════════════════════════════════════════════════════════════════╗
║  TEST SUITE: JobListView Filters (Search + Remote)              ║
║  Phase 2: Unit/Integration Testing (testing-qa Skill)           ║
║  Framework: Django TestCase + DRF APIClient                     ║
║  Target: GET /api/list/?q=<term>&remote=true                   ║
╚══════════════════════════════════════════════════════════════════╝

Tests:
  1. Sin filtros → devuelve todas las ofertas
  2. Filtro ?q=python → devuelve solo ofertas con "python" en título o descripción
  3. Filtro ?q= (case insensitive) → busca sin importar mayúsculas
  4. Filtro ?q=<término inexistente> → devuelve lista vacía
  5. Filtro ?remote=true → devuelve solo ofertas remotas
  6. Filtro combinado ?q=python&remote=true → intersección de ambos
  7. Filtro ?remote=false → NO filtra (devuelve todo, es como no enviar el param)
  8. Detalle /api/list/<id>/ → devuelve la oferta correcta
  9. Detalle /api/list/99999/ → devuelve 404
  10. Paginación → respeta page_size de 20
"""

from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import JobOffer


class JobFilterTestCase(TestCase):
    """
    Crea un conjunto de ofertas de prueba en una base de datos temporal (SQLite en memoria)
    y verifica que los filtros de búsqueda y remoto funcionan correctamente a nivel de API.
    """

    @classmethod
    def setUpTestData(cls):
        """
        Se ejecuta UNA sola vez antes de todos los tests.
        Creamos un dataset controlado para probar cada escenario.
        """
        # Oferta 1: Python + Remoto
        cls.job_python_remote = JobOffer.objects.create(
            title="Senior Python Developer",
            company="TechCorp",
            location="Remote",
            description="Buscamos un desarrollador Python con experiencia en Django y FastAPI.",
            skills=["python", "django", "fastapi"],
            salary_avg=95000.0,
            remote=True,
            posted_date="2 days ago",
        )

        # Oferta 2: React + Presencial
        cls.job_react_onsite = JobOffer.objects.create(
            title="Frontend React Engineer",
            company="WebAgency",
            location="Madrid, Spain",
            description="Necesitamos un ingeniero frontend con React, TypeScript y CSS.",
            skills=["react", "typescript", "css"],
            salary_avg=72000.0,
            remote=False,
            posted_date="5 days ago",
        )

        # Oferta 3: Data Engineer + Remoto (Python en la descripción, no en el título)
        cls.job_data_remote = JobOffer.objects.create(
            title="Data Engineer",
            company="DataHouse",
            location="Remote - LATAM",
            description="Se requiere experiencia con Python, SQL, Spark y pipelines ETL.",
            skills=["python", "sql", "spark"],
            salary_avg=110000.0,
            remote=True,
            posted_date="1 day ago",
        )

        # Oferta 4: Java + Presencial
        cls.job_java_onsite = JobOffer.objects.create(
            title="Backend Java Developer",
            company="Enterprise Solutions",
            location="Bogotá, Colombia",
            description="Desarrollo de microservicios con Spring Boot y Kubernetes.",
            skills=["java", "spring", "kubernetes"],
            salary_avg=85000.0,
            remote=False,
            posted_date="3 days ago",
        )

        # Oferta 5: Sin salario + Remoto
        cls.job_nosalary_remote = JobOffer.objects.create(
            title="DevOps Cloud Engineer",
            company="CloudFirst",
            location="Anywhere",
            description="Infraestructura como código con Terraform y AWS. Python scripting.",
            skills=["aws", "terraform", "docker"],
            salary_avg=None,
            remote=True,
            posted_date="10 hours ago",
        )

    def setUp(self):
        """Se ejecuta antes de CADA test individual."""
        self.client = APIClient()

    # ─────────────────────────────────────────────
    # TEST 1: Sin filtros → devuelve todo
    # ─────────────────────────────────────────────
    def test_list_sin_filtros_devuelve_todas_las_ofertas(self):
        """GET /api/list/ sin parámetros debe devolver las 5 ofertas creadas."""
        response = self.client.get('/api/list/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 5)
        self.assertEqual(len(response.data['results']), 5)

    # ─────────────────────────────────────────────
    # TEST 2: Filtro por texto en TÍTULO
    # ─────────────────────────────────────────────
    def test_busqueda_por_titulo_python(self):
        """
        GET /api/list/?q=python
        Debe encontrar:
          - "Senior Python Developer" (título contiene 'python')
          - "Data Engineer" (descripción contiene 'python')
          - "DevOps Cloud Engineer" (descripción contiene 'Python scripting')
        No debe encontrar:
          - "Frontend React Engineer"
          - "Backend Java Developer"
        """
        response = self.client.get('/api/list/', {'q': 'python'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 3)

        # Verificamos que los IDs correctos están en los resultados
        result_ids = [r['id'] for r in response.data['results']]
        self.assertIn(self.job_python_remote.id, result_ids)
        self.assertIn(self.job_data_remote.id, result_ids)
        self.assertIn(self.job_nosalary_remote.id, result_ids)

    # ─────────────────────────────────────────────
    # TEST 3: Búsqueda case-insensitive
    # ─────────────────────────────────────────────
    def test_busqueda_case_insensitive(self):
        """
        GET /api/list/?q=PYTHON (todo en mayúsculas)
        Debe devolver los mismos resultados que buscar 'python'.
        Esto valida que __icontains funciona correctamente.
        """
        response_upper = self.client.get('/api/list/', {'q': 'PYTHON'})
        response_lower = self.client.get('/api/list/', {'q': 'python'})
        response_mixed = self.client.get('/api/list/', {'q': 'PyThOn'})

        self.assertEqual(response_upper.data['count'], response_lower.data['count'])
        self.assertEqual(response_lower.data['count'], response_mixed.data['count'])

    # ─────────────────────────────────────────────
    # TEST 4: Búsqueda sin resultados
    # ─────────────────────────────────────────────
    def test_busqueda_sin_resultados(self):
        """
        GET /api/list/?q=blockchain
        No hay ofertas con 'blockchain' en título ni descripción → count = 0
        """
        response = self.client.get('/api/list/', {'q': 'blockchain'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 0)
        self.assertEqual(len(response.data['results']), 0)

    # ─────────────────────────────────────────────
    # TEST 5: Filtro solo remoto
    # ─────────────────────────────────────────────
    def test_filtro_solo_remoto(self):
        """
        GET /api/list/?remote=true
        Debe devolver solo las 3 ofertas con remote=True:
          - Senior Python Developer
          - Data Engineer
          - DevOps Cloud Engineer
        """
        response = self.client.get('/api/list/', {'remote': 'true'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 3)

        result_ids = [r['id'] for r in response.data['results']]
        self.assertIn(self.job_python_remote.id, result_ids)
        self.assertIn(self.job_data_remote.id, result_ids)
        self.assertIn(self.job_nosalary_remote.id, result_ids)
        # Verificamos que las presenciales NO están
        self.assertNotIn(self.job_react_onsite.id, result_ids)
        self.assertNotIn(self.job_java_onsite.id, result_ids)

    # ─────────────────────────────────────────────
    # TEST 6: Filtro combinado (texto + remoto)
    # ─────────────────────────────────────────────
    def test_filtro_combinado_python_y_remoto(self):
        """
        GET /api/list/?q=python&remote=true
        Debe devolver la intersección:
          - "Senior Python Developer" (título python + remoto)
          - "Data Engineer" (descripción python + remoto)
          - "DevOps Cloud Engineer" (descripción python + remoto)
        """
        response = self.client.get('/api/list/', {'q': 'python', 'remote': 'true'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 3)

    def test_filtro_combinado_react_y_remoto(self):
        """
        GET /api/list/?q=react&remote=true
        React solo existe en una oferta presencial → count = 0
        """
        response = self.client.get('/api/list/', {'q': 'react', 'remote': 'true'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 0)

    # ─────────────────────────────────────────────
    # TEST 7: Filtro remote=false NO debe filtrar
    # ─────────────────────────────────────────────
    def test_filtro_remote_false_no_filtra(self):
        """
        GET /api/list/?remote=false
        Según la lógica del view, solo filtra cuando remote='true'.
        Cualquier otro valor (false, 0, etc.) debe devolver TODO.
        """
        response = self.client.get('/api/list/', {'remote': 'false'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 5)

    # ─────────────────────────────────────────────
    # TEST 8: Detalle de una oferta existente
    # ─────────────────────────────────────────────
    def test_detalle_oferta_existente(self):
        """
        GET /api/list/<id>/
        Debe devolver los datos completos de una oferta específica.
        """
        response = self.client.get(f'/api/list/{self.job_python_remote.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Senior Python Developer')
        self.assertEqual(response.data['company'], 'TechCorp')
        self.assertEqual(response.data['salary_avg'], 95000.0)
        self.assertTrue(response.data['remote'])

    # ─────────────────────────────────────────────
    # TEST 9: Detalle de una oferta que NO existe
    # ─────────────────────────────────────────────
    def test_detalle_oferta_inexistente_devuelve_404(self):
        """
        GET /api/list/99999/
        Un ID que no existe debe devolver un 404.
        """
        response = self.client.get('/api/list/99999/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # ─────────────────────────────────────────────
    # TEST 10: Paginación respeta el page_size
    # ─────────────────────────────────────────────
    def test_paginacion_respeta_page_size(self):
        """
        Creamos 25 ofertas adicionales (total 30) y verificamos
        que la primera página solo devuelve 20 resultados (page_size=20).
        """
        for i in range(25):
            JobOffer.objects.create(
                title=f"Extra Job {i}",
                company=f"Company {i}",
                description=f"Description for job {i}",
                skills=["skill_a"],
                remote=False,
                posted_date="1 day ago",
            )

        response = self.client.get('/api/list/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 30)  # 5 originales + 25 extras
        self.assertEqual(len(response.data['results']), 20)  # Solo muestra 20
        self.assertIsNotNone(response.data['next'])  # Debe existir una segunda página

    # ─────────────────────────────────────────────
    # TEST 11: Serializer maneja salary NaN → None
    # ─────────────────────────────────────────────
    def test_serializer_convierte_nan_a_null(self):
        """
        Verificamos que el serializer convierte float('nan') a null en la respuesta.
        Esto previene el error 'ValueError: Out of range float values are not JSON compliant: nan'
        """
        job_nan = JobOffer.objects.create(
            title="NaN Salary Job",
            company="TestCo",
            description="Testing NaN handling",
            skills=[],
            salary_avg=float('nan'),
            salary_min=float('nan'),
            salary_max=float('nan'),
            remote=False,
        )

        response = self.client.get(f'/api/list/{job_nan.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Los valores NaN deben ser convertidos a None (null en JSON)
        self.assertIsNone(response.data['salary_avg'])
        self.assertIsNone(response.data['salary_min'])
        self.assertIsNone(response.data['salary_max'])

    # ─────────────────────────────────────────────
    # TEST 12: Búsqueda en descripción (no solo título)
    # ─────────────────────────────────────────────
    def test_busqueda_en_descripcion(self):
        """
        GET /api/list/?q=microservicios
        'microservicios' NO está en ningún título, pero SÍ en la descripción
        de "Backend Java Developer". Debe encontrarlo.
        """
        response = self.client.get('/api/list/', {'q': 'microservicios'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['id'], self.job_java_onsite.id)
