import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from accounts.models import User
from courses.models import Course, Chapter, Enrollment

# Create instructor
instructor, _ = User.objects.get_or_create(
    username='instructor1',
    defaults={
        'email': 'instructor@lms.com',
        'role': 'instructor',
        'first_name': 'Alex',
        'last_name': 'Johnson',
        'bio': 'Senior software engineer with 10 years of experience.'
    }
)
instructor.set_password('password123')
instructor.save()

# Create students
student1, _ = User.objects.get_or_create(
    username='student1',
    defaults={
        'email': 'student1@lms.com',
        'role': 'student',
        'first_name': 'Maria',
        'last_name': 'Garcia',
    }
)
student1.set_password('password123')
student1.save()

student2, _ = User.objects.get_or_create(
    username='student2',
    defaults={
        'email': 'student2@lms.com',
        'role': 'student',
        'first_name': 'James',
        'last_name': 'Wilson',
    }
)
student2.set_password('password123')
student2.save()

# Create courses
course1, _ = Course.objects.get_or_create(
    title='Python for Beginners',
    instructor=instructor,
    defaults={
        'description': 'A comprehensive introduction to Python programming. Learn variables, loops, functions, and build real projects from day one.',
        'is_published': True,
    }
)

course2, _ = Course.objects.get_or_create(
    title='Advanced Django REST Framework',
    instructor=instructor,
    defaults={
        'description': 'Deep dive into building production-ready APIs with Django REST Framework. Authentication, permissions, serializers, and deployment.',
        'is_published': True,
    }
)

course3, _ = Course.objects.get_or_create(
    title='React & TypeScript Mastery',
    instructor=instructor,
    defaults={
        'description': 'Build modern, type-safe React applications. Hooks, Context API, React Query, and advanced patterns used at top companies.',
        'is_published': True,
    }
)

# Create chapters for course1
plate_content_intro = [
    {"type": "h1", "children": [{"text": "Welcome to Python!"}]},
    {"type": "p", "children": [{"text": "Python is one of the most popular programming languages in the world. It is known for its simplicity and readability."}]},
    {"type": "h2", "children": [{"text": "Why Python?"}]},
    {"type": "p", "children": [{"text": "Python is versatile, beginner-friendly, and used in web development, data science, AI, automation, and more."}]},
    {"type": "ul", "children": [
        {"type": "li", "children": [{"text": "Simple, clean syntax"}]},
        {"type": "li", "children": [{"text": "Huge ecosystem of libraries"}]},
        {"type": "li", "children": [{"text": "Strong community support"}]},
    ]},
]

ch1, _ = Chapter.objects.get_or_create(
    course=course1, title='Introduction to Python', order=0,
    defaults={'content': plate_content_intro, 'visibility': 'public'}
)
ch2, _ = Chapter.objects.get_or_create(
    course=course1, title='Variables and Data Types', order=1,
    defaults={'content': [{"type": "p", "children": [{"text": "Learn about integers, strings, lists, and more."}]}], 'visibility': 'public'}
)
ch3, _ = Chapter.objects.get_or_create(
    course=course1, title='Functions and Scope', order=2,
    defaults={'content': [{"type": "p", "children": [{"text": "Private chapter - premium content about functions."}]}], 'visibility': 'private'}
)

# Chapters for course2
ch4, _ = Chapter.objects.get_or_create(
    course=course2, title='Setting Up DRF', order=0,
    defaults={'content': [{"type": "p", "children": [{"text": "Install and configure Django REST Framework."}]}], 'visibility': 'public'}
)
ch5, _ = Chapter.objects.get_or_create(
    course=course2, title='Serializers Deep Dive', order=1,
    defaults={'content': [{"type": "p", "children": [{"text": "Advanced serializer patterns and validation."}]}], 'visibility': 'private'}
)

# Enroll student1 in course1 and course3
Enrollment.objects.get_or_create(student=student1, course=course1)
Enrollment.objects.get_or_create(student=student1, course=course3)
Enrollment.objects.get_or_create(student=student2, course=course1)

print("Seed data created successfully!")
print("Instructor: instructor1 / password123")
print("Student 1: student1 / password123")
print("Student 2: student2 / password123")
