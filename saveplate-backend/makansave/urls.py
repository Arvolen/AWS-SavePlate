# saveplate_project/urls.py (Main Project URL File)

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls), # Admin panel management
    path('api/v1/', include('core.urls')), # Your application's API endpoints
]