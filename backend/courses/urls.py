from django.urls import path
from . import views

urlpatterns = [
    path('', views.CourseViewSet.as_view({'get': 'list', 'post': 'create'})),
    path('all/', views.CourseViewSet.as_view({'get': 'all_courses'})),
    path('my/', views.MyCoursesView.as_view()),
    path('my-requests/', views.CourseViewSet.as_view({'get': 'my_requests'})),
    path('requests/<int:req_id>/approve/', views.CourseViewSet.as_view({'post': 'approve_request'})),
    path('requests/<int:req_id>/reject/', views.CourseViewSet.as_view({'post': 'reject_request'})),
    path('<int:pk>/', views.CourseViewSet.as_view({'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'})),
    path('<int:pk>/enroll/', views.CourseViewSet.as_view({'post': 'enroll'})),
    path('<int:pk>/unenroll/', views.CourseViewSet.as_view({'delete': 'unenroll'})),
    path('<int:pk>/students/', views.CourseViewSet.as_view({'get': 'students'})),
    path('<int:pk>/request-enrollment/', views.CourseViewSet.as_view({'post': 'request_enrollment'})),
    path('<int:course_pk>/chapters/', views.ChapterViewSet.as_view({'get': 'list', 'post': 'create'})),
    path('<int:course_pk>/chapters/<int:pk>/', views.ChapterViewSet.as_view({'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'})),
]
