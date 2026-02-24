from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.pagination import PageNumberPagination
from django.db.models import Avg, Count, Func, F
from .models import JobOffer
from .serializers import JobOfferSerializer
import math
from django.db.models import Q

class TopSkillsAnalyticsView(APIView):
    """
    Devuelve los 10 skills más demandados y su salario promedio.
    Filtra valores nulos y NaN para asegurar compatibilidad con JSON.
    """
    def get(self, request):
        # Desanidamos la lista de skills
        top_skills = (
            JobOffer.objects
            # Filtramos de antemano registros con salarios no numéricos o nulos
            .filter(salary_avg__isnull=False)
            .exclude(salary_avg=float('nan'))
            .annotate(skill=Func(F('skills'), function='jsonb_array_elements_text'))
            .values('skill')
            .annotate(
                demand_count=Count('id'),
                average_salary=Avg('salary_avg')
            )
            .order_by('-demand_count')[:10]
        )
        
        # Limpieza final para asegurar que no viajen valores 'nan' accidentales
        data = []
        for item in top_skills:
            avg = item['average_salary']
            data.append({
                'skill': item['skill'],
                'demand_count': item['demand_count'],
                'average_salary': avg if (avg is not None and not math.isnan(avg)) else 0
            })

        return Response(data)

# Paginación personalizada
class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100

class JobListView(ListAPIView):
    serializer_class = JobOfferSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        """
        Sobreescribimos este método para filtrar dinámicamente
        basado en los parámetros de la URL (request.query_params).
        """
        # 1. Empezamos con todas las ofertas ordenadas por fecha
        queryset = JobOffer.objects.all().order_by('-posted_date', 'id')

        # 2. Capturamos los parámetros de la URL (si existen)
        search_query = self.request.query_params.get('q', None)
        remote_filter = self.request.query_params.get('remote', None)

        # 3. Aplicamos filtro de búsqueda de texto (si vino el parámetro 'q')
        if search_query:
            # Usamos Q para buscar OR: que el título contenga el texto O que la descripción lo contenga
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(description__icontains=search_query)
                # Nota: __icontains hace búsqueda insensible a mayúsculas/minúsculas
            )

        # 4. Aplicamos filtro de remoto (si vino el parámetro 'remote' como 'true')
        if remote_filter and remote_filter.lower() == 'true':
            queryset = queryset.filter(remote=True)

        # 5. Devolvemos la lista filtrada
        return queryset

class JobDetailView(RetrieveAPIView):
    queryset = JobOffer.objects.all()
    serializer_class = JobOfferSerializer