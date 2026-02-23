from django.urls import path
from .views import TopSkillsAnalyticsView, JobListView, JobDetailView

urlpatterns = [
    path('stats/top-skills/', TopSkillsAnalyticsView.as_view(), name='top-skills-analytics'),
    path('list/', JobListView.as_view()),
    path('list/<int:pk>/', JobDetailView.as_view()),
]
