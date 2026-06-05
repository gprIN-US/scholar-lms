import os, django
os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'
django.setup()

from accounts.models import User
from courses.models import Course, Chapter

instructor = User.objects.get(username='instructor1')

c1, _ = Course.objects.get_or_create(
    title='Machine Learning Fundamentals',
    instructor=instructor,
    defaults={
        'description': 'A private cohort-based course covering supervised learning, neural networks, and model evaluation. Enrollment requires instructor approval.',
        'is_published': True,
        'is_private': True,
    }
)

Chapter.objects.get_or_create(course=c1, title='Introduction to ML', order=0, defaults={
    'visibility': 'public',
    'content': [
        {'type': 'h1', 'children': [{'text': 'Introduction to Machine Learning'}]},
        {'type': 'p', 'children': [{'text': 'Machine learning is the science of getting computers to learn from data without being explicitly programmed. This course takes you from fundamentals to practical model building.'}]},
        {'type': 'h2', 'children': [{'text': 'What we will cover'}]},
        {'type': 'ul', 'children': [
            {'type': 'li', 'children': [{'text': 'Supervised vs unsupervised learning'}]},
            {'type': 'li', 'children': [{'text': 'Linear regression and classification'}]},
            {'type': 'li', 'children': [{'text': 'Neural network fundamentals'}]},
            {'type': 'li', 'children': [{'text': 'Model evaluation and validation'}]},
        ]},
        {'type': 'blockquote', 'children': [{'text': 'Data is the new oil. But like oil, it must be refined before it can power anything.'}]},
    ]
})

Chapter.objects.get_or_create(course=c1, title='Linear Regression Deep Dive', order=1, defaults={
    'visibility': 'private',
    'content': [
        {'type': 'h1', 'children': [{'text': 'Linear Regression Deep Dive'}]},
        {'type': 'p', 'children': [{'text': 'Full walkthrough of linear regression with hands-on Python code.'}]},
    ]
})

c2, _ = Course.objects.get_or_create(
    title='System Design for Engineers',
    instructor=instructor,
    defaults={
        'description': 'Private cohort covering distributed systems, database design, caching, and scaling. Designed for engineers preparing for senior-level interviews.',
        'is_published': True,
        'is_private': True,
    }
)

Chapter.objects.get_or_create(course=c2, title='Designing at Scale', order=0, defaults={
    'visibility': 'public',
    'content': [
        {'type': 'h1', 'children': [{'text': 'Designing Systems at Scale'}]},
        {'type': 'p', 'children': [{'text': 'System design is about making the right tradeoffs. This course teaches you to think through scalability, reliability, and maintainability the way senior engineers at top companies do.'}]},
        {'type': 'h2', 'children': [{'text': 'Core topics'}]},
        {'type': 'ul', 'children': [
            {'type': 'li', 'children': [{'text': 'CAP theorem and distributed consistency'}]},
            {'type': 'li', 'children': [{'text': 'SQL vs NoSQL tradeoffs'}]},
            {'type': 'li', 'children': [{'text': 'Caching strategies: Redis, CDN, in-memory'}]},
            {'type': 'li', 'children': [{'text': 'Load balancing and horizontal scaling'}]},
        ]},
        {'type': 'blockquote', 'children': [{'text': 'Every architectural decision is a tradeoff. The best engineers know which tradeoffs are worth making.'}]},
    ]
})

Chapter.objects.get_or_create(course=c2, title='Database Sharding Strategies', order=1, defaults={
    'visibility': 'private',
    'content': [
        {'type': 'h1', 'children': [{'text': 'Database Sharding Strategies'}]},
        {'type': 'p', 'children': [{'text': 'Horizontal vs vertical sharding, consistent hashing, and real-world examples.'}]},
    ]
})

print('Done! Private courses created:')
for c in Course.objects.filter(is_private=True):
    print(f'  {c.title} - {c.chapters.count()} chapters')
