import csv
import pandas as pd
import ast
from django.core.management.base import BaseCommand
from jobs.models import JobOffer
from django.conf import settings
import os

class Command(BaseCommand):
    help = 'Carga datos limpios desde el CSV a la base de datos'

    def handle(self, *args, **kwargs):
        # 1. Ubicar el archivo (asumiendo estructura: job-market-analyzer/data/raw_jobs.csv)
        base_dir = settings.BASE_DIR  # Esto es backend/core
        csv_path = os.path.join(base_dir, '..', 'data', 'raw_jobs.csv')
        
        self.stdout.write(f"Leyendo archivo desde: {csv_path}...")

        if not os.path.exists(csv_path):
            self.stdout.write(self.style.ERROR(' No encuentro el archivo CSV'))
            return

        # 2. Cargar con Pandas para pre-procesamiento
        df = pd.read_csv(csv_path)

        # --- FASE DE LIMPIEZA (TRANSFORM) ---
        
        # A. Rellenar nulos numéricos con 0 o None según convenga
        # Para Django, es mejor convertir NaN a None para que la DB guarde NULL
        df = df.where(pd.notnull(df), None)

        self.stdout.write(f" Iniciando limpieza de {len(df)} registros...")
        
        jobs_to_create = []
        
        # Iteramos sobre el DataFrame limpio
        for index, row in df.iterrows():
            try:
                # B. Limpieza de Skills:
                # El CSV trae "['sql', 'python']" como texto. Lo convertimos a lista real.
                raw_skills = row.get('description_tokens', '[]')
                if raw_skills and isinstance(raw_skills, str):
                    try:
                        skills_list = ast.literal_eval(raw_skills)
                    except:
                        skills_list = []
                else:
                    skills_list = []

                # C. Preparar el objeto (Mapeo CSV -> Modelo Django)
                job = JobOffer(
                    title=row.get('title', 'Sin Título')[:255], # Cortamos si es muy largo
                    company=row.get('company_name', 'Confidencial')[:255],
                    location=row.get('location', 'Remoto')[:255],
                    description=row.get('description', ''),
                    
                    # Aquí guardamos la lista limpia
                    skills=skills_list, 
                    
                    # Datos numéricos (ya convertimos NaN a None arriba)
                    salary_avg=row.get('salary_avg'),
                    salary_min=row.get('salary_min'),
                    salary_max=row.get('salary_max'),
                    
                    posted_date=row.get('posted_at'), # O 'via' según tu CSV
                    remote=True if 'remote' in str(row.get('location', '')).lower() else False
                )
                jobs_to_create.append(job)
                
                # Pequeña optimización: Guardar en lotes de 1000 para no saturar la RAM
                if len(jobs_to_create) >= 1000:
                    JobOffer.objects.bulk_create(jobs_to_create)
                    jobs_to_create = []
                    self.stdout.write(f"Lote de 1000 importado...")

            except Exception as e:
                self.stdout.write(self.style.WARNING(f"Error en fila {index}: {e}"))
                continue

        # Guardar el resto
        if jobs_to_create:
            JobOffer.objects.bulk_create(jobs_to_create)

        self.stdout.write(self.style.SUCCESS(f'¡ÉXITO! Base de datos poblada.'))