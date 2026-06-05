from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import Course, Chapter, Enrollment, EnrollmentRequest
from .serializers import (
    CourseSerializer, CourseCreateSerializer,
    ChapterSerializer, EnrollmentSerializer, EnrollmentRequestSerializer
)
from .permissions import IsInstructor, IsCourseInstructor


class CourseViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'instructor':
            return Course.objects.filter(instructor=user)
        return Course.objects.filter(is_published=True)

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return CourseCreateSerializer
        return CourseSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def get_permissions(self):
        if self.action in ['create']:
            return [IsInstructor()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsCourseInstructor()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)

    @action(detail=False, methods=['get'], url_path='all')
    def all_courses(self, request):
        courses = Course.objects.filter(is_published=True)
        serializer = CourseSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def enroll(self, request, pk=None):
        course = self.get_object()
        user = request.user
        if user.role == 'instructor':
            return Response({'detail': 'Instructors cannot enroll.'}, status=status.HTTP_400_BAD_REQUEST)
        if course.is_private:
            return Response({'detail': 'This course requires instructor approval.'}, status=status.HTTP_400_BAD_REQUEST)
        enrollment, created = Enrollment.objects.get_or_create(student=user, course=course)
        if not created:
            return Response({'detail': 'Already enrolled.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'detail': 'Successfully enrolled!'}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'])
    def unenroll(self, request, pk=None):
        course = self.get_object()
        drop_reason = request.data.get('reason', '')
        enrollment = Enrollment.objects.filter(student=request.user, course=course).first()
        if not enrollment:
            return Response({'detail': 'Not enrolled.'}, status=status.HTTP_400_BAD_REQUEST)
        enrollment.drop_reason = drop_reason
        enrollment.save()
        enrollment.delete()
        return Response({'detail': 'Unenrolled successfully.'})

    @action(detail=True, methods=['post'], url_path='request-enrollment')
    def request_enrollment(self, request, pk=None):
        course = self.get_object()
        user = request.user
        if user.role == 'instructor':
            return Response({'detail': 'Instructors cannot request enrollment.'}, status=status.HTTP_400_BAD_REQUEST)
        if Enrollment.objects.filter(student=user, course=course).exists():
            return Response({'detail': 'Already enrolled.'}, status=status.HTTP_400_BAD_REQUEST)
        req, created = EnrollmentRequest.objects.get_or_create(
            student=user, course=course,
            defaults={'purpose': request.data.get('purpose', 'personal'), 'message': request.data.get('message', '')}
        )
        if not created:
            return Response({'detail': 'Request already submitted.', 'status': req.status}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'detail': 'Request submitted! The instructor will review it.'}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='my-requests')
    def my_requests(self, request):
        reqs = EnrollmentRequest.objects.filter(course__instructor=request.user).select_related('student', 'course')
        serializer = EnrollmentRequestSerializer(reqs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], url_path='requests/(?P<req_id>[0-9]+)/approve')
    def approve_request(self, request, req_id=None):
        req = get_object_or_404(EnrollmentRequest, pk=req_id, course__instructor=request.user)
        req.status = 'approved'
        req.save()
        Enrollment.objects.get_or_create(student=req.student, course=req.course)
        return Response({'detail': 'Student approved and enrolled.'})

    @action(detail=False, methods=['post'], url_path='requests/(?P<req_id>[0-9]+)/reject')
    def reject_request(self, request, req_id=None):
        req = get_object_or_404(EnrollmentRequest, pk=req_id, course__instructor=request.user)
        req.status = 'rejected'
        req.save()
        return Response({'detail': 'Request rejected.'})

    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        course = self.get_object()
        if course.instructor != request.user:
            return Response(status=status.HTTP_403_FORBIDDEN)
        enrollments = course.enrollments.select_related('student')
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)


class ChapterViewSet(viewsets.ModelViewSet):
    serializer_class = ChapterSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        course_id = self.kwargs.get('course_pk')
        course = get_object_or_404(Course, pk=course_id)
        user = self.request.user
        if user.role == 'instructor' and course.instructor == user:
            return Chapter.objects.filter(course=course)
        is_enrolled = Enrollment.objects.filter(student=user, course=course).exists()
        if is_enrolled:
            return Chapter.objects.filter(course=course, visibility='public')
        return Chapter.objects.none()

    def perform_create(self, serializer):
        course_id = self.kwargs.get('course_pk')
        course = get_object_or_404(Course, pk=course_id, instructor=self.request.user)
        last_order = Chapter.objects.filter(course=course).count()
        serializer.save(course=course, order=last_order)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsInstructor()]
        return [IsAuthenticated()]

    def check_object_permissions(self, request, obj):
        super().check_object_permissions(request, obj)
        if request.method not in ['GET', 'HEAD', 'OPTIONS']:
            if obj.course.instructor != request.user:
                self.permission_denied(request)


class MyCoursesView(generics.ListAPIView):
    serializer_class = CourseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'instructor':
            return Course.objects.filter(instructor=user)
        return Course.objects.filter(enrollments__student=user)

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
