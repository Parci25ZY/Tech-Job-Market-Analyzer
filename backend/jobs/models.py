from django.db import models

class JobOffer(models.Model):
    # Identificación básica
    title = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    location = models.CharField(max_length=255, null=True, blank=True)
    
    # Datos ricos (Texto largo)
    description = models.TextField()
    
    # La mina de oro (Skills)
    # Usamos JSONField porque description_tokens viene como una lista ['sql', 'python']
    skills = models.JSONField(default=list, blank=True) 
    
    # Salario (Puede ser nulo según tu análisis)
    salary_avg = models.FloatField(null=True, blank=True)
    salary_min = models.FloatField(null=True, blank=True)
    salary_max = models.FloatField(null=True, blank=True)
    
    # Metadatos
    remote = models.BooleanField(default=False)
    posted_date = models.CharField(max_length=100, null=True, blank=True) # "15 hours ago" es difícil de parsear a fecha real por ahora
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} at {self.company}"
