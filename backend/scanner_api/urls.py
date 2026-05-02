from django.urls import path
from . import views

urlpatterns = [
    # This matches the endpoint your React frontend is trying to hit
    path('live-scan/', views.live_scan, name='live_scan'),
]