from rest_framework import serializers
from .models import Course, Chapter, Enrollment, EnrollmentRequest
from accounts.serializers import UserSerializer


class ChapterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapter
        fields = ['id', 'course', 'title', 'content', 'order', 'visibility', 'created_at', 'updated_at']
        read_only_fields = ['id', 'course', 'order', 'created_at', 'updated_at']


class ChapterListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapter
        fields = ['id', 'title', 'order', 'visibility', 'created_at', 'updated_at']


class CourseSerializer(serializers.ModelSerializer):
    instructor = UserSerializer(read_only=True)
    chapters = ChapterListSerializer(many=True, read_only=True)
    student_count = serializers.SerializerMethodField()
    is_enrolled = serializers.SerializerMethodField()
    request_status = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor', 'chapters',
                  'student_count', 'is_enrolled', 'is_published', 'is_private',
                  'request_status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'instructor', 'created_at', 'updated_at']

    def get_student_count(self, obj):
        return obj.enrollments.count()

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False

    def get_request_status(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            req = obj.enrollment_requests.filter(student=request.user).first()
            return req.status if req else None
        return None


class CourseCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'is_published', 'is_private', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['instructor'] = self.context['request'].user
        return super().create(validated_data)


class EnrollmentRequestSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)

    class Meta:
        model = EnrollmentRequest
        fields = ['id', 'student', 'course', 'course_title', 'purpose', 'message', 'status', 'created_at']
        read_only_fields = ['id', 'student', 'status', 'created_at']


class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseSerializer(read_only=True)
    student = UserSerializer(read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'course', 'student', 'enrolled_at']
