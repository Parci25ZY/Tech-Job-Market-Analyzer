import math
from rest_framework import serializers
from .models import JobOffer

class JobOfferSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobOffer
        fields = '__all__'

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # Limpiar posibles valores NaN que rompen el JSON estándar
        for field in ['salary_avg', 'salary_min', 'salary_max']:
            value = ret.get(field)
            if value is not None and isinstance(value, float) and math.isnan(value):
                ret[field] = None
        return ret